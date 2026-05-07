import os from 'node:os';
import path from 'node:path';
import fastGlob from 'fast-glob';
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
export function getSkillPaths() {
    const raw = process.env.SKILL_PATHS;
    if (raw !== undefined && raw.trim() !== '') {
        const resolved = [];
        for (const entry of raw.split(path.delimiter).filter((p) => p.trim() !== '')) {
            // Expand leading tilde before any further processing
            const expanded = entry.startsWith('~')
                ? os.homedir() + entry.slice(1)
                : entry;
            if (/[*?[{]/.test(expanded)) {
                // Convert backslashes to forward slashes — fast-glob requires it on Windows
                const pattern = expanded.replace(/\\/g, '/');
                const matches = fastGlob.sync(pattern, { onlyDirectories: true, absolute: true });
                for (const m of matches) {
                    resolved.push(path.resolve(m));
                }
            }
            else {
                resolved.push(path.resolve(expanded));
            }
        }
        return dedupe(resolved);
    }
    const defaults = [
        path.join(os.homedir(), '.claude', 'skills'),
        path.join(process.cwd(), '.claude', 'skills'),
        path.join(os.homedir(), '.claude', 'plugins'),
    ].map((p) => path.resolve(p));
    return dedupe(defaults);
}
function dedupe(paths) {
    return [...new Set(paths)];
}
//# sourceMappingURL=config.js.map