#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { skillSearchTool, skillSearchInputSchema, handleSkillSearch, } from './tools/skillSearch.js';
// ---------------------------------------------------------------------------
// Server construction
// ---------------------------------------------------------------------------
const server = new Server({
    name: 'mcp-skill-search',
    version: '0.5.0',
}, {
    capabilities: {
        tools: {},
    },
});
// ---------------------------------------------------------------------------
// tools/list — return the single registered tool
// ---------------------------------------------------------------------------
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
        {
            name: skillSearchTool.name,
            description: skillSearchTool.description,
            inputSchema: skillSearchTool.inputSchema,
            _meta: skillSearchTool._meta,
        },
    ],
}));
// ---------------------------------------------------------------------------
// tools/call — validate input, delegate to handler, return text content block
// ---------------------------------------------------------------------------
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name !== skillSearchTool.name) {
        throw new Error(`Unknown tool: ${request.params.name}`);
    }
    const parsed = skillSearchInputSchema.safeParse(request.params.arguments ?? {});
    if (!parsed.success) {
        throw new Error(`Invalid input for ${skillSearchTool.name}: ${parsed.error.message}`);
    }
    const result = await handleSkillSearch(parsed.data);
    return {
        content: [
            {
                type: 'text',
                text: JSON.stringify(result, null, 2),
            },
        ],
        isError: false,
    };
});
// ---------------------------------------------------------------------------
// Graceful shutdown
// ---------------------------------------------------------------------------
const shutdown = async (signal) => {
    console.error(`[mcp-skill-search] received ${signal}, shutting down`);
    await server.close();
    process.exit(0);
};
process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('[mcp-skill-search] ready (stdio)');
    if (!Number(process.env.SLASH_COMMAND_TOOL_CHAR_BUDGET)) {
        console.error('[mcp-skill-search] tip: run /optimize-skill-context to free skill-description budget (sets SLASH_COMMAND_TOOL_CHAR_BUDGET=1)');
    }
}
main().catch((err) => {
    console.error('[mcp-skill-search] fatal:', err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map