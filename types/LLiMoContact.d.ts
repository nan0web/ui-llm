export default LLiMoContact;
/**
 * Contact with metadata for LLM agents
 */
declare class LLiMoContact extends Contact {
    static LLM: string;
    /**
     * Shortcut to create AI agent contact
     * @param {string|Model} model
     * @param {string} name
     * @returns {LLiMoContact}
     */
    static agent(model: string | Model, name: string): LLiMoContact;
    /**
     * @param {any} input
     * @returns {LLiMoContact}
     */
    static from(input: any): LLiMoContact;
    /**
     * @param {Object} input
     * @param {string} [input.type=LLiMoContact.LLM] - One of the static URI prefixes
     * @param {string} [input.value=""] - The raw value without the prefix
     * @param {Model|string} [input.model]
     * @param {string} [input.persona="assistant"]
     */
    constructor(input?: {
        type?: string | undefined;
        value?: string | undefined;
        model?: string | Model | undefined;
        persona?: string | undefined;
    });
    /** @type {Model|null} */
    model: Model | null;
    /**
     * e.g. "assistant", "planner", "coder"
     * @type {string}
     */
    persona: string;
}
import { Contact } from '@nan0web/co';
import Model from './Model/index.js';
