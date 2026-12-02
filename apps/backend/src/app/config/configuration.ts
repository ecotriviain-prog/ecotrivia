export default () => ({
  port: parseInt(process.env.PORT ?? '8080', 10),
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  jwt: {
    secret: process.env.JWT_SECRET ?? 'dev-secret',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  },
  admin: {
    email: process.env.ADMIN_EMAIL ?? 'admin@egarden.local',
    password: process.env.ADMIN_PASSWORD ?? 'Admin@123',
  },
});
