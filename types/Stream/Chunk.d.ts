export default ChatChunk;
declare class ChatChunk {
    /**
     * Create ChatChunk from plain object or return if already instance.
     * @param {object|ChatChunk} props
     * @returns {ChatChunk}
     */
    static from(props?: object | ChatChunk): ChatChunk;
    /**
     * @param {Partial<ChatChunk>} props
     */
    constructor(props?: Partial<ChatChunk>);
    /** @type {string} */
    id: string;
    /** @type {string} */
    object: string;
    /** @type {number} */
    created: number;
    /** @type {string} */
    model: string;
    /** @type {string} */
    service_tier: string;
    /** @type {string} */
    system_fingerprint: string;
    /** @type {ChatChoice[]} */
    choices: ChatChoice[];
    /** @type {number} */
    count: number;
}
import ChatChoice from './Choice.js';
