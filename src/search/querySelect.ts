import type { Skill, SearchResult } from '../discovery/types.js'

export interface SelectResult {
  /** Skills matched by name (deduplicated, in input order) */
  found: SearchResult[]
  /** Names that were requested but not in the skill list */
  missing: string[]
}

/**
 * Parse a `select:A,B,C` query and return the matched skills.
 * @param query - the full query string, must start with `select:` (case-insensitive)
 * @param skills - all known skills
 */
export function querySelect(query: string, skills: Skill[]): SelectResult {
  // Step 1: extract the comma list
  const match = query.match(/^select:(.+)$/i)
  if (!match) {
    // Defensive: caller should have already routed only matching queries here
    return { found: [], missing: [] }
  }

  const requested = match[1]!
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)

  // Step 2: lookup by name (case-insensitive)
  const found: SearchResult[] = []
  const missing: string[] = []
  const foundNames = new Set<string>()

  for (const requestedName of requested) {
    const skill = skills.find(
      s => s.name.toLowerCase() === requestedName.toLowerCase(),
    )
    if (skill) {
      if (!foundNames.has(skill.name)) {
        foundNames.add(skill.name)
        found.push({
          name: skill.name,
          description: skill.description,
          path: skill.path,
          score: 0, // not scored — direct selection
        })
      }
    } else {
      missing.push(requestedName)
    }
  }

  // Step 3: return
  return { found, missing }
}
