import { readFile } from 'node:fs/promises';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema, McpError } from '@modelcontextprotocol/sdk/types.js';
import { shrinkRecording } from '../core/index.js';

const definition = JSON.parse(await readFile(new URL('../api/shrink_undo_strand.json', import.meta.url), 'utf8'));
const server = new Server({ name: 'reprune', version: '0.1.0' }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: [definition] }));

server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
  if (params.name !== definition.name) {
    throw new McpError(ErrorCode.InvalidParams, `Unknown tool: ${params.name}`);
  }

  let result;
  try {
    result = shrinkRecording(params.arguments);
  } catch (error) {
    if (error instanceof TypeError) throw new McpError(ErrorCode.InvalidParams, error.message);
    throw error;
  }

  return {
    structuredContent: result,
    content: [{ type: 'text', text: JSON.stringify(result) }],
  };
});

await server.connect(new StdioServerTransport());
