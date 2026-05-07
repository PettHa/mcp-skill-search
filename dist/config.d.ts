import type { SkillSource } from './discovery/types.js';
/**
 * Resolve the list of root paths to walk for skill discovery.
 *
 * When the `SKILL_PATHS` environment variable is set and non-empty it is used
 * exclusively (split on the platform delimiter so both `:` on Unix and `;` on
 * Windows are handled without hard-coding either character).
 *
 * Each entry in SKILL_PATHS may contain glob characters (`*`, `?`, `[`, `{`).
 * Leading `~` is expanded to the home directory before globbing. Glob patterns
 * that match no directories are silently skipped. Literal (non-glob) entries
 * behave as before — they are resolved to absolute paths without existence
 * checks.
 *
 * Otherwise the three default locations are returned:
 *  - ~/.claude/skills/      — user-global skills
 *  - <cwd>/.claude/skills/  — project-local skills
 *  - ~/.claude/plugins/     — plugin-bundled skills
 *
 * All returned paths are absolute and deduplicated. Existence is NOT verified —
 * the downstream consumer (findSkills) is responsible for skipping missing dirs.
 */
export declare function getSkillPaths(): string[];
export declare function getCurrentProject(): string | null;
/** Test seam — clears the cache so tests can change CWD between runs. */
export declare function _resetCurrentProjectCache(): void;
/**
 * Classify where a skill came from. Path-prefix-based; case-insensitive on
 * Windows is handled by `path.relative` returning '..' for non-children.
 */
export declare function classifySkillSource(skillPath: string, currentProject: string | null): SkillSource;
