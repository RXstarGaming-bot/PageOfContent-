# PageOfContent — POC AI

> One assistant, one identity, continuously upgraded. Studios are task modes, not separate product tiers.

See [POC AI Technology & Build Plan](docs/POC-AI-TECH-PLAN.md) for the open-source review, architecture decisions, licensing notes, launch gates, and roadmap.

A standalone dark-mode creative AI workspace for the RXstarGaming ecosystem.

## Included in this starter
- Responsive interface with seven active workspace modes plus a disabled `rePOCai` video-studio preview labeled Coming Soon.
- Cloudflare Worker API endpoint at `/api/chat`.
- Workers AI binding for text chat.
- D1 schema for future projects, conversations and messages.
- No R2 dependency in this first version; file storage is deferred.

## Cloudflare setup
1. Install Node.js on a computer and clone this repository.
2. Run `npm install`.
3. Run `npx wrangler login` and authorize the correct Cloudflare account.
4. Create D1: `npx wrangler d1 create pageofcontent-db`. Copy the returned database ID into `wrangler.jsonc`.
5. Initialize D1: `npx wrangler d1 execute pageofcontent-db --remote --file=./schema.sql`.
6. Confirm Workers AI is enabled and the account has an available allowance.
7. Run `npx wrangler deploy`.

## GitHub / Cloudflare deployment
Connect the GitHub repository to Cloudflare Workers & Pages, select the repository and configure the build/deploy command as `npx wrangler deploy`. The repository includes `wrangler.jsonc`; Cloudflare will deploy the Worker and its static assets.

## Important limitations in this first scaffold
- The chat endpoint now has a Cloudflare Worker rate-limiting binding (12 requests per 60 seconds per client IP, evaluated per Cloudflare location) and a 64 KB request-body limit. Cloudflare documents these limits as approximate and location-local; IP limits can also affect people sharing a network. This is an initial abuse barrier, not authentication. User authentication, account-level quotas, stronger bot protection (such as Turnstile), and authorization checks are still required before unrestricted public launch.
- The D1 schema is prepared, but user sign-in, saved chat history, project CRUD and file upload UI are not implemented yet.
- File uploads and persistent media storage are deferred; this version does not require an R2 bucket.
- POCai Image Creation now has an original prompt composer, a guarded Worker endpoint and a Cloudflare FLUX.1 schnell integration. It is deliberately disabled by default pending billing review. Web research and YouTube/other account integrations remain optional or unconnected.
- Free-plan quotas apply. Do not enable paid usage without reviewing pricing and setting limits.
- The application is designed for lawful, original, non-explicit creative use and does not bypass platform safeguards.


## Original POC AI core

- `src/ai-core.js` contains POC AI's own studio-role routing, unified identity instructions, message validation, optional per-studio model selection, and response-shape normalization.
- `src/index.js` uses that core in the Cloudflare Worker and falls back to the default configured Workers AI model if an optional specialist model fails.
- `tests/ai-core.test.js` covers core validation, model selection, history handling, and common response formats. Run with `npm test` after installing dependencies.
- Optional model variables can be configured as `AI_MODEL_CHAT`, `AI_MODEL_CONTENT`, `AI_MODEL_DESIGN`, `AI_MODEL_CHARACTER`, `AI_MODEL_GAMING`, `AI_MODEL_WORKSPACE`, and `AI_MODEL_CODE`. If unset, each studio uses `AI_MODEL`. All modes remain one POC AI product.

The Worker enforces a configured request rate limit and bounded request/history sizes. The image-generation route is implemented but disabled by default; it does not add login, persistent image storage, durable conversation memory, account-level quotas, or a strict globally consistent limiter. Web search remains disabled unless separately enabled. Do not advertise any disabled capability as live.


## rePOCai — coming soon

rePOCai is the planned video creation and automation studio inside the single POC AI product. The current interface contains only a lightweight animated Coming Soon navigation tile; no video-generation or publishing functionality is implemented yet.

Revid.ai is a product reference for studying prompt/script-to-video workflows, scene assembly, voiceover, captions, editing, automation, and publishing concepts. It is a reference for product research—not a source to copy. Before adopting any third-party code, API, model, or asset, verify its current public availability, licence, terms, API access, and cost. Keep provider integrations modular and require approval before enabling paid services.

Research notes and implementation constraints live in [the technology plan](docs/POC-AI-TECH-PLAN.md).

## POCai Image Creation

See [Image Creation documentation](docs/IMAGE-CREATION.md) for the original implementation, supported creative styles, safety boundary, privacy behavior, and Cloudflare model/pricing details. The studio is available through Image & Design in the development UI. Generation is disabled by default until the account's billing and free allowance are reviewed.


## POCai visual identity and image engine directory

The development interface now includes a refreshed Aurora visual system with a violet/cyan/pink accent palette, a redesigned POCai brand mark, subtle motion, and light/dark theme support. Image & Design also contains a directory of POCai creative workflows: integrated FLUX, fantasy/environment concepts, original character/illustration concepts, and non-sexual 3D/game concepts. Additional providers require safety, licensing, privacy, and cost review.
