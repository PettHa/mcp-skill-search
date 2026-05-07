# Marketplace Submission Draft

Use this when filling out [https://clau.de/plugin-directory-submission](https://clau.de/plugin-directory-submission). Each section is sized to fit the expected form fields.

---

## Plugin Name

```
mcp-skill-search
```

## Repository URL

```
https://github.com/PettHa/mcp-skill-search
```

## Author

```
PettHa
```

## Category

```
development
```

(Alternative: `tools` or `productivity`. Anthropic categorizes by primary use case — this plugin is a developer tool for Claude Code itself.)

## Short description (one line, ~120 chars)

```
ToolSearch for skills — search SKILL.md files when descriptions are truncated by Claude Code's prompt budget.
```

## Long description (~3 paragraphs)

```
mcp-skill-search adds a `skill_search` MCP tool that lets the model find Claude Code skills by keyword, exact name, or required-term filter. It mirrors Claude Code's internal `ToolSearch` algorithm (1:1 port from the v2.1.x source) but for skills instead of MCP tools — the same scoring weights, same query forms, same ranking semantics. Returns the full skill description on demand, never truncated.

The plugin pairs with two bundled slash-commands. `/optimize-skill-context` sets `SLASH_COMMAND_TOOL_CHAR_BUDGET=1` (an undocumented Claude Code env var that forces `'names_only'` mode), freeing roughly 1% of context window otherwise spent on skill descriptions in every turn. `/restore-skill-descriptions` reverses it. After running optimize, slash-commands keep working and the model fetches descriptions on demand via `skill_search` when relevant.

Repo-aware: skills under the current git-root's `.claude/skills/` are tagged `source: project` and get a +5 score boost over same-named skills from other repos. Cross-project sibling matches surface alongside when raw match quality is comparable, so users see "this skill exists in repo X too". 95 tests, MIT, single Node.js dep (`fast-glob`).
```

## Tags / Keywords

```
mcp, skills, search, tool-search, claude-code, productivity, plugin
```

## License

```
MIT
```

## Homepage

```
https://github.com/PettHa/mcp-skill-search
```

## What it does (bullet form for any feature-list field)

- Searches all `SKILL.md` files under configured paths via 1:1 port of Claude Code's ToolSearch scoring
- Three query forms: keyword, `select:name1,name2`, `+required-term keyword`
- Repo-aware source tagging (`project | user | plugin | cross-project`) with +5 boost for current-project skills
- Glob-expanded `SKILL_PATHS` so cross-project search via `~/Documents/GitHub/*/.claude/skills` works out of the box
- Bundles `/optimize-skill-context` + `/restore-skill-descriptions` slash-commands to manage Claude Code's skill-description budget end-to-end
- Returns full descriptions on demand — never truncated, regardless of system-prompt budget
- Cross-host: works with Claude Desktop, OpenAI Agents SDK, Gemini Code Assist via standard MCP config

## Why it should be in the marketplace

- Solves a real, observed pain point: Claude Code's `SkillTool` already silently truncates skill descriptions when over its 1% char budget (see `MAX_LISTING_DESC_CHARS = 250` and `'names_only'` fallback in v2.1.x source). With 100+ skills, descriptions become unreliable. There's no recovery path without `skill_search`.
- Complements (doesn't compete with) Anthropic's existing `skill-creator` plugin — that one creates skills, this one finds them after they've grown numerous.
- Follows Claude Code's own internal patterns (alwaysLoad MCP, plugin manifest, bundled SKILL.md files) so behavior is predictable.

## Quality signals

- 95 unit + integration tests passing (`npm test`)
- MIT licensed
- Single runtime dependency (`fast-glob`) plus `@modelcontextprotocol/sdk`, `gray-matter`, `zod`
- Path-traversal hardened (`fs.realpath` symlink-escape check, 512 KB file size cap)
- TypeScript strict mode, full type coverage
- Compiled `dist/` shipped in repo (no build step needed by end users)
- Published with semver from v1.0.0
- Clear README with three install paths (CLI, VSCode-script, manual)
