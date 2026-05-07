import matter from 'gray-matter'

export interface ParsedFrontmatter {
  /** Frontmatter fields, all optional at parse time. Validation is the caller's job. */
  fields: {
    name?: string
    description?: string
    whenToUse?: string
    triggers?: string
  }
  /** The markdown body that follows the closing --- */
  body: string
}

/**
 * Parse a raw SKILL.md string into structured frontmatter fields and a body.
 *
 * Delegates YAML parsing to gray-matter. Applies explicit type coercion to
 * every field — gray-matter returns `data` as `Record<string, unknown>`.
 *
 * @throws Error with message `Malformed frontmatter: <original message>` when
 *   gray-matter throws during YAML parsing.
 *
 * @example
 * parseFrontmatter('---\nname: auto-go\n---\n# Body')
 * // => { fields: { name: 'auto-go' }, body: '# Body' }
 */
export function parseFrontmatter(raw: string): ParsedFrontmatter {
  let data: Record<string, unknown>
  let content: string

  try {
    const parsed = matter(raw)
    data = parsed.data as Record<string, unknown>
    content = parsed.content
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    throw new Error(`Malformed frontmatter: ${message}`)
  }

  const name = typeof data.name === 'string' ? data.name : undefined
  const description = typeof data.description === 'string' ? data.description : undefined
  const whenToUse = typeof data.whenToUse === 'string' ? data.whenToUse : undefined

  let triggers: string | undefined
  if (Array.isArray(data.triggers)) {
    triggers = data.triggers.filter((t): t is string => typeof t === 'string').join(' ')
  } else if (typeof data.triggers === 'string') {
    triggers = data.triggers
  }

  const fields: ParsedFrontmatter['fields'] = {}
  if (name !== undefined) fields.name = name
  if (description !== undefined) fields.description = description
  if (whenToUse !== undefined) fields.whenToUse = whenToUse
  if (triggers !== undefined) fields.triggers = triggers

  return { fields, body: content }
}
