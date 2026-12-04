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
- Production custom domains (`www.dolphinradar.art` + 301 apex `dolphinradar.art`) are managed via Cloudflare Workers Builds (`main` branch auto-deploy).
- Live upstream Instagram lookup can be enabled later via `INSTAGRAM_PROVIDER_ENDPOINT` (HTTPS) + `INSTAGRAM_PROVIDER_TOKEN` Wrangler secrets.
