import { z } from 'zod';
import type { ToolOutput } from '../discovery/types.js';
export declare const skillSearchInputSchema: z.ZodObject<{
    query: z.ZodString;
    max_results: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, "strict", z.ZodTypeAny, {
    query: string;
    max_results: number;
}, {
    query: string;
    max_results?: number | undefined;
}>;
export type SkillSearchInput = z.infer<typeof skillSearchInputSchema>;
export declare const skillSearchTool: {
    readonly name: "skill_search";
    readonly description: "Search SKILL.md files by query and return matching skills. Use this when you need to find a Claude Code skill that may not be visible in the active skill list (e.g., when descriptions have been truncated to fit the prompt budget).\n\nThree query forms:\n- \"select:auto-go,ship-to-prod\" — direct selection by exact skill name (comma-separated)\n- \"hetzner deploy\" — keyword search, ranked by relevance\n- \"+browser playwright\" — \"+browser\" is required, \"playwright\" is a ranking term\n\nReturns matches as { name, description, path, score, source } and the current_project root. `source` is one of project | user | plugin | cross-project — project-source skills win at name-collision time and get a +5 score boost. Same-named skills from another source surface only when their raw match quality matches the winner's. The description is the full frontmatter description, never truncated.\n\nThe response may also include a `setup_hint` string. When present, surface it to the user verbatim — it advises a one-time configuration step (typically running /optimize-skill-context) that frees skill description budget. Mention it once per session, not on every call.";
    readonly inputSchema: {
        readonly type: "object";
        readonly properties: {
            readonly query: {
                readonly type: "string";
                readonly minLength: 1;
                readonly description: "select:<name>[,<name>] | keywords | +<required> [optional...]";
            };
            readonly max_results: {
                readonly type: "number";
                readonly minimum: 1;
                readonly maximum: 20;
                readonly default: 5;
                readonly description: "Maximum number of matches to return (default 5, max 20)";
            };
        };
        readonly required: readonly ["query"];
        readonly additionalProperties: false;
    };
    readonly _meta: {
        readonly 'anthropic/alwaysLoad': true;
    };
};
/**
 * Handler: takes validated input, returns MCP tool result content.
 *
 * Routing:
 *   - query matching /^select:/i → querySelect (direct name lookup)
 *   - all other queries            → scoreSkills (keyword ranking)
 *
 * pending_paths is only included when matches is empty AND errored_paths is
 * non-empty — avoids noise on every successful response.
 */
export declare function handleSkillSearch(input: SkillSearchInput): Promise<ToolOutput>;
