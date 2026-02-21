export default LLiMoSession;
/**
 * LLM chat session
 */
declare class LLiMoSession extends Event {
    static from(input: any): LLiMoSession;
    /**
     * @param {Object} props
     * @param {Array<LLiMoMessage|Object>} [props.messages]
     * @param {Object} [props.options]
     */
    constructor(props?: {
        messages?: any[] | undefined;
        options?: any;
    });
    /** @type {LLiMoMessage[]} */
    messages: LLiMoMessage[];
    /** @type {Object} */
    options: any;
    /**
     * Add a message to the end
     * @param {LLiMoMessage|Object} msg
     */
    add(msg: LLiMoMessage | any): this;
    /**
     * Clear messages
     */
    clear(): this;
    toLLM(): {
        role: string;
        content: any;
    }[];
    get size(): number;
    get count(): number;
    get recent(): LLiMoMessage;
    /**
     * Запускає стрімінг відповіді
     * @param {string|Object} prompt
     * @param {LLiMoDriver} driver
     * @param {Function} onData (delta: string) => void
     * @param {Object} [options]
     * @param {import('ai').ToolSet} [options.tools]
     * @param {number} [options.maxSteps]
     * @returns {Promise<LLiMoResponse>}
     */
    stream(prompt: string | any, driver: LLiMoDriver, onData: Function, options?: {
        tools?: import("ai").ToolSet | undefined;
        maxSteps?: number | undefined;
    }): Promise<LLiMoResponse>;
    /**
     * Повна відповідь
     * @param {string|Object} prompt
     * @param {LLiMoDriver} driver
     */
    complete(prompt: string | any, driver: LLiMoDriver): Promise<LLiMoResponse>;
}
import Event from '@nan0web/event/oop';
import LLiMoMessage from './LLiMoMessage.js';
import LLiMoDriver from './Driver/Driver.js';
import LLiMoResponse from './LLiMoResponse.js';
