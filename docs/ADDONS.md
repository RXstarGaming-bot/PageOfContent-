# POCai Add-ons

Status: development preview architecture and directory only.

## Purpose

POCai Add-ons is a modular directory for discovering focused extensions without mixing every capability into the main assistant. Each add-on must disclose whether it is an existing workspace, a concept, or a connected and verified integration.

## Modules represented in the current UI

- **AI Model Hub** — future catalog for model families, checkpoint metadata, licensing, compatibility, privacy and hardware/cost notes. The current card is informational; it does not download or load external model weights.
- **Developer Studio** — routes users to the existing Website & Code workspace. It is not a separate code execution sandbox.
- **Theme Studio** — exposes the existing appearance toggle and documents the Aurora visual identity. It does not install third-party themes.
- **Privacy & Security Lab** — intended for age-appropriate privacy education, account safety, defensive security concepts and safe diagnostics. It does not provide a proxy, anonymity tunnel or dark-web access.
- **API & Integration Desk** — planning and documentation for future API connections. No credentials or external accounts are connected by this directory.
- **Compatibility & Safety** — review gate for licensing, privacy, security, age-appropriateness, costs and reliability.

## Integration policy

Before an add-on is marked connected, it must have:
1. A documented provider and exact capability.
2. A reviewed license and attribution requirements.
3. A privacy and security assessment.
4. Clear hardware, hosting, quota and billing requirements.
5. Server-side credential handling where credentials are required.
6. A tested health/status check and graceful failure behavior.
7. An age-appropriate intended use and product-safety review.

The directory does not integrate explicit-content generation services or dark-web access proxies. It does not include code, links, model downloads, or configuration for those uses.

## Current implementation status

- Add-ons navigation and responsive directory are implemented in `public/index.html`.
- Existing Code, Image & Design, Workspace, and appearance controls are linked from relevant cards.
- The model hub, privacy lab and API desk are informational concepts, not live integrations.
- No new model provider, network proxy, paid service, secret, account connection, or production deployment is enabled.
- This is a UI and architecture foundation; automated tests and a live preview check remain outstanding.

## Next engineering steps

1. Define a typed manifest for add-ons (id, title, description, category, status, permissions, cost disclosure, documentation URL).
2. Add server-owned capability checks; never trust a client-side status flag to authorize provider access.
3. Add per-integration tests and a health endpoint only when a real provider is selected and approved.
4. Keep credentials out of browser code and source control.
