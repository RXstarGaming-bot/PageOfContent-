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


## Image engine directory

The Image & Design studio includes a small directory of general-purpose creative engines:

- [ComfyUI](https://github.com/comfyanonymous/ComfyUI) — modular, node-based workflows.
- [Fooocus](https://github.com/lllyasviel/Fooocus) — simplified Stable Diffusion XL interface.
- [Stable Diffusion WebUI](https://github.com/AUTOMATIC1111/stable-diffusion-webui) — extensible community interface.
- POCai FLUX.1 schnell — the integrated model endpoint, disabled pending billing review.

These are general-purpose tools for non-explicit creative work. POCai does not operate the third-party tools or guarantee their current availability, hardware requirements, licences, privacy practices, terms, or prices. Users must review the official project documentation before installing or using them.

POCai does not provide a directory of pornography generators, explicit-content services, or tools intended to create sexual imagery. The image studio is designed for non-explicit fantasy, anime, original characters, gaming art, illustration, and 3D concepts.

## Visual identity refresh

The Image & Design workspace and shared shell now use a POCai Aurora palette: deep navy surfaces, violet/cyan/pink accents, soft ambient gradients, a refreshed brand mark, and restrained hover/entry motion. Dark and light appearance settings remain supported. Motion respects the user's reduced-motion preference.
