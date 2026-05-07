import fs from 'node:fs/promises';
import path from 'node:path';
import { getSkillPaths } from '../config.js';
import { parseFrontmatter } from './parseFrontmatter.js';
/** Hard cap on a single SKILL.md size — prevents memory exhaustion on a crafted file. */
const MAX_SKILL_SIZE_BYTES = 512 * 1024;
let cache = null;
/**
 * Resolve the realpath of a candidate file and assert it stays under one of the configured roots.
 * Why: prevents symlink escape (e.g. `~/.claude/skills/evil → /etc/`) from causing reads
 * outside the user's intended skill directories.
 */
async function isUnderConfiguredRoot(filePath, rootPaths) {
    let realFile;
    let realRoots;
    try {
        realFile = await fs.realpath(filePath);
        realRoots = await Promise.all(rootPaths.map(async (r) => {
            try {
                return await fs.realpath(r);
            }
            catch {
                return r;
            }
        }));
    }
    catch {
        return false;
    }
    return realRoots.some((root) => {
        const rel = path.relative(root, realFile);
        return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
    });
}
/**
 * Find all SKILL.md files under the configured paths. Cached after first call.
 * Pass `{ refresh: true }` to bypass the cache.
 */
export async function findSkills(opts) {
    if (cache !== null && opts?.refresh !== true) {
        return cache;
    }
    cache = null;
    const rootPaths = getSkillPaths();
    const seenNames = new Set();
    const skills = [];
    const errored_paths = [];
    await Promise.all(rootPaths.map(async (rootPath) => {
        let entries;
        try {
            entries = await fs.readdir(rootPath, { withFileTypes: true, recursive: true });
        }
        catch {
            errored_paths.push(rootPath);
            return;
        }
        for (const entry of entries) {
            if (!entry.isFile() && !entry.isSymbolicLink())
                continue;
            if (entry.name !== 'SKILL.md')
                continue;
            // entry.parentPath is available in Node ≥18.17 / ≥20.1 with recursive readdir
            const parentPath = entry.parentPath ?? entry.path;
            const filePath = path.resolve(parentPath, entry.name);
            if (!(await isUnderConfiguredRoot(filePath, rootPaths))) {
                console.warn(`[mcp-skill-search] Skipping ${filePath}: resolves outside configured skill roots (symlink escape)`);
                continue;
            }
            try {
                const stat = await fs.stat(filePath);
                if (stat.size > MAX_SKILL_SIZE_BYTES) {
                    console.warn(`[mcp-skill-search] Skipping ${filePath}: file size ${stat.size} exceeds cap of ${MAX_SKILL_SIZE_BYTES} bytes`);
                    continue;
                }
            }
            catch (err) {
                const reason = err instanceof Error ? err.message : String(err);
                console.warn(`[mcp-skill-search] Skipping ${filePath}: ${reason}`);
                continue;
            }
            let raw;
            try {
                raw = await fs.readFile(filePath, 'utf-8');
            }
            catch (err) {
                const reason = err instanceof Error ? err.message : String(err);
                console.warn(`[mcp-skill-search] Skipping ${filePath}: ${reason}`);
                continue;
            }
            let fields;
            try {
                const parsed = parseFrontmatter(raw);
                fields = parsed.fields;
            }
            catch (err) {
                const reason = err instanceof Error ? err.message : String(err);
                console.warn(`[mcp-skill-search] Skipping ${filePath}: ${reason}`);
                continue;
            }
            if (!fields.name || !fields.description) {
                console.warn(`[mcp-skill-search] Skipping ${filePath}: missing required field(s) — name and description are required`);
                continue;
            }
            const skill = {
                name: fields.name,
                description: fields.description,
                path: filePath,
                ...(fields.whenToUse !== undefined && { whenToUse: fields.whenToUse }),
                ...(fields.triggers !== undefined && { triggers: fields.triggers }),
            };
            skills.push(skill);
        }
    }));
    // Deduplicate by name: walk rootPaths in order so the first-found (lowest
    // index in rootPaths) wins. Because the Promise.all above runs paths in
    // parallel the `skills` array is not guaranteed to be in rootPath order, so
    // we sort by rootPath index before deduping.
    const rootIndex = (skillPath) => {
        for (let i = 0; i < rootPaths.length; i++) {
            if (skillPath.startsWith(rootPaths[i]))
                return i;
        }
        return rootPaths.length; // unknown path goes last
    };
    skills.sort((a, b) => rootIndex(a.path) - rootIndex(b.path));
    const deduped = [];
    for (const skill of skills) {
        if (!seenNames.has(skill.name)) {
            seenNames.add(skill.name);
            deduped.push(skill);
        }
    }
    const result = { skills: deduped, errored_paths };
    cache = result;
    return result;
}
//# sourceMappingURL=findSkills.js.map