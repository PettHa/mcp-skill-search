import type { Skill, SearchResult } from '../discovery/types.js';
export interface SelectResult {
    /** Skills matched by name (deduplicated, in input order) */
    found: SearchResult[];
    /** Names that were requested but not in the skill list */
    missing: string[];
}
/**
 * Parse a `select:A,B,C` query and return the matched skills.
 * @param query - the full query string, must start with `select:` (case-insensitive)
 * @param skills - all known skills
 */
export declare function querySelect(query: string, skills: Skill[]): SelectResult;
