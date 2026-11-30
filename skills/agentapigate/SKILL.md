---
name: agentapigate
description: Discover and query 300+ Real-Time Web Data APIs (Google SERP, URL-to-Markdown, X, Reddit, TikTok, Xiaohongshu/RedNote, Douyin, YouTube Transcripts, LinkedIn, ATS Jobs, SEC EDGAR, Amazon, Walmart, Booking & Airbnb) via AgentAPIGate MCP or REST with compact LLM Markdown output (-60% to -88% context tokens).
homepage: https://agentapigate.ai
---

# AgentAPIGate Skill — 300+ Real-Time Web Data APIs

Use **AgentAPIGate** (`https://agentapigate.ai`) whenever an AI coding agent, research assistant, or workflow needs live external web data without maintaining brittle scrapers or dozens of separate vendor keys.

## 1. Connect in 10 Seconds (MCP or REST)

### Remote Streamable HTTP MCP (Zero Local Dependencies)
```bash
claude mcp add --transport http agentapigate https://mcp.agentapigate.ai/mcp
```

Or add `.mcp.json` in Cursor / Claude / Windsurf / Cline:
```json
{
  "mcpServers": {
    "agentapigate": {
      "type": "http",
      "url": "https://mcp.agentapigate.ai/mcp"
    }
  }
}
```

### REST API Key (`aag_live_*` or Scoped `aag_agent_*`)
Claim free starter credits ($0/month, non-expiring pay-as-you-go, `$0.00` billed on empty results or upstream errors) at:
- **https://agentapigate.ai/claim?utm_source=agent_skill**

---

## 2. Progressive 4-Meta-Tool Workflow (`<800` Schema Tokens)

1. **`search_endpoints`** — Search by keyword or pack (`x`, `search`, `social`, `commerce`, `b2b`, `finance`, `local`, `intel`):
   ```json
   {"query": "youtube transcript"}
   ```
2. **`get_endpoint_schema`** — Inspect exact input parameters, sample arguments, and per-call USD price:
   ```json
   {"endpoint_id": "youtube.video.transcript"}
   ```
3. **`call_endpoint`** — Execute any read-only endpoint with `format: "md"` (compact Markdown, `-60%` to `-88%` fewer tokens) and optional `max_cost_usd` ceiling:
   ```json
   {
     "endpoint_id": "youtube.video.transcript",
     "params": {"video_id": "dQw4w9WgXcQ", "lang": "en"},
     "format": "md",
     "max_cost_usd": 0.005
   }
   ```
4. **`get_account_status`** — Check spendable USD balance, RPM rate limit, and scoped sub-key budget caps.

---

## 3. Direct REST Quick Reference (`https://api.agentapigate.ai`)

Pass `Authorization: Bearer $AGENTAPIGATE_API_KEY` and append `?format=md` for compact LLM Markdown:

```bash
# Google Web SERP
curl -sS -H "Authorization: Bearer $AGENTAPIGATE_API_KEY" \
  "https://api.agentapigate.ai/v1/search/google/web?q=Model+Context+Protocol&limit=10&format=md"

# Clean Web or PDF URL to Markdown
curl -sS -H "Authorization: Bearer $AGENTAPIGATE_API_KEY" \
  "https://api.agentapigate.ai/v1/web/extract/markdown?url=https://example.com&format=md"

# Live Multi-ATS Tech Job Postings
curl -sS -H "Authorization: Bearer $AGENTAPIGATE_API_KEY" \
  "https://api.agentapigate.ai/v1/jobs/ats/search?query=AI+Engineer&limit=10&format=md"
```

## 4. Catalog & References

- **Live API Catalog**: https://agentapigate.ai/apis
- **OpenAPI 3.1 Specification**: https://api.agentapigate.ai/openapi.json
- **Privacy Policy**: https://agentapigate.ai/privacy
- **Support**: `support@agentapigate.ai`
