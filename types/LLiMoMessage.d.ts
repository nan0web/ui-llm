export default LLiMoMessage;
/**
 * LLM-aware message, built on @nan0web/co Message
 */
declare class LLiMoMessage extends Message {
    static ROLES: {
        assistant: string;
        user: string;
        os: string;
        system: string;
    };
    /**
     * @param {*} input
     * @returns {LLiMoMessage}
     */
    static from(input: any): LLiMoMessage;
    /**
     * @param {Object} input
     */
    constructor(input?: any);
    /** @type {string} */
    role: string;
    /** @type {LLiMoContact|null} */
    author: LLiMoContact | null;
    /** @type {any} */
    model: any;
    /** @type {number | undefined} */
    count: number | undefined;
    /**
     * Convert to OpenAI-style message
     */
    toLLM(): {
        role: string;
        content: any;
    };
}
import { Message } from '@nan0web/co';
import LLiMoContact from './LLiMoContact.js';
