/**
 * Generic CLI Chat handler for nan•web applications.
 * Connects a declarative API to an AI-powered dialogue.
 */
export class CliChat {
    /**
     * @param {Object} adapter - CLI InputAdapter
     * @param {Object} props
     * @param {import('@nan0web/ai').AI} [props.ai]
     * @param {Object} props.api - Declarative API with schema and execute
     * @param {any} props.context - Data context for execution (e.g. allBranches)
     * @param {string} props.systemPrompt - Role and instructions
     * @param {string} [props.welcomeMessage]
     * @param {Function} [props.onToolCall] - Hook to notify UI about tool calls
     * @param {Function} [props.formatter] - Function to format tool results for UI
     */
    constructor(adapter: any, props: {
        ai?: any;
        api: any;
        context: any;
        systemPrompt: string;
        welcomeMessage?: string | undefined;
        onToolCall?: Function | undefined;
        formatter?: Function | undefined;
    });
    adapter: any;
    ai: any;
    api: any;
    context: any;
    systemPrompt: string;
    welcomeMessage: string;
    onToolCall: Function | undefined;
    formatter: Function | undefined;
    messages: any[];
    /**
     * Convert declarative API schema to AI tools
     */
    _getTools(): {};
    run(): Promise<void>;
}
