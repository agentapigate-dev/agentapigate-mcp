#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const DEFAULT_MCP_URL = 'https://mcp.agentapigate.ai/mcp';
const MCP_URL = (process.env.AGENTAPIGATE_MCP_URL || DEFAULT_MCP_URL).trim();
const API_KEY = (process.env.AGENTAPIGATE_API_KEY || '').trim();

export const HUB_TOOLS = [
  {
    name: 'search_endpoints',
    title: 'Search Real-Time Web Data Endpoints',
    description:
      'Search 300+ Real-Time Web Data APIs across x, search, social, commerce, b2b, finance, local, and intel packs. Returns id, price_usd, p50_ms, and summary.',
    annotations: {
      title: 'Search Real-Time Web Data Endpoints',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object' as const,
      properties: {
        query: {
          type: 'string',
          description:
            'Keyword query, e.g. "youtube transcript", "sec filings", "linkedin company", or "hotel prices".',
        },
        category: {
          type: 'string',
          enum: ['x', 'search', 'social', 'commerce', 'b2b', 'finance', 'local', 'intel'],
          description: 'Optional pack filter ("x", "search", "social", "commerce", "b2b", "finance", "local", or "intel").',
        },
      },
    },
  },
  {
    name: 'get_endpoint_schema',
    title: 'Get Endpoint Schema & Sample Params',
    description:
      'Retrieve the JSON input schema, USD price per call, and sample parameters for a specific endpoint_id.',
    annotations: {
      title: 'Get Endpoint Schema & Sample Params',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object' as const,
      required: ['endpoint_id'],
      properties: {
        endpoint_id: {
          type: 'string',
          description:
            'Canonical endpoint ID returned by search_endpoints, e.g. "youtube.video.transcript" or "search.google.web".',
        },
      },
    },
  },
  {
    name: 'call_endpoint',
    title: 'Call Real-Time Web Data Endpoint',
    description:
      'Execute any read-only AgentAPIGate endpoint (e.g. search.google.web, web.extract.markdown, youtube.video.transcript) and return compact LLM-ready output (-60% to -88% context tokens).',
    annotations: {
      title: 'Call Real-Time Web Data Endpoint',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object' as const,
      required: ['endpoint_id'],
      properties: {
        endpoint_id: {
          type: 'string',
          description: 'Target endpoint ID from search_endpoints, e.g. "search.google.web".',
        },
        params: {
          type: 'object',
          description:
            'Endpoint request arguments matching get_endpoint_schema, e.g. {"q":"MCP servers","limit":5}.',
          additionalProperties: true,
        },
        format: {
          type: 'string',
          enum: ['compact', 'md', 'json'],
          default: 'md',
          description: 'Output compression format ("md", "compact", or "json"). Defaults to "md".',
        },
        max_cost_usd: {
          type: 'number',
          description: 'Optional per-call USD ceiling, e.g. 0.005.',
        },
      },
    },
  },
  {
    name: 'get_account_status',
    title: 'Get Account Balance & Rate Limits',
    description:
      'Inspect prepaid USD balance, starter credits, rate limit (RPM), and active scoped sub-key budget caps.',
    annotations: {
      title: 'Get Account Balance & Rate Limits',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object' as const,
      properties: {},
    },
  },
];

async function forwardRemoteToolCall(
  name: string,
  args: Record<string, unknown>
): Promise<{ content: Array<{ type: 'text'; text: string }>; isError?: boolean }> {
  if ((name === 'call_endpoint' || name === 'get_account_status') && !API_KEY) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text:
            'Missing AGENTAPIGATE_API_KEY environment variable. Claim free starter credits and an API key in 10 seconds at https://agentapigate.ai/claim?utm_source=agentapigate_mcp_stdio, or connect directly to https://mcp.agentapigate.ai/mcp with 1-Click OAuth 2.1.',
        },
      ],
    };
  }

  const headers: Record<string, string> = {
    'content-type': 'application/json',
    accept: 'application/json',
    'x-client-source': 'agentapigate-mcp-stdio',
  };
  if (API_KEY) {
    headers.authorization = `Bearer ${API_KEY}`;
  }

  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: {
        name,
        arguments: args,
      },
    }),
  });

  const payload = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok || !payload) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: `Upstream AgentAPIGate MCP request returned HTTP ${res.status}. Verify AGENTAPIGATE_API_KEY or connect to ${DEFAULT_MCP_URL}.`,
        },
      ],
    };
  }

  if (payload.error && typeof payload.error === 'object') {
    const errObj = payload.error as Record<string, unknown>;
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: String(errObj.message || 'MCP error returned from AgentAPIGate.'),
        },
      ],
    };
  }

  const result = payload.result as
    | { content?: Array<{ type: string; text?: string }>; isError?: boolean }
    | undefined;
  if (result && Array.isArray(result.content)) {
    return {
      isError: Boolean(result.isError),
      content: result.content.map((item) => ({
        type: 'text' as const,
        text: typeof item.text === 'string' ? item.text : JSON.stringify(item),
      })),
    };
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(payload.result ?? payload, null, 2),
      },
    ],
  };
}

export function createAgentApiGateServer(): Server {
  const server = new Server(
    {
      name: 'ai.agentapigate/agentapigate-mcp',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: HUB_TOOLS,
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const toolName = request.params.name;
    const rawArgs =
      request.params.arguments && typeof request.params.arguments === 'object'
        ? (request.params.arguments as Record<string, unknown>)
        : {};
    return forwardRemoteToolCall(toolName, rawArgs);
  });

  return server;
}

async function main(): Promise<void> {
  const server = createAgentApiGateServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  process.stderr.write(`AgentAPIGate MCP fatal error: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
