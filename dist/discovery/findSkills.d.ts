import type { Skill } from './types.js';
export interface FindSkillsResult {
    skills: Skill[];
    /** Paths that errored during walk — surfaced when no matches are found */
    errored_paths: string[];
}
/**
 * Find all SKILL.md files under the configured paths. Cached after first call.
 * Pass `{ refresh: true }` to bypass the cache.
 */
export declare function findSkills(opts?: {
    refresh?: boolean;
}): Promise<FindSkillsResult>;
