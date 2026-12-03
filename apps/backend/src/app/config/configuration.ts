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
  admin: {
    /** Only these emails get ADMIN (comma-separated in ADMIN_EMAILS). */
    emails: (process.env.ADMIN_EMAILS ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  },
});
