# POCai Live Web Research

## Current state

The live research integration is implemented on the `cloudflare-agents-foundation` development branch, but it is **disabled by default**. POCai continues to use its existing Workers AI chat until the search provider and billing configuration are deliberately enabled.

## How it works

- The chat backend detects questions that are likely to need current information or an identity lookup (for example, "Who is [person]?" or a standalone public username).
- When enabled, the Worker calls Cloudflare's Web Search API through the existing Workers AI binding.
- Up to five search results are passed to the model as untrusted reference material.
- The model is instructed to ground factual claims in the results and cite them as [1], [2], etc.
- POCai displays clickable source links below the answer.
- If search fails, chat falls back to the normal model response and does not pretend that research succeeded.
- Explicit sexual-content discovery is filtered before a query is sent to the search provider. Neutral, non-graphic questions about public people or media-industry history can still be researched.

## Configuration

The current safe defaults in `wrangler.jsonc` are:

```json
{
  "WEB_SEARCH_ENABLED": "false",
  "WEB_SEARCH_PROVIDER": "ceramic",
  "AI_GATEWAY_ID": "default"
}
```

To enable later, first configure Cloudflare AI Gateway and an approved provider payment method or provider API key, then change `WEB_SEARCH_ENABLED` to `true` in the development environment only. Do not put provider secrets in source code or commit them to GitHub.

Supported providers are `ceramic`, `exa`, and `linkup`. The Worker uses the `env.AI.websearch()` method and the configured gateway ID.

## Cost and limits

Cloudflare's documentation lists these provider rates at the time this integration was added:

| Provider | Listed rate per 1,000 searches |
| --- | ---: |
| Ceramic.ai | $0.25 |
| Linkup | $5.00 |
| Exa | $7.00 |

Rates can change. Cloudflare says AI Gateway Unified Billing uses prepaid credits, and credit purchases require a credit card. With a provider key stored in AI Gateway, the provider bills under its own agreement instead. Workers AI model inference is separate and may have its own usage allowance or charges.

**This is not unlimited or guaranteed free.** Keep the feature disabled until the account owner reviews the provider terms, current pricing, and billing setup. The existing chat rate limiter also remains in place.

## Verification

Run the project tests with:

```sh
npm test
```

The tests cover automatic research intent detection, disabled-by-default behavior, source injection, clickable-source response data, and filtering of explicit-content discovery. A successful test run and a deployed health check are still required before describing the feature as live in the preview.
