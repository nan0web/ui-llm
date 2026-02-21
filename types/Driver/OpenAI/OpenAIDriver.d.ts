export default OpenAIDriver;
/**
 * Driver for OpenAI API using official SDK
 */
declare class OpenAIDriver extends LLiMoDriver {
    constructor(input: any);
    /** @type {OpenAI} */
    api: OpenAI;
    getModel(modelId: any): import("../../index.js").Model;
    requireDb(): Promise<import("@nan0web/db").default>;
    getUsage(start: any, end: any): Promise<AsyncGenerator<string, void, unknown>>;
    getPricingTable(): Promise<{
        usage: any;
        subscription: any;
    }>;
}
import LLiMoDriver from '../Driver.js';
import OpenAI from 'openai';
