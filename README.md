# PageOfContent — POC AI

A standalone dark-mode creative AI workspace for the RXstarGaming ecosystem.

## Included in this starter
- Responsive interface with seven workspace modes.
- Cloudflare Worker API endpoint at `/api/chat`.
- Workers AI binding for text chat.
- D1 schema for future projects, conversations and messages.
- R2 bucket binding for future user-uploaded/generated assets.

## Cloudflare setup
1. Install Node.js on a computer and clone this repository.
2. Run `npm install`.
3. Run `npx wrangler login` and authorize the correct Cloudflare account.
4. Create D1: `npx wrangler d1 create pageofcontent-db`. Copy the returned database ID into `wrangler.jsonc` replacing `REPLACE_WITH_D1_DATABASE_ID`.
5. Create R2: `npx wrangler r2 bucket create pageofcontent-assets`.
6. Initialize D1: `npx wrangler d1 execute pageofcontent-db --remote --file=./schema.sql`.
7. Confirm Workers AI is enabled and the account has an available allowance.
8. Run `npx wrangler deploy`.

## GitHub / Cloudflare deployment
Connect the GitHub repository to Cloudflare Workers & Pages, select the repository and configure the build/deploy command as `npx wrangler deploy`. The repository includes `wrangler.jsonc`; Cloudflare will deploy the Worker and its static assets.

## Important limitations in this first scaffold
- The chat endpoint is a prototype and is not yet protected by user authentication or abuse-rate controls. Do not expose it publicly until Cloudflare Turnstile/rate limiting and appropriate access controls are configured.
- The D1 schema and R2 binding are prepared, but user sign-in, saved chat history, project CRUD and file upload UI are not implemented yet.
- Image generation, web search and YouTube/other account integrations require separate approved services and connections.
- Free-plan quotas apply. Do not enable paid usage without reviewing pricing and setting limits.
- The application is designed for lawful, original, non-explicit creative use and does not bypass platform safeguards.
