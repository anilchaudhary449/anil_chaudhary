// Type definitions for Cloudflare Worker environment bindings

export interface Env {
    // D1 Database binding
    DB: D1Database;

    // Environment variables
    ADMIN_USER?: string;
    ADMIN_PASS?: string;
    RESEND_API_KEY?: string;
    EMAIL_TO?: string;
}
