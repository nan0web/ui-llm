export default HuggingFaceDriver;
/**
 * @todo fix: The inferred type of 'HuggingFaceDriver' cannot be named without a reference to '.pnpm/@huggingface+tasks@0.19.36/node_modules/@huggingface/tasks'. This is likely not portable. A type annotation is necessary.ts(2742)
 */
declare class HuggingFaceDriver extends LLiMoDriver {
    static MODELS: {
        "deepseek-r1-qwen3-8b-v4-small": any;
    };
    static PROVIDERS: {
        cerebras: HuggingFaceProvider;
        cohere: HuggingFaceProvider;
        novita: HuggingFaceProvider;
    };
    static PROVIDERS_OR_POLICIES: readonly ["baseten", "black-forest-labs", "cerebras", "clarifai", "cohere", "fal-ai", "featherless-ai", "fireworks-ai", "groq", "hf-inference", "hyperbolic", "nebius", "novita", "nscale", "nvidia", "openai", "ovhcloud", "publicai", "replicate", "sambanova", "scaleway", "together", "wavespeed", "zai-org", "auto"];
    constructor(config?: {});
    /** @type {any} */
    client: any;
    /** @type {HFDriverOptions} */
    options: HFDriverOptions;
    /**
     * @returns {HuggingFaceProvider}
     */
    get provider(): HuggingFaceProvider;
    /**
     * @param {Array<{ role: string, content: string }>} messages
     * @returns {HFStreamOptions}
     */
    getStreamOptions(messages: Array<{
        role: string;
        content: string;
    }>): HFStreamOptions;
    /**
     * @emits start {Object<...context, id, model, prompt, startedAt>}
     * @param {string|object} prompt Input prompt
     * @param {string|Model} model Model to use
     * @param {object} [context={}] Context for events
     * @returns
     */
    _complete(prompt: string | object, model: string | Model, context?: object): Promise<LLiMoResponse>;
    /**
     * @emits start {Object<...context, id, model, prompt, startedAt>}
     * @emits stream {Object<...context, id, model, prompt, startedAt, options>}
     * @emits data {Object<...context, id, model, prompt, startedAt, chunk, content>}
     * @emits end  {Object<...context, id, model, prompt, startedAt, spentMs, content>}
     * @param {*} prompt
     * @param {*} model
     * @param {*} context
     */
    chatCompletionStream(prompt: any, model: any, context?: any): AsyncGenerator<any, void, unknown>;
    getModels(): import("./HuggingFaceModel.js").default[];
    getRealModel(model?: Model): string | false;
    getTokens(content: any): Promise<number[]>;
    requireClient(): void;
    /**
     * @param {HFStreamOptions} options
     * @returns {Promise<any>}
     */
    createChatCompletionStream(options: HFStreamOptions): Promise<any>;
    emitStreamStart(log: any): void;
    emitStreamData(log: any): void;
    emitStreamEnd(log: any): void;
}
import LLiMoDriver from '../Driver.js';
import HFDriverOptions from './Options.js';
import HuggingFaceProvider from './HuggingFaceProvider.js';
import HFStreamOptions from './Stream/Options.js';
import Model from '../../Model/Model.js';
import LLiMoResponse from '../../LLiMoResponse.js';
