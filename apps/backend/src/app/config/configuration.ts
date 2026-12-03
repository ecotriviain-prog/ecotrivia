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
  /** Backblaze B2 (S3-compatible API). The bucket is private: images are served via /api/media. */
  storage: {
    keyId: process.env.B2_KEY_ID,
    applicationKey: process.env.B2_APPLICATION_KEY,
    bucket: process.env.B2_BUCKET,
    endpoint: process.env.B2_ENDPOINT,
    region: process.env.B2_REGION,
    /** Prefix for image URLs sent to browsers; we store only keys, so this can change freely. */
    publicBaseUrl: (process.env.MEDIA_PUBLIC_BASE_URL ?? 'http://localhost:8080/api/media').replace(/\/+$/, ''),
  },
  admin: {
    /** Only these emails get ADMIN (comma-separated in ADMIN_EMAILS). */
    emails: (process.env.ADMIN_EMAILS ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  },
});
