# POC AI — Technology & Build Plan

Last reviewed: 2026-12-28

## Product rule

POC AI is one product with one identity and one continuously upgraded capability set. The seven studios are task modes inside one assistant, not separate paid editions. Model selection and specialist workflows stay behind the POC AI interface.

Do not promise unlimited free inference. Keep a free-first default, expose quotas honestly, set provider spending limits, and require owner approval before adding a paid service.

## Current deployment shape

- Frontend: static HTML/CSS/JavaScript in `public/index.html`.
- API: Cloudflare Worker in `src/index.js`.
- Text model: Cloudflare Workers AI through the `AI` binding.
- Persistence: D1 database is configured; schema and application-level user history still need to be completed.
- Object storage: deliberately omitted. Do not add R2 unless a genuinely needed feature justifies its cost.
- Git branches: `main` is the repository default/production-intended branch; `cloudflare-agents-foundation` is the active development branch and is currently 20 commits ahead. Do not treat the development branch as production or connect public launch links to its preview URL. Promote changes to `main` only after review, tests, security controls, and a verified production deployment.

The current app is a working prototype, not yet a complete public AI platform. It has chat and mode prompts, but not production authentication, durable user conversations, web search, image generation, or a full tool/agent runtime.

## Open-source projects reviewed

These are candidate building blocks, not code copied into this repository. Check the exact version, dependencies, model licences, and current licence file again before adopting any component.

