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


## Creative workflows

The Image & Design interface presents four non-explicit workflows: the integrated FLUX.1 schnell endpoint, fantasy and environment concepts, original character and illustration concepts, and non-sexual 3D/game concepts.

Additional model providers will be considered only after reviewing safety, licensing, privacy, hardware requirements, and total cost.
