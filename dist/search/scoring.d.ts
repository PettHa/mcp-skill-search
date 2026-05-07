import type { Skill, SearchResult } from '../discovery/types.js';
/** Score boost applied to skills sourced from the current project. */
export declare const PROJECT_SOURCE_BOOST = 5;
/**
 * Keyword-based search over skill names and descriptions.
 *
 * Direct port of searchToolsWithKeywords (ToolSearchTool source lines 186–302)
 * adapted for skills (kebab-case names, no MCP/CamelCase distinction).
 *
 * Scoring weights per field:
 *   +10  exact part match (term is element of parsed.parts)
 *   +5   substring part match (term is substring of any parsed.parts element)
 *   +3   full-name fallback (parsed.full contains term AND score is still 0 at that point)
 *   +4   whenToUse word-boundary match
 *   +2   description word-boundary match
 *   +2   triggers word-boundary match
 *
 * Required-term prefix: terms prefixed with '+' must match; skills failing any
 * required term are excluded before scoring.
 *
 * @param skills     Deduplicated Skill list from findSkills
 * @param query      Raw user query string
 * @param maxResults Maximum number of results to return
 * @returns          SearchResult[] sorted by score descending, then name ascending
 */
export declare function scoreSkills(skills: Skill[], query: string, maxResults: number): SearchResult[];
