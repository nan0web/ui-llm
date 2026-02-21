export default Usage;
/**
 * Represents token usage statistics
 */
declare class Usage {
    /**
     * @param {*} input
     * @returns {Usage}
     */
    static from(input: any): Usage;
    /**
     * @param {Partial<Usage>} props
     */
    constructor(props?: Partial<Usage>);
    /** @type {Number} */
    prompt_tokens: number;
    /** @type {Number} */
    completion_tokens: number;
    /** @type {Number} */
    thoughts_tokens: number;
    /** @type {Number} */
    cached_tokens: number;
    /** @type {Number} */
    total_tokens: number;
    /** @type {Number} */
    cost: number;
    /**
     * Gets input tokens count
     * @returns {number} Input tokens
     */
    get tokensIn(): number;
    /**
     * Gets output tokens count
     * @returns {number} Output tokens
     */
    get tokensOut(): number;
    /**
     * Gets total tokens count
     * @returns {number} Total tokens
     */
    get total(): number;
    /**
     * Returns formatted usage string
     * @returns {string} Formatted usage info
     */
    toString(): string;
}
