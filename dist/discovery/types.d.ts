/**
 * A discovered SKILL.md file with parsed frontmatter fields.
 */
export interface Skill {
    /** Slug from frontmatter (e.g. "auto-go", "ship-to-prod") */
    name: string;
    /** Free-text description from frontmatter — surfaced verbatim in match output */
    description: string;
    /** Optional whenToUse field — boosts search ranking when matched */
    whenToUse?: string;
    /** Optional triggers field, coerced to a single space-joined string */
    triggers?: string;
    /** Absolute path to the SKILL.md file on disk */
    path: string;
}
/**
 * One row of search output, surfaced to the MCP host.
 */
export interface SearchResult {
    name: string;
    description: string;
    path: string;
    score: number;
}
/**
 * Top-level shape returned from the skill_search tool.
 */
export interface ToolOutput {
    matches: SearchResult[];
    query: string;
    total_skills: number;
    /** Paths that errored during walk — surfaced when matches.length === 0 */
    pending_paths?: string[];
}
