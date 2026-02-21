export default LLiMoResponse;
/**
 * LLM response with metadata (tokens, cost, timing, finish_reason)
 */
declare class LLiMoResponse extends LLiMoMessage {
    /**
     * Створює відповідь з даних API
     * @param {Object} data - Наприклад { content, usage, model }
     */
    static from(data: any): LLiMoResponse;
    /**
     * Parsing `<thinking>` and `content` from a log
     * @param {string} log
     * @returns {LLiMoResponse}
     */
    static fromLog(log: string): LLiMoResponse;
    /** @type {string} */
    id: string;
    /** @type {string} */
    response_id: string;
    /** @type {string} */
    request_id: string;
    /** @type {string} */
    finish_reason: string;
    /** @type {Usage} */
    usage: Usage;
    /** @type {number} */
    spentMs: number;
    /** @type {Date} */
    startedAt: Date;
    /** @type {string} */
    thought: string;
    /** @type {Model | null} */
    model: Model | null;
    role: any;
    /**
     * @returns {number} Tokens per second
     */
    get speed(): number;
    toLog(): string;
}
import LLiMoMessage from './LLiMoMessage.js';
import Usage from './Usage.js';
import Model from './Model/index.js';
