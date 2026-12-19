# Umacut on Cloudflare and Netlify (move off Vercel)

Nothing here changes the live site while it is on Vercel. Vercel keeps using /api and vercel.json.

- Cloudflare (Workers with static files): wrangler.jsonc, cloudflare/worker.js, _headers, .assetsignore.
  Website files are free; /api/transcribe, /api/football, /api/sfx, /api/brand run the same /api code
  through server/node-adapter.mjs. /api/account is passed on to Netlify (ACCOUNT_API_URL).
  Settings typed in Cloudflare: GROQ_API_KEY, FOOTBALL_DATA_KEY, DATABASE_URL (secrets),
  ACCOUNT_PROXY_KEY (secret), ACCOUNT_API_URL (e.g. https://<site>.netlify.app/api/account).
- Netlify: netlify.toml, netlify/functions/account.mjs (api/account.js through the same adapter).
  Settings typed in Netlify: DATABASE_URL, ACCOUNT_PROXY_KEY (same value as Cloudflare).
  Updates only when sign-in code changes (see the ignore line), because each update costs credits.

Why two hosts: checking a password (scrypt) takes about 46 ms of computer work; Cloudflare's free plan
allows 10 ms per request. Everything else mostly waits on other services, which doesn't count.

Check on Cloudflare (test address umacut.centval37.workers.dev until the move): /api/health shows which settings are in place (never the values) and whether the database answers.
