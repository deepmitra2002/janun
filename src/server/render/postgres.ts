import {Pool,types,type QueryResultRow} from 'pg';
types.setTypeParser(20,value=>Number.isSafeInteger(Number(value))?Number(value):value);
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
type Connection={query:(sql:string,args?:unknown[])=>Promise<{rows:QueryResultRow[];rowCount:number|null}>};
export function postgresSQL(sql:string,previousChanges=0){
 let index=0,out='',quote='';
 for(let i=0;i<sql.length;i++){const c=sql[i];if(quote){out+=c;if(c===quote){if(sql[i+1]===quote){out+=sql[++i]}else quote=''}continue}if(c==="'"||c==='"'){quote=c;out+=c}else if(c==='`'){out+='"';while(++i<sql.length&&sql[i]!=='`')out+=sql[i];out+='"'}else out+=c==='?'?'$'+(++index):c}
 const ignore=/^\s*INSERT OR IGNORE\b/i.test(out);out=out.replace(/\bINSERT OR IGNORE\b/gi,'INSERT').replace(/json_extract\(value,\s*'\$\.([a-z_]+)'\)/gi,"(value->>'$1')").replace(/json_each\((\$\d+)\)/gi,'jsonb_array_elements($1::jsonb) AS entries(value)').replace(/changes\(\)/gi,String(previousChanges)).replace(/\bIS (\$\d+)/gi,'IS NOT DISTINCT FROM $1');
 if(ignore){out=out.trim().replace(/;$/,'')+' ON CONFLICT DO NOTHING'}return out;
}
export function migrationStatements(content:string){const statements=content.split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean),tables=new Map<string,string>(),other:string[]=[];for(const sql of statements){const name=sql.match(/^CREATE TABLE [`"]([a-z_]+)[`"]/)?.[1];if(name)tables.set(name,sql);else other.push(sql)}const ordered:string[]=[];while(tables.size){let changed=false;for(const [name,sql] of tables){const refs=[...sql.matchAll(/REFERENCES [`"]([a-z_]+)[`"]\(/g)].map(m=>m[1]);if(refs.every(ref=>ref===name||!tables.has(ref))){ordered.push(sql);tables.delete(name);changed=true}}if(!changed)throw Error('Cyclic forward table references require an explicit PostgreSQL migration')}return [...ordered,...other]}
export function resultShape(value:{rows:QueryResultRow[];rowCount:number|null},write:boolean){return {results:value.rows,success:true,meta:{changes:write?value.rowCount||0:0}}}
export class PostgresStatement{
 constructor(readonly db:RenderDatabase,readonly sql:string,readonly args:unknown[]=[]){ }
 bind(...args:unknown[]){return new PostgresStatement(this.db,this.sql,args)}
 async all<T=Record<string,unknown>>(){return await this.db.execute(this) as {results:T[];success:true;meta:{changes:number}}}
 async first<T=Record<string,unknown>>(column?:string):Promise<T|null>{const row=(await this.all<T>()).results[0];return row?(column?(row as Record<string,unknown>)[column]:row) as T:null}
 async run(){return this.all()}
 async raw<T=unknown[]>(options?:{columnNames?:boolean}){const rows=(await this.all<Record<string,unknown>>()).results;const values=rows.map(r=>Object.values(r));return (options?.columnNames&&rows.length?[Object.keys(rows[0]),...values]:values) as T[]}
}
export class RenderDatabase{
 private initialized:Promise<void>|null=null;
 constructor(readonly pool:Pool,readonly migrations=path.join(process.cwd(),'drizzle')){}
 prepare(sql:string){return new PostgresStatement(this,sql)}
 private async initialize(){const client=await this.pool.connect();try{await client.query("SELECT pg_advisory_lock(hashtext('janun-render-schema-v27'))");await client.query('CREATE SCHEMA IF NOT EXISTS janun_web');await client.query('SET search_path TO janun_web');await client.query('CREATE TABLE IF NOT EXISTS runtime_migrations (name text PRIMARY KEY,sha text NOT NULL)');for(const file of (await readdir(this.migrations)).filter(f=>/^\d+.*\.sql$/.test(f)).sort()){const content=await readFile(path.join(this.migrations,file),'utf8'),sha=createHash('sha256').update(content).digest('hex'),applied=await client.query('SELECT sha FROM runtime_migrations WHERE name=$1',[file]);if(applied.rows.length){if(applied.rows[0].sha!==sha)throw Error('Applied migration checksum differs: '+file);continue}await client.query('BEGIN');try{for(const statement of migrationStatements(content))await client.query(postgresSQL(statement));await client.query('INSERT INTO runtime_migrations (name,sha) VALUES ($1,$2)',[file,sha]);await client.query('COMMIT')}catch(error){await client.query('ROLLBACK');throw error}}}finally{await client.query("SELECT pg_advisory_unlock(hashtext('janun-render-schema-v27'))").catch(()=>{});client.release()}}
 private ready(){return this.initialized??=this.initialize().catch(error=>{this.initialized=null;throw error})}
 async execute(statement:PostgresStatement){await this.ready();const client=await this.pool.connect();try{await client.query('SET search_path TO janun_web');return await execute(client,statement,0)}finally{client.release()}}
 async batch(statements:PostgresStatement[]){await this.ready();const client=await this.pool.connect(),results=[];try{await client.query('BEGIN');await client.query('SET LOCAL search_path TO janun_web');let previous=0;for(const statement of statements){const result=await execute(client,statement,previous);results.push(result);previous=result.meta.changes}await client.query('COMMIT');return results}catch(error){await client.query('ROLLBACK');throw error}finally{client.release()}}
}
export async function execute(client:Connection,statement:{sql:string;args:unknown[]},previous:number){const sql=postgresSQL(statement.sql,previous);const result=await client.query(sql,statement.args);return resultShape(result,/^\s*(INSERT|UPDATE|DELETE)\b/i.test(sql))}
let database:RenderDatabase|undefined;
export function renderDatabase(){if(!process.env.DATABASE_URL)throw Error('Render DATABASE_URL is not configured');if(!database){const url=new URL(process.env.DATABASE_URL.replace(/^postgresql\+psycopg:/,'postgresql:'));if(url.protocol!=='postgres:'&&url.protocol!=='postgresql:')throw Error('PostgreSQL DATABASE_URL required');database=new RenderDatabase(new Pool({connectionString:url.href,max:3,connectionTimeoutMillis:10000,idleTimeoutMillis:30000,statement_timeout:15000,application_name:'janun-render-v27'}))}return database}
