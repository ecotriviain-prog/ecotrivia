# EcoTrivia on AWS (one EC2 server + RDS)

The storefront and the API run on one EC2 server with Docker Compose:

- **web**: Caddy serves the built storefront and passes `/api/*` (and `api.<domain>`) to the API. HTTPS certificates are automatic.
- **api**: the NestJS backend (`apps/backend/Dockerfile`). It runs database migrations on start.
- **Database**: Amazon RDS PostgreSQL, reachable only from this server.
- **Images**: Amazon S3 bucket `ecotrivia-media-sydney` (ap-southeast-2), read by the API (`/api/media/*`) through the instance role. The old `B2_*` settings in `api.env` are unused: S3 wins when `S3_BUCKET` is set.

## Deploy

From the repository root on your Mac:

```sh
deploy/aws/deploy.sh
```

## Server files (not in git)

| File | What |
|---|---|
| `/opt/ecotrivia/api.env` | API settings: `DATABASE_URL`, `DIRECT_URL` (RDS), `FRONTEND_URL`, `MEDIA_PUBLIC_BASE_URL`, `CLERK_SECRET_KEY`, `ADMIN_EMAILS`, `S3_BUCKET` + `S3_REGION` (images, via the instance role `ecotrivia-api-role`; or `B2_*`), `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` (+ `RAZORPAY_WEBHOOK_SECRET`) for online payments, `MAIL_FROM` (+ `MAIL_REPLY_TO`, `ORDER_ALERT_EMAILS`) for email via Amazon SES (the role needs `ses:SendEmail`) |
| `/opt/ecotrivia/web.env` | `SITE_HOST` (the domain, without https://) and `VITE_CLERK_PUBLISHABLE_KEY` |
| `/opt/ecotrivia/rds-ca.pem` | Amazon RDS certificate bundle (https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem) |
| `~/.pgpass` | RDS password for `psql` / `pg_dump` on the server |

Changing the domain: set `SITE_HOST` in `web.env` and `FRONTEND_URL` / `MEDIA_PUBLIC_BASE_URL` in `api.env`, then run the deploy again.

## Network speed (BBR)

Both containers use BBR congestion control (`sysctls` in `compose.yaml`). On the lossy India ↔ Sydney
route it cut a 206 KB download from 15–25 s to 2.5–5 s. It needs the host's `tcp_bbr` kernel module,
loaded at boot by `/etc/modules-load.d/bbr.conf` (one line: `tcp_bbr`). On a new server, create that
file and run `sudo modprobe tcp_bbr` before the first deploy, or the containers won't start.

## Logs

```sh
ssh -i .secrets/ecotrivia-aws.pem ubuntu@54.253.47.128
cd /opt/ecotrivia/app && docker compose --env-file /opt/ecotrivia/web.env -f deploy/aws/compose.yaml logs -f --tail=100
```
