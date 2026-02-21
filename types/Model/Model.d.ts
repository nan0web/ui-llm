export default Model;
/**
 * Represents a chat model with pricing and token limits
 */
declare class Model {
    static FORMATS: string[];
    /**
     * @param {*} input
     * @returns {Model}
     */
    static from(input: any): Model;
    /**
     * @param {object} data
     * @param {string} data.name
     * @param {string} [data.provider]
     * @param {Partial<ModelContext>} [data.context]
     * @param {Partial<ModelFeatures>} [data.features]
     * @param {Partial<ModelPrices>} [data.prices]
     * @param {string[]} [data.input]
     * @param {string[]} [data.output]
     * @param {string} [data.currency]
     */
    constructor(data: {
        name: string;
        provider?: string | undefined;
        context?: Partial<ModelContext> | undefined;
        features?: Partial<ModelFeatures> | undefined;
        prices?: Partial<ModelPrices> | undefined;
        input?: string[] | undefined;
        output?: string[] | undefined;
        currency?: string | undefined;
    });
    /** @type {string} */
    name: string;
    /** @type {string} */
    provider: string;
    /** @type {ModelContext} */
    context: ModelContext;
    /** @type {ModelFeatures} */
    features: ModelFeatures;
    /** @type {ModelPrices} */
    prices: ModelPrices;
    /** @type {string[]} */
    input: string[];
    /** @type {string[]} */
    output: string[];
    /** @type {string} */
    currency: string;
    get maxInputBytes(): number;
    get maxBytes(): number;
    get empty(): boolean;
    /**
     *
     * @param {Model | Function | string} name
     * @returns
     */
    is(name: Model | Function | string): any;
    sanitizeModelFormat(formats?: any[]): any[];
    /**
     * Returns a formatted string representation of the model
     * @returns {string} Formatted model info
     */
    toString(): string;
    /**
     * Calculates the cost for given token usage
     * @param {Usage} usage Token usage data
     * @returns {number} Calculated cost
     */
    calc(usage: Usage): number;
}
import ModelContext from './Context.js';
import ModelFeatures from './Features.js';
import ModelPrices from './Prices.js';
import Usage from '../Usage.js';
