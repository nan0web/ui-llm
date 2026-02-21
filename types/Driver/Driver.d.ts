export default LLiMoDriver;
/**
 * Base class for chat drivers
 */
declare class LLiMoDriver extends Event {
    static MODELS: {};
    static PROVIDERS: {};
    static DRIVERS: {};
    static DEFAULT_MODEL: string;
    static DEFAULT_ENDPOINT: string;
    static DEFAULT_MAX_TOKENS: number;
    static LOG_STREAM_INTERVAL: number;
    static IGNORE_AUTH: boolean;
    static Prompt: typeof ChatMessage;
    static Response: typeof LLiMoResponse;
    static DB: typeof DB;
    /**
     * Generates unique ID for requests
     * @returns {string} Unique ID
     */
    static uniqueID(): string;
    /**
     * Finds driver for model
     * @param {string} model - Model name
     * @param {string} driver - Config options, might have {driver}.
     * @returns {typeof LLiMoDriver|null} Driver class
     */
    static findDriver(model: string, driver: string): typeof LLiMoDriver | null;
    /**
     * @param {string} name - The driver name
     * @returns {typeof LLiMoDriver|null} - LLiMoDriver class on success, null on
     */
    static getDriver(name: string): typeof LLiMoDriver | null;
    /**
     * Creates driver instance
     * @param {object} props
     * @param {object} [props.auth={}] Auth config.
     * @param {Model} props.model Model
     * @param {DB} props.db Database
     * @param {string} [props.name] Name
     * @param {string} [props.root] Root
     * @param {object} [props.options] Default options
     */
    constructor(props: {
        auth?: object;
        model: Model;
        db: DB;
        name?: string | undefined;
        root?: string | undefined;
        options?: object;
    });
    /**
     * @type {object}
     * @deprecated
     */
    config: object;
    /** @type {object} */
    auth: object;
    /** @type {Model} */
    model: Model;
    /** @type {DB} */
    db: DB;
    /** @type {DriverOptions & { provider?: string }} */
    options: DriverOptions & {
        provider?: string;
    };
    /** @type {string | undefined} */
    name: string | undefined;
    /** @type {string | undefined} */
    root: string | undefined;
    get DEFAULT_ENDPOINT(): string;
    get DEFAULT_MAX_TOKENS(): number;
    get DEFAULT_MODEL(): string;
    get LOG_STREAM_INTERVAL(): number;
    get MODELS(): {};
    get Response(): typeof LLiMoResponse;
    toPublic(): any;
    requireModel(): void;
    /**
     * @todo write tests to be sure the events are triggered only once, without duplicates.
     */
    requireEvents(prefix?: string, off?: boolean): void;
    /**
     * Initializes the driver
     * @returns {Promise<void>}
     */
    init(): Promise<void>;
    readValueOrFile(value: any, file: any): Promise<any>;
    /**
     * Wrapper for fetch requests
     * @param {string} url Request URL
     * @param {object} req Request options
     * @returns {Promise<*>} Fetch response
     */
    fetch(url: string, req: object): Promise<any>;
    /**
     * Gets model by name
     * @param {string|Model} model - Model name
     * @returns {Model|null} - Model instance
     */
    getModel(model: string | Model): Model | null;
    /**
     * @returns {Model[]}
     */
    getModels(): Model[];
    getRealModel(): string;
    /**
     * @param {StreamLog} log
     */
    emitStreamStart(log: StreamLog): void;
    /**
     * @param {StreamLog} log
     */
    emitStreamData(log: StreamLog): void;
    /**
     * @param {StreamLog} log
     */
    emitStreamEnd(log: StreamLog): void;
    /**
     * @param {ChatChunk} chunk
     * @param {ChatChunk[]} chunks
     * @param {boolean} thinking
     * @returns {boolean}
     */
    isThinking(chunk: ChatChunk, chunks?: ChatChunk[], thinking?: boolean): boolean;
    /**
     * @param {ChatChunk} chunk
     * @returns {boolean} True on success, false on failre.
     */
    isThinkingToken(chunk: ChatChunk): boolean;
    /**
     * Completes prompt using LLM model
     * @param {string|ChatMessage} prompt Input prompt
     * @param {string|Model} model Model to use
     * @param {object} [context={}] Context for events
     * @returns {Promise<LLiMoResponse>} Response
     */
    complete(prompt: string | ChatMessage, model: string | Model, context?: object): Promise<LLiMoResponse>;
    /**
     * @param {Array<{ role: string, content: string }>} messages
     * @returns {StreamOptions}
     */
    getStreamOptions(messages: Array<{
        role: string;
        content: string;
    }>): StreamOptions;
    /**
     * @param {ChatMessage} chat
     * @param {Model} model
     * @param {Function} onData
     * @returns {Promise<LLiMoResponse>}
     */
    stream(chat: ChatMessage, model: Model, onData?: Function): Promise<LLiMoResponse>;
    /**
     * Gets authorization headers
     * @returns {object} Headers object
     */
    _authHeader(): object;
    /**
     * Decodes prompt to Prompt instance
     * @param {ChatMessage|function} prompt ChatMessage or function
     * @returns {ChatMessage} Message instance
     */
    _decodePrompt(prompt: ChatMessage | Function): ChatMessage;
    /**
     * Gets request options for API
     * @param {ChatMessage|function} prompt ChatMessage or function
     * @returns {object} Request options
     */
    _request(prompt: ChatMessage | Function): object;
    /**
     * Gets chat completion endpoint URL
     * @returns {string} Endpoint URL
     */
    _chatCompletionEndpoint(): string;
    /**
     * @param {StreamOptions} options
     * @returns {Promise<any>}
     */
    createChatCompletionStream(options: StreamOptions): Promise<any>;
    /**
     * Prepares chat completion request
     * @param {ChatMessage|function} prompt ChatMessage or function
     * @returns {Promise<object>} Request options for fetch()
     */
    _chatCompletionRequest(prompt: ChatMessage | Function): Promise<object>;
    /**
     * Internal completion method
     * @param {string|ChatMessage} prompt Input prompt
     * @param {Model} model Model to use
     * @param {object} [context={}] Context for events
     * @returns {Promise<any>}
     * @emits data {Object} On receiving data chunk
     * @emits end {Response} On completion
     * @emits error {Error} On error
     */
    _complete(prompt: string | ChatMessage, model: Model, context?: object): Promise<any>;
    /**
     * Gets tokens for content
     * @param {string} content Input content
     * @returns {Promise<Array<number>>} Tokens
     */
    getTokens(content: string): Promise<Array<number>>;
    /**
     * Returns extra added tokens to remove from the max_tokens.
     * Gpt-tokenizer throws an error if special tags included.
     * @returns {Promise<array>} - The extra added tokens.
     */
    getAddedTokens(): Promise<any[]>;
    /**
     * Returns the max_tokens value.
     * @param {array|number} tokens The tokens array or its count.
     */
    getMaxTokensOption(tokens?: any[] | number): number;
    /**
     * Returns the count of tokens in the prompt(s).
     * @param {ChatMessage} prompt The prompt to weight.
     * @returns {Promise<number>} The count of tokens, returns negative count in case of guessing,
     *                            and positive if precise number is counted by LLM model.
     */
    getTokensCount(prompt: ChatMessage): Promise<number>;
    /**
     * Deep merges multiple objects. Only objects are merged, other types are skipped.
     * Priorty of merging: [0] <= [1] <= [2] <= [3], so [3] is the lowest in priority.
     * @param {...Object} sources - The source objects to merge from.
     * @returns {Object} The merged result
     */
    merge(...sources: any[]): any;
    prepareRequest(prompt: any, { max_tokens }?: {
        max_tokens?: null | undefined;
    }): Promise<any>;
    /**
     * Gets embeddings for text
     * @param {string|string[]} text Input text or array
     * @param {boolean} [averageVector=false] Return average vector
     * @returns {Promise<number[][]>} Embeddings
     */
    getEmbeddings(text: string | string[], averageVector?: boolean): Promise<number[][]>;
    /**
     * Calculates average vector
     * @param {Array<number[]>} vectors Input vectors
     * @returns {number[]} Average vector
     */
    average(vectors: Array<number[]>): number[];
    /**
     * Extracts files from response
     * @param {Response} response Response object
     * @returns {object} Files dictionary
     */
    extractFiles(response: Response): object;
    /**
     * Reads code blocks from text
     * @param {string} text Input text
     * @returns {object} Files dictionary
     */
    readCodeResponse(text: string): object;
    /**
     * Parses completion response
     * @param {object} res API response
     * @param {object} [context={}] Context object
     * @returns {Promise<object>} Parsed data
     */
    _parseChatCompletionResponse(res: object, context?: object): Promise<object>;
    /**
     * Parses completion text
     * @param {string} text Response text
     * @param {object} [context={}] Context object
     * @returns {object|null} Parsed data
     */
    _parseChatCompletionResponseText(text: string, context?: object): object | null;
}
import Event from '@nan0web/event/oop';
import Model from '../Model/Model.js';
import DB from '@nan0web/db';
import DriverOptions from './Options.js';
import LLiMoResponse from '../LLiMoResponse.js';
import StreamLog from '../Stream/Log.js';
import ChatChunk from '../Stream/Chunk.js';
import ChatMessage from '../LLiMoMessage.js';
import StreamOptions from '../Stream/Options.js';
