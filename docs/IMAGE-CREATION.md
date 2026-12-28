# POCai Image Creation

POCai Image Creation is an original, modular image-generation feature built for the Image & Design studio.

## Included

- Original Worker endpoint at `POST /api/image`.
- Cloudflare Workers AI FLUX.1 [schnell] text-to-image model.
- Prompt validation and a non-explicit creative-use boundary.
- A responsive prompt composer, starter ideas, preview, and local download control.
- No image hosting, account library, R2 bucket, or third-party API key is required by this implementation.

## Supported creative directions

Fantasy worlds, original characters, anime-inspired non-explicit artwork, gaming concepts, landscapes, architecture, vehicles, product concepts, illustrations, and non-sexual 3D-style renders.

This feature does not generate pornography, explicit sexual imagery, nudity, or sexualized depictions of minors.

## Enablement and cost

Image generation is deliberately disabled in `wrangler.jsonc` until the account's billing state and usage allowance are checked.

The endpoint uses the existing Workers AI binding and the model ID `@cf/black-forest-labs/flux-1-schnell`. Cloudflare's current pricing documentation lists a shared allowance of 10,000 Neurons per day on Workers Free. Workers Paid usage above that allowance is billed at $0.011 per 1,000 Neurons. Image generation consumes that shared allowance; there is no separate unlimited image quota.

To enable after reviewing the account plan and billing settings, change `IMAGE_GENERATION_ENABLED` to `true` in the Worker environment. Do not enable it if paid overage is not acceptable. Requests use four inference steps and the existing Worker rate limiter.

Official documentation:
- Model: https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/
- Pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/

## Privacy and storage

Generated output is returned to the browser as a data URL. This first version does not upload images to R2 or save them to a server-side gallery. The user may download the generated image locally. Do not send private or sensitive information in prompts.

## Architecture

- `src/image-core.js`: prompt validation and model selection.
- `src/index.js`: rate-limited Worker API route.
- `public/index.html`: Image & Design studio interface.
- `tests/image-core.test.js` and `tests/worker-security.test.js`: validation and route tests.

This is an initial text-to-image implementation, not an image editor, reference-image workflow, or multi-model marketplace. Model terms and output rights remain subject to the model provider's current licence and terms.


## POCai creative image tools

The Image & Design interface presents four non-explicit workflows: the integrated FLUX.1 schnell endpoint, fantasy and environment concept prompts, original character and illustration prompts, and non-sexual 3D/game concept prompts.

Additional model providers will be considered only after reviewing safety, licensing, privacy, hardware requirements, and total cost. POCai does not provide a directory of pornography generators or tools intended to create explicit sexual imagery.

## Visual identity refresh

The Image & Design workspace and shared shell now use a POCai Aurora palette: deep navy surfaces, violet/cyan/pink accents, soft ambient gradients, a refreshed brand mark, and restrained hover/entry motion. Dark and light appearance settings remain supported. Motion respects the user's reduced-motion preference.