| Project | Licence / operating model | Useful role | Decision |
|---|---|---|---|
| [LangGraph](https://github.com/langchain-ai/langgraph) | MIT | Stateful agent orchestration, checkpoints, streaming, approval steps | Best framework to evaluate if/when we add a separate Node/Python agent service. Do not force it into the current Worker until compatibility and bundle/runtime limits are tested. |
| [CrewAI](https://github.com/crewAIInc/crewAI) | MIT | Role-based multi-agent workflows | Useful alternative for specialist teams; Python runtime means separate hosting. Avoid running multiple competing orchestration frameworks. |
| [LiteLLM](https://github.com/BerriAI/litellm) | Open-source gateway; verify current licence/version | One API across many model providers, fallbacks and cost controls | Good future gateway if we operate a persistent service. It is not a drop-in library for a Cloudflare Worker. |
| [Haystack](https://github.com/deepset-ai/haystack) | Apache-2.0 | Retrieval-augmented generation, indexing and search pipelines | Candidate for a dedicated knowledge/research service; Python dependencies make it unsuitable as a direct Worker bundle. |
| [Crawl4AI](https://github.com/unclecode/crawl4ai) | Apache-2.0 with attribution terms in current project materials | Web-page extraction for a research agent | Optional later service. Respect robots rules, site terms, privacy, and rate limits; do not build stealth scraping or access-control bypasses. |
| [ComfyUI](https://github.com/Comfy-Org/ComfyUI) | GPL-3.0 | Visual image/media workflow engine | Keep as an optional separately hosted creative engine; requires substantial compute and model licences. Not free just because source is public. |
| [Ollama](https://github.com/ollama/ollama) | MIT software licence; each model has its own licence | Run compatible open models on a user's own computer/server | Useful local option for power users; not a free hosted inference backend for our Cloudflare site. |
| [Dify](https://github.com/langgenius/dify) | Review edition and component licences before adoption | Visual LLM app/workflow reference | Study its workflow UX; likely too heavy and duplicative to embed as POC AI's core. |

## Recommended architecture

### Phase A — strengthen the current Cloudflare app

1. Keep the existing single POC AI interface and Worker API.
2. Add a server-side provider adapter so model IDs are not hard-coded in UI code.
3. Add a task router: chat, writing, research, code, and visual-concept tasks can select a suitable configured model or tool.
4. Add D1-backed conversations and projects with per-user ownership checks.
5. Add abuse protection, request limits, input validation, safe error messages, and operational logging that excludes message contents by default.
6. Add a web-research adapter only after choosing a provider with clear terms, rate limits, and pricing.
7. Add file uploads only after selecting storage. Keep R2 optional; D1 can store small text metadata but is not a media bucket.

### Phase B — specialist tools behind the same identity

- Research specialist: approved search API + page extraction + source citations.
- Writing specialist: outlines, drafts, rewrites, content calendars.
- Coding specialist: code explanation, generation, lint/test workflows in an isolated environment.
- Visual specialist: prompt/design assistance first; connect a real image engine only when compute and model licences are confirmed.
- Character/world specialist: original fictional character sheets and worldbuilding.
- Workspace specialist: saved projects, notes, tasks, and user-controlled memory.

Specialists should be tools/workflows called by the same POC AI orchestrator. They must not become separate products or artificial subscription tiers.

### Phase C — optional external engines

Use LangGraph or CrewAI only if workflows become too complex for a small TypeScript orchestrator. Use LiteLLM only if multiple providers need a common gateway and we can host and secure it. Use ComfyUI only as a separate visual compute service. These services are optional and should not block the free-first core.

## Public launch gates

Do not describe the app as production-ready until all are complete:

- Authentication and authorization for saved user data.
- Rate limiting and abuse protection on chat and any costly endpoint.
- Privacy policy, terms, contact/support route, and clear AI disclosure.
- Data deletion/export path and retention rules.
- Model/provider terms and licence review.
- Security review of dependencies, secrets, and API routes.
- Mobile and desktop tests, accessibility checks, and basic automated tests.
- Google Search Console verification and sitemap after the public URL is stable.
- Analytics only with appropriate privacy disclosure and consent where required.

## Safety and source-code rules

- Use only lawful, permission-respecting public sources and APIs.
- Do not scrape behind logins, paywalls, or access controls; do not evade robots rules or rate limits.
- Do not add explicit sexual-generation features or adult-content services.
- Never commit API keys, tokens, private user data, or credentials.
- Keep third-party licence notices and attribution required by each project.
- A public GitHub repository does not make every dependency, model weight, dataset, or hosted API free for commercial or unrestricted use.

## Cost reality

Open-source code can remove software licence fees, but it does not remove hosting, GPU, bandwidth, storage, search API, or model-inference costs. Cloudflare Workers AI currently documents a daily free allocation and charges above it on eligible plans; verify the live pricing page before changing billing. Never enable paid usage without the owner's explicit approval.

## Next engineering priorities

1. Test current chat response and error handling.
2. Add D1 schema migration and durable conversation CRUD.
3. Add authentication before storing personal conversations.
4. Add request limits and abuse protection before broad public promotion.
5. Add provider abstraction and a single research/search integration.
6. Add visual generation only after confirming a no-cost/acceptable-cost provider and compute path.



## rePOCai — planned video creation and automation studio

Status: **Coming Soon — planning and research only.** The existing UI may show a disabled, softly animated, multicolour rePOCai tile. Do not imply video generation, editing, rendering, scheduling, or publishing is available until each capability is implemented and tested.

### Product direction

- Keep rePOCai inside the single POC AI product and unified interface; it is not a separate product or paid tier.
- Target workflows: idea/script to video, text/image-to-video through approved providers, storyboard and scene planning, voiceover, captions, timeline assembly, editing, export, and user-approved publishing/automation.
- Use lightweight, smooth UI animation and respect reduced-motion preferences.
- Keep video providers behind modular adapters. Expose provider availability, quotas, pricing, and limitations honestly; never enable paid generation without the owner's explicit approval.

### Revid.ai research reference

Treat [Revid.ai](https://www.revid.ai/) as a leading product example for studying the user experience and workflow of automated short-form video creation. In future research, investigate only publicly available information: product pages, documentation, API/MCP/CLI availability, public repositories, published integrations, pricing/quotas, terms, and official announcements. Re-check details because availability and pricing can change.

Do not assume Revid.ai's proprietary application, models, or cloud backend source code is public. Do not copy proprietary code, assets, prompts, or branding. Reuse only components whose public licence and terms permit the intended use, preserving required notices and attribution. Distinguish an official API from a community wrapper or unofficial integration.

### Implementation gate

Before building the full studio, prepare a capability matrix covering script-to-video, scene generation, image/video models, voice, captions, editing/rendering, automation, publishing, API access, licensing, hosting requirements, and total cost. Prefer a free-first path, but do not describe GPU inference, storage, bandwidth, or third-party APIs as free without verified limits. Keep the initial UI placeholder disabled until a real workflow is ready.
