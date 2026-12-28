# POCai Image Creation

An original, modular text-to-image studio inside POCai's Image & Design workspace.

## Start here

- [Feature specification, setup, privacy and pricing](../docs/IMAGE-CREATION.md)
- [Prompt validation](../src/image-core.js)
- [Worker API integration](../src/index.js)
- [Image studio UI](../public/index.html)
- [Prompt validation tests](../tests/image-core.test.js)
- [Worker route tests](../tests/worker-security.test.js)

## Current status

The UI and Worker integration are committed to the development branch. Image generation is **disabled by default** until the Cloudflare account plan and billing allowance are reviewed. No image-generation request is sent while disabled.

## Creative scope

Supports non-explicit fantasy, original characters, anime-inspired illustrations, gaming art, environments, product concepts and non-sexual 3D-style renders. It does not generate pornography, explicit sexual imagery, nudity, or sexualized depictions of minors.

## Model

Cloudflare Workers AI — `@cf/black-forest-labs/flux-1-schnell`.

This is a provider-hosted model integration, not a claim that POCai trained its own image model. POCai's original contribution is the studio UI, API route, prompt validation, and integration architecture.


## General-purpose engine directory

The Image & Design interface links to:
- [ComfyUI](https://github.com/comfyanonymous/ComfyUI)
- [Fooocus](https://github.com/lllyasviel/Fooocus)
- [Stable Diffusion WebUI](https://github.com/AUTOMATIC1111/stable-diffusion-webui)

These are listed as general-purpose creative engines, not as adult-content services. Check their official documentation for current requirements, terms, and costs.

The refreshed studio uses POCai's Aurora theme: navy surfaces, violet/cyan/pink accents, a redesigned wordmark treatment, and motion that respects reduced-motion settings.
