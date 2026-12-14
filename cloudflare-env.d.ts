declare namespace Cloudflare {
  interface Env {
 OPENAI_API_KEY?:string;
 OPENAI_MODEL?:string;
 GEMINI_API_KEY?:string;
 GEMINI_MODEL?:string;
    DB?: D1Database;
    JANUN_SOURCE_ADMIN_EMAIL?: string;
    BUCKET?: R2Bucket;
  }
}
