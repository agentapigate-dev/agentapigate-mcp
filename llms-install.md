# Installing AgentAPIGate MCP Server (`llms-install.md`)

Follow these deterministic steps to configure **AgentAPIGate** (**300+ Real-Time Web Data APIs** in 4 compact discovery meta-tools) in **Cline** (`cline_mcp_settings.json`).

---

## Step 1: Obtain an `AGENTAPIGATE_API_KEY` (Ask the User)

1. Ask the user for their `AGENTAPIGATE_API_KEY` (`aag_live_*` or scoped `aag_agent_*`).
2. If the user does not have an API key yet, share this link where they can claim free starter credits in 10 seconds ($0/month, non-expiring pay-as-you-go):
   - **https://agentapigate.ai/claim?utm_source=cline_marketplace**

---

## Step 2: Configure `cline_mcp_settings.json` (Recommended: Remote Streamable HTTP — Zero Build Needed)

AgentAPIGate hosts a zero-dependency **Streamable HTTP** MCP endpoint at `https://mcp.agentapigate.ai/mcp`. You do **not** need to install or compile anything locally unless the user explicitly prefers a local `stdio` process.

Add the `"agentapigate"` entry to the `mcpServers` object inside Cline's `cline_mcp_settings.json`:

```json
{
  "mcpServers": {
    "agentapigate": {
      "type": "streamableHttp",
      "url": "https://mcp.agentapigate.ai/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_AGENTAPIGATE_API_KEY"
      },
      "disabled": false,
      "autoApprove": [
        "search_endpoints",
        "get_endpoint_schema",
        "get_account_status"
      ]
    }
  }
}
```

*(Replace `YOUR_AGENTAPIGATE_API_KEY` with the key provided by the user in Step 1.)*

---

## Alternative Option: Local `stdio` Build from Source

If the user prefers running a local Node.js `stdio` MCP process (requires Node.js `>= 18`):

1. Clone and build this repository inside Cline's MCP servers folder (for example, `~/Documents/Cline/MCP/agentapigate-mcp` on macOS/Linux):
   ```bash
   git clone https://github.com/agentapigate/agentapigate-mcp.git
   cd agentapigate-mcp
   npm install
   npm run build
   ```
2. Add the compiled `build/index.js` entry to `cline_mcp_settings.json`:
   ```json
   {
     "mcpServers": {
       "agentapigate": {
         "command": "node",
         "args": ["/ABSOLUTE/PATH/TO/agentapigate-mcp/build/index.js"],
         "env": {
           "AGENTAPIGATE_API_KEY": "YOUR_AGENTAPIGATE_API_KEY"
         },
         "disabled": false,
         "autoApprove": [
           "search_endpoints",
           "get_endpoint_schema",
           "get_account_status"
         ]
       }
     }
   }
   ```

---

## Step 3: Verify Setup

Once connected, call `search_endpoints` with `{"query": "google search"}` to confirm the server responds with matching real-time web data endpoints and latency metrics.
