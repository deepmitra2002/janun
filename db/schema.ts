import {sqliteTable,text,integer,uniqueIndex,index} from 'drizzle-orm/sqlite-core';
export const reports=sqliteTable('reports',{id:text('id').primaryKey(),serviceSlug:text('service_slug'),reason:text('reason').notNull(),message:text('message').notNull(),createdAt:text('created_at').notNull(),status:text('status').notNull().default('pending')});
export const sourceRevisions=sqliteTable('source_revisions',{id:text('id').primaryKey(),sourceId:text('source_id').notNull(),version:integer('version').notNull(),content:text('content').notNull(),note:text('note').notNull(),actorId:text('actor_id').notNull(),createdAt:text('created_at').notNull()},table=>[uniqueIndex('source_revision_version').on(table.sourceId,table.version)]);
export const documentDecisions=sqliteTable('document_decisions',{id:text('id').primaryKey(),pair:text('pair').notNull(),version:integer('version').notNull(),content:text('content').notNull(),actorId:text('actor_id').notNull(),createdAt:text('created_at').notNull()},table=>[uniqueIndex('document_decision_version').on(table.pair,table.version)]);

export const catalogueServices=sqliteTable('catalogue_services',{id:text('id').primaryKey(),slug:text('slug').notNull().unique(),category:text('category').notNull(),status:text('status').notNull(),record:text('record').notNull(),revision:integer('revision').notNull().default(0),updatedAt:text('updated_at').notNull()});
export const researchRecords=sqliteTable('research_records',{id:text('id').primaryKey(),owner:text('owner').notNull(),kind:text('kind').notNull(),tableName:text('table_name').notNull(),record:text('record').notNull(),searchText:text('search_text').notNull()});
export const catalogueSources=sqliteTable('catalogue_sources',{id:text('id').primaryKey(),serviceId:text('service_id').notNull(),url:text('url').notNull(),title:text('title').notNull(),agency:text('agency').notNull(),currentVersion:text('current_version')});
export const catalogueVersions=sqliteTable('catalogue_versions',{id:text('id').primaryKey(),sourceId:text('source_id').notNull(),status:text('status').notNull(),content:text('content').notNull(),claims:text('claims').notNull(),retrievedAt:text('retrieved_at').notNull(),verifiedAt:text('verified_at'),reviewDue:text('review_due')});
export const catalogueAudit=sqliteTable('catalogue_audit',{id:text('id').primaryKey(),actorId:text('actor_id').notNull(),action:text('action').notNull(),target:text('target').notNull(),note:text('note').notNull(),createdAt:text('created_at').notNull()});
export const datasetImports=sqliteTable('dataset_imports',{id:text('id').primaryKey(),cursor:integer('cursor').notNull().default(0),completed:integer('completed').notNull().default(0),updatedAt:text('updated_at').notNull()});
export const docsState=sqliteTable('docs_state',{id:text('id').primaryKey(),revision:integer('revision').notNull().default(0),draft:text('draft').notNull(),published:text('published').notNull(),visibility:text('visibility').notNull(),updatedAt:text('updated_at').notNull(),publishedAt:text('published_at').notNull()});
export const docsHistory=sqliteTable('docs_history',{id:text('id').primaryKey(),revision:integer('revision').notNull(),action:text('action').notNull(),content:text('content').notNull(),note:text('note').notNull(),actorId:text('actor_id').notNull(),createdAt:text('created_at').notNull()});
export const noticeMonitors=sqliteTable('notice_monitors',{id:text('id').primaryKey(),fingerprint:text('fingerprint'),parserVersion:text('parser_version'),links:text('links').notNull().default('[]'),checkedAt:text('checked_at'),successAt:text('success_at'),nextCheck:text('next_check'),lease:text('lease'),status:text('status').notNull().default('never'),error:text('error')});
export const noticeCandidates=sqliteTable('notice_candidates',{id:text('id').primaryKey(),sourceId:text('source_id').notNull(),fingerprint:text('fingerprint').notNull(),beforeLinks:text('before_links').notNull(),afterLinks:text('after_links').notNull(),observedAt:text('observed_at').notNull(),status:text('status').notNull().default('pending'),revision:integer('revision').notNull().default(0),draft:text('draft'),published:text('published'),reviewedBy:text('reviewed_by'),publishedAt:text('published_at')},table=>[uniqueIndex('notice_source_fingerprint').on(table.sourceId,table.fingerprint)]);

export const experiences = sqliteTable('reality_reports', {
 id:text('id').primaryKey(),
 service:text('service').notNull(),
 area:text('area').notNull(),
 amount:integer('amount').notNull(),
 days:integer('days').notNull(),
 documents:text('documents',{mode:'json'}).$type<string[]>().notNull(),
 other:text('other').notNull(),
 outcome:text('outcome').notNull(),
 month:text('month').notNull(),
 createdAt:text('created_at').notNull(),
 status:text('status').notNull().default('visible'),
 isDemo:integer('is_demo',{mode:'boolean'}).notNull().default(false)
},t=>[index('reality_lookup').on(t.service,t.area,t.status,t.createdAt)]);
