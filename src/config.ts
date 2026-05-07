import os from 'node:os'
import path from 'node:path'

/**
 * Resolve the list of root paths to walk for skill discovery.
 *
 * When the `SKILL_PATHS` environment variable is set and non-empty it is used
 * exclusively (split on the platform delimiter so both `:` on Unix and `;` on
 * Windows are handled without hard-coding either character).
 *
 * Otherwise the three default locations are returned:
 *  - ~/.claude/skills/      — user-global skills
 *  - <cwd>/.claude/skills/  — project-local skills
 *  - ~/.claude/plugins/     — plugin-bundled skills
 *
 * All returned paths are absolute and deduplicated. Existence is NOT verified —
 * the downstream consumer (findSkills) is responsible for skipping missing dirs.
 */
export function getSkillPaths(): string[] {
  const raw = process.env.SKILL_PATHS

  if (raw !== undefined && raw.trim() !== '') {
    const resolved = raw
      .split(path.delimiter)
      .filter((p) => p.trim() !== '')
      .map((p) => path.resolve(p))

    return dedupe(resolved)
  }

  const defaults = [
    path.join(os.homedir(), '.claude', 'skills'),
    path.join(process.cwd(), '.claude', 'skills'),
    path.join(os.homedir(), '.claude', 'plugins'),
  ].map((p) => path.resolve(p))

  return dedupe(defaults)
}

function dedupe(paths: string[]): string[] {
  return [...new Set(paths)]
}
