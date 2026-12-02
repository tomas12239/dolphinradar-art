# dolphinradar.art

Independent Next.js 16 + OpenNext Cloudflare Workers application for **DolphinRadar** (`https://www.dolphinradar.art`).

## Stack & Deployment
- Framework: Next.js 16.4.6 (App Router) + React 19 + TypeScript
- Hosting: Cloudflare Workers via `@opennextjs/cloudflare` (`wrangler.jsonc`)
- ExFAT build helpers: `scripts/exfat-build-compat.mjs`, `scripts/remove-appledouble.mjs`, `scripts/check-build-secrets.mjs`

## Commands
```bash
pnpm install
pnpm run typecheck
pnpm run build
export CLOUDFLARE_API_TOKEN="..."
pnpm run deploy
```

## Notes
- Custom domain (`www.dolphinradar.art`) is intentionally **not** bound in `wrangler.jsonc` until preview approval.
- Live upstream Instagram lookup can be enabled later via `INSTAGRAM_PROVIDER_ENDPOINT` (HTTPS) + `INSTAGRAM_PROVIDER_TOKEN` Wrangler secrets.
