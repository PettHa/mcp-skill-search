import { parseSkillName } from './parseSkillName.js';
function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
/**
 * Pre-compile word-boundary regexes for all search terms.
 * Called once per search instead of skills×terms×fields times.
 *
 * Direct port of compileTermPatterns from ToolSearchTool source lines 167–175.
 */
function compileTermPatterns(terms) {
    const patterns = new Map();
    for (const term of terms) {
        if (!patterns.has(term)) {
            patterns.set(term, new RegExp(`\\b${escapeRegExp(term)}\\b`));
        }
    }
    return patterns;
}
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
export function scoreSkills(skills, query, maxResults) {
    // Step 1: query normalization
    const queryLower = query.toLowerCase().trim();
    // Step 2: bare-name fast path (source lines 199–204)
    // If any skill matches the query exactly by name, return it immediately.
    const exactMatch = skills.find(s => s.name.toLowerCase() === queryLower);
    if (exactMatch) {
        return [
            {
                name: exactMatch.name,
                description: exactMatch.description,
                path: exactMatch.path,
                score: 0,
            },
        ];
    }
    // Step 3: tokenize
    const queryTerms = queryLower.split(/\s+/).filter(t => t.length > 0);
    // Empty query after trim → all-zero scores → filter drops everything
    if (queryTerms.length === 0) {
        return [];
    }
    // Step 4: required vs optional partition (source lines 218–229)
    const requiredTerms = [];
    const optionalTerms = [];
    for (const term of queryTerms) {
        if (term.startsWith('+') && term.length > 1) {
            requiredTerms.push(term.slice(1));
        }
        else {
            optionalTerms.push(term);
        }
    }
    const allScoringTerms = requiredTerms.length > 0 ? [...requiredTerms, ...optionalTerms] : queryTerms;
    // Step 5: compile term regexes once (source lines 167–175)
    const termPatterns = compileTermPatterns(allScoringTerms);
    // Step 6: required-term pre-filter (source lines 236–257)
    // Skills that fail any required term are excluded entirely.
    let candidateSkills = skills;
    if (requiredTerms.length > 0) {
        candidateSkills = skills.filter(skill => {
            const parsed = parseSkillName(skill.name);
            const descNormalized = (skill.description || '').toLowerCase();
            const whenToUseNormalized = (skill.whenToUse || '').toLowerCase();
            const triggersNormalized = (skill.triggers || '').toLowerCase();
            return requiredTerms.every(term => {
                const pattern = termPatterns.get(term);
                return (parsed.parts.includes(term) ||
                    parsed.parts.some(part => part.includes(term)) ||
                    pattern.test(descNormalized) ||
                    pattern.test(whenToUseNormalized) ||
                    pattern.test(triggersNormalized));
            });
        });
    }
    // Step 7: score (source lines 259–302)
    // Full-name fallback (source line 278) is inside the per-term loop and fires
    // only when score is still 0 at that iteration — faithful to the source.
    const scored = candidateSkills.map(skill => {
        const parsed = parseSkillName(skill.name);
        const descNormalized = (skill.description || '').toLowerCase();
        const whenToUseNormalized = (skill.whenToUse || '').toLowerCase();
        const triggersNormalized = (skill.triggers || '').toLowerCase();
        let score = 0;
        for (const term of allScoringTerms) {
            const pattern = termPatterns.get(term);
            // Exact part match (highest weight for name tokens)
            if (parsed.parts.includes(term)) {
                score += 10;
            }
            else if (parsed.parts.some(part => part.includes(term))) {
                // Substring of a name part
                score += 5;
            }
            // Full-name fallback — only when no match has landed yet (source line 278)
            if (parsed.full.includes(term) && score === 0) {
                score += 3;
            }
            // whenToUse match — curated capability phrase, higher signal than description
            if (whenToUseNormalized && pattern.test(whenToUseNormalized)) {
                score += 4;
            }
            // Description word-boundary match
            if (pattern.test(descNormalized)) {
                score += 2;
            }
            // Triggers word-boundary match (skills have this; tools don't)
            if (triggersNormalized && pattern.test(triggersNormalized)) {
                score += 2;
            }
        }
        return {
            name: skill.name,
            description: skill.description,
            path: skill.path,
            score,
        };
    });
    // Step 8: filter zero-score, sort descending by score then ascending by name, cap
    return scored
        .filter(r => r.score > 0)
        .sort((a, b) => {
        if (b.score !== a.score)
            return b.score - a.score;
        return a.name.localeCompare(b.name); // alphabetical tie-break (deterministic)
    })
        .slice(0, maxResults);
}
//# sourceMappingURL=scoring.js.map