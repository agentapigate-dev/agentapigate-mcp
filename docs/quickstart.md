# Quickstart & Authentication Guide

AgentAPIGate connects AI coding agents and enterprise assistants to **300+ Real-Time Web Data APIs** through 4 read-only discovery meta-tools (`<800` tokens total).

## 1. Choose Your Connection Mode

### Mode A: 1-Click OAuth 2.1 (`https://mcp.agentapigate.ai/mcp`)
Interactive MCP clients (Claude Desktop, Claude Code, Cursor, Windsurf, VS Code) automatically discover `/.well-known/oauth-protected-resource` and open a browser consent prompt that provisions an isolated `aag_live_*` connector token with free starter credits.

```bash
claude mcp add --transport http agentapigate https://mcp.agentapigate.ai/mcp
```

### Mode B: Bearer API Key Header (CI, Headless Agents, Cline, SSH Servers)
Generate a master key (`aag_live_*`) or a budget-capped sub-key (`aag_agent_*`) from `https://agentapigate.ai/dashboard`:

```json
{
  "mcpServers": {
    "agentapigate": {
      "type": "http",
      "url": "https://mcp.agentapigate.ai/mcp",
      "headers": {
        "Authorization": "Bearer aag_live_YOUR_KEY"
      }
    }
  }
}
```

## 2. Progressive 3-Step Workflow

1. **Discover**: Call `search_endpoints` with `{"query": "youtube transcript"}` -> returns `youtube.video.transcript` (`$0.001/call`).
2. **Inspect**: Call `get_endpoint_schema` with `{"endpoint_id": "youtube.video.transcript"}` -> returns exact parameters and `sample_params`.
3. **Execute**: Call `call_endpoint` with `{"endpoint_id": "youtube.video.transcript", "params": {"video_id": "dQw4w9WgXcQ"}, "format": "md", "max_cost_usd": 0.005}` -> returns clean LLM Markdown (`$0.00` billed on empty results or upstream 4xx/5xx).
