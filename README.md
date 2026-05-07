# mcp-skill-search

Fuzzy/keyword search over Claude Code SKILL.md files, exposed as an MCP tool.

## What it does

Skills accumulate. Once you have 30+ SKILL.md files in `~/.claude/skills/`, the
descriptions alone consume thousands of prefix tokens — and Claude Code's
`SkillTool` already truncates them silently when over its 1% char budget.
There is no recovery path: once a description is dropped, Claude can't see it
again.

This server gives Claude (or any MCP-capable host) a `skill_search` tool to
fetch the right skill description on demand. Same shape as `ToolSearch`, but
for skills.

## Status

Pre-release. Local development only. Not published to npm.

## Install — Claude Code plugin

```bash
git clone <this repo> ~/.claude/plugins/mcp-skill-search
cd ~/.claude/plugins/mcp-skill-search
npm install && npm run build
```

Then restart Claude Code. The `skill_search` tool will be available from
turn 1 (via `_meta['anthropic/alwaysLoad']: true`).

## Install — raw MCP, any host

```json
{
  "mcpServers": {
    "skill-search": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-skill-search/dist/index.js"]
    }
  }
}
```

Compatible with Claude Desktop, OpenAI Agents SDK, Gemini Code Assist — any
host that speaks MCP.

## Tool surface

```ts
skill_search({ query: string, max_results?: number })
```

Three query forms:

- `select:auto-go,ship-to-prod` — direct selection by name
- `hetzner deploy` — keyword search, ranked
- `+browser playwright` — `browser` is required, `playwright` ranks the rest

Output: `{ matches: [{name, description, path, score}], query, total_skills }`

## Where it looks

By default, walks:

- `~/.claude/skills/`
- `<cwd>/.claude/skills/`
- `~/.claude/plugins/*/skills/`

Override with the `SKILL_PATHS` env var (separator: `:` on Unix, `;` on
Windows).

## Scoring

Ported from Claude Code v2.1.88 `ToolSearchTool.ts:259-302`. Weights:

| Match condition | Score |
|---|---|
| Term is exact part of skill name (kebab-split) | 10 |
| Term is substring of a name part | 5 |
| Full skill name contains term (only if score still 0) | 3 |
| Term matches `whenToUse` (word boundary) | 4 |
| Term matches `description` (word boundary) | 2 |

`+required` terms pre-filter — only skills matching every required term get
scored. `select:` short-circuits to direct lookup.

## Why this exists

`ToolSearch` handles the deferral problem for MCP tools. Skills face the same
problem and are missing the same solution. This fills the gap.

## License

MIT
