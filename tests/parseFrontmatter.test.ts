import { describe, it, expect } from 'vitest'
import { parseFrontmatter } from '../src/discovery/parseFrontmatter.js'

describe('parseFrontmatter', () => {
  it('parses full frontmatter with array triggers', () => {
    const raw = `---
name: auto-go
description: Autonomous orchestrator for cloud routines.
whenToUse: When user says "/auto-go".
triggers:
  - /auto-go
  - auto-go
---

# Body
Hello.`

    const { fields, body } = parseFrontmatter(raw)

    expect(fields.name).toBe('auto-go')
    expect(fields.description).toBe('Autonomous orchestrator for cloud routines.')
    expect(fields.whenToUse).toBe('When user says "/auto-go".')
    expect(fields.triggers).toBe('/auto-go auto-go')
    expect(body).toContain('# Body')
    expect(body).toContain('Hello.')
  })

  it('passes string triggers through unchanged', () => {
    const raw = `---
name: x
description: y
triggers: alpha beta
---`

    const { fields } = parseFrontmatter(raw)

    expect(fields.triggers).toBe('alpha beta')
  })

  it('omits absent optional fields entirely', () => {
    const raw = `---
name: x
description: y
---

body`

    const { fields } = parseFrontmatter(raw)

    expect(fields.name).toBe('x')
    expect(fields.description).toBe('y')
    // Keys must be absent from the object, not present as undefined-valued properties
    expect('whenToUse' in fields).toBe(false)
    expect('triggers' in fields).toBe(false)
  })

  it('returns empty fields when there is no frontmatter', () => {
    const raw = `# Just markdown\nno frontmatter here`

    const { fields, body } = parseFrontmatter(raw)

    expect(fields).toEqual({})
    expect(body).toBe(raw)
  })

  it('throws on malformed YAML', () => {
    const raw = `---
name: x
description: "unbalanced quote
---`

    expect(() => parseFrontmatter(raw)).toThrow(/^Malformed frontmatter:/)
  })

  it('drops non-string entries from triggers arrays', () => {
    const raw = `---
name: x
description: y
triggers:
  - alpha
  - 42
  - beta
---`

    const { fields } = parseFrontmatter(raw)

    // The numeric value 42 must be dropped; only string entries are kept
    expect(fields.triggers).toBe('alpha beta')
  })

  it('returns empty string for empty triggers array', () => {
    const raw = `---
name: x
description: y
triggers: []
---`

    const { fields } = parseFrontmatter(raw)

    // An empty array filtered and joined produces "" — the key is present as an empty string
    // (not undefined) because triggers was explicitly set in the frontmatter
    expect(fields.triggers).toBe('')
  })
})
