---
name: optimize-skill-context
description: Free up Claude Code's skill-description budget by setting SLASH_COMMAND_TOOL_CHAR_BUDGET=1. Skills become names-only in system prompt; descriptions are fetched on-demand via skill_search. Slash-commands keep working.
whenToUse: Run once after `/plugin install mcp-skill-search`. Best when you have many skills (50+) or long descriptions and want to reclaim that ~1% of context window.
---

# optimize-skill-context

This skill sets the `SLASH_COMMAND_TOOL_CHAR_BUDGET` environment variable to `1`, which forces Claude Code's `SkillTool` into `'names_only'` mode. After a Claude Code restart, skill descriptions stop loading into the system prompt — you save ~1% of the context window. The `skill_search` MCP tool from this plugin remains available to fetch any skill's full description on demand.

## What stays working

- `/<skill-name>` slash-commands — unaffected, descriptions are not required for invocation
- The `skill_search` tool — finds skills by keyword, exact name, or required-term filter
- Bundled (built-in) Claude Code skills — they always keep their descriptions

## What changes

- Skills appear in system prompt as `- skill-name` instead of `- skill-name: description`
- Claude must use `skill_search` (or rely on memory) to recall what a skill does

## Run this skill

Detect the user's platform and apply the appropriate change. **Always show the user what you're about to do and ask for confirmation before running shell commands** — this modifies persistent shell state.

### Step 1 — show the impact

Use the `skill_search` tool with `query="select:nonexistent"` and `max_results=1` to retrieve `total_skills`. Estimate the budget impact:

```
You have N skills. Setting SLASH_COMMAND_TOOL_CHAR_BUDGET=1 will free roughly N × 150 chars from your system prompt on every turn.
Slash-commands continue to work; skill_search serves descriptions on demand.
```

### Step 2 — apply per platform

**Windows (PowerShell):**

```powershell
setx SLASH_COMMAND_TOOL_CHAR_BUDGET 1
```

(`setx` writes to the user's persistent environment via `HKCU\Environment`. New processes pick it up; the *current* shell does not — Claude Code must be restarted.)

**macOS (zsh, default since Catalina):**

Append to `~/.zshrc`:

```bash
echo 'export SLASH_COMMAND_TOOL_CHAR_BUDGET=1' >> ~/.zshrc
```

**Linux (bash):**

Append to `~/.bashrc`:

```bash
echo 'export SLASH_COMMAND_TOOL_CHAR_BUDGET=1' >> ~/.bashrc
```

For other shells (fish, nu, ksh, etc.), advise the user to add the equivalent export to their shell's rc file manually.

### Step 3 — confirm + restart instruction

After the command succeeds:

1. Confirm: read `process.env.SLASH_COMMAND_TOOL_CHAR_BUDGET` (Windows: `[Environment]::GetEnvironmentVariable("SLASH_COMMAND_TOOL_CHAR_BUDGET", "User")`; Unix: re-source the rc file or open a new shell).
2. Tell the user: **"Restart Claude Code (or your IDE) to pick up the change. After restart, run `/mcp` to confirm `skill-search` is still loaded."**

### Step 4 — reverse instructions (always show)

Mention how to undo:

- Windows: `setx SLASH_COMMAND_TOOL_CHAR_BUDGET ""` (clears the persistent var) or run `/restore-skill-descriptions` from this plugin.
- Unix: remove the `export SLASH_COMMAND_TOOL_CHAR_BUDGET=1` line from the rc file, or run `/restore-skill-descriptions`.

## Notes

- `SLASH_COMMAND_TOOL_CHAR_BUDGET` is an undocumented Claude Code env var (as of v2.1.x). Behavior may change in future versions.
- This skill does not affect MCP tool budgets, only the SkillTool's description listing.
- Already-running Claude Code processes are unaffected until restart.
