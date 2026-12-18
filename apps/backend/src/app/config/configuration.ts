import { resolve } from 'node:path';

export default () => ({
  port: parseInt(process.env.PORT ?? '8080', 10),
  databaseUrl: process.env.DATABASE_URL,
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  clerk: {
    secretKey: process.env.CLERK_SECRET_KEY,
    /** Origins allowed to present session tokens (the storefront). Defaults to FRONTEND_URL. */
    authorizedParties: (process.env.CLERK_AUTHORIZED_PARTIES ?? process.env.FRONTEND_URL ?? 'http://localhost:3000')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
  },
  /**
   * Image storage. The bucket is private: images are served via /api/media (or a CDN in front of it).
   * With S3_BUCKET set, Amazon S3 is used with the server's IAM role (no keys); otherwise Backblaze B2.
   */
  storage: {
    s3Bucket: process.env.S3_BUCKET,
    s3Region: process.env.S3_REGION ?? 'ap-southeast-2',
    keyId: process.env.B2_KEY_ID,
    applicationKey: process.env.B2_APPLICATION_KEY,
    bucket: process.env.B2_BUCKET,
    endpoint: process.env.B2_ENDPOINT,
    region: process.env.B2_REGION,
    /** Prefix for image URLs sent to browsers; we store only keys, so this can change freely. */
    publicBaseUrl: (process.env.MEDIA_PUBLIC_BASE_URL ?? 'http://localhost:8080/api/media').replace(/\/+$/, ''),
  },
  /**
   * Online payments. Without the key id and secret, checkout offers cash on delivery only.
   * The webhook secret is the one typed when adding the webhook in the Razorpay dashboard.
   */
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID?.trim() || undefined,
    keySecret: process.env.RAZORPAY_KEY_SECRET?.trim() || undefined,
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || undefined,
  },
  /**
   * Email through Amazon SES. MAIL_FROM is the sender, e.g. "EcoTrivia <orders@ecotrivia.in>" (its domain
   * must be verified in SES); unset = no sending, previews only. New-order alerts go to ORDER_ALERT_EMAILS
   * (comma-separated), or ADMIN_EMAILS when that isn't set.
   */
  mail: {
    from: process.env.MAIL_FROM?.trim() || undefined,
    replyTo: process.env.MAIL_REPLY_TO?.trim() || undefined,
    region: process.env.SES_REGION ?? 'ap-southeast-2',
    teamEmails: (process.env.ORDER_ALERT_EMAILS ?? process.env.ADMIN_EMAILS ?? '')
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean),
  },
  seo: {
    /**
     * The storefront's built index.html, which pages are rendered from: a URL on the server
     * (compose.yaml sets http://web:8081/index.html), else a file (default: the storefront's own build).
     */
    templateSource: process.env.SEO_TEMPLATE_URL?.trim() || resolve(process.cwd(), '../frontend/dist/index.html'),
  },
  admin: {
    /** Only these emails get ADMIN (comma-separated in ADMIN_EMAILS). */
    emails: (process.env.ADMIN_EMAILS ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  },
});
