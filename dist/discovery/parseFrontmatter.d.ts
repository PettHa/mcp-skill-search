export interface ParsedFrontmatter {
    /** Frontmatter fields, all optional at parse time. Validation is the caller's job. */
    fields: {
        name?: string;
        description?: string;
        whenToUse?: string;
        triggers?: string;
    };
    /** The markdown body that follows the closing --- */
    body: string;
}
/**
 * Parse a raw SKILL.md string into structured frontmatter fields and a body.
 *
 * Two-pass: strict YAML first, then a recovery pass that auto-quotes plain-
 * scalar string values if strict failed. The recovery pass matches Claude
 * Code's permissive SkillTool behavior — the official skill-creator skill
 * encourages prose-like descriptions that naturally contain colons.
 *
 * @throws Error with message `Malformed frontmatter: <original message>` when
 *   both strict parse and recovery fail.
 *
 * @example
 * parseFrontmatter('---\nname: auto-go\n---\n# Body')
 * // => { fields: { name: 'auto-go' }, body: '# Body' }
 */
export declare function parseFrontmatter(raw: string): ParsedFrontmatter;
