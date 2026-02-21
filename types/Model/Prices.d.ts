export default ModelPrices;
declare class ModelPrices extends ObjectWithAlias {
    static ALIAS: {
        i: string;
        o: string;
        db: string;
    };
    static SAVE_FIRST_PROP: string;
    /**
     * @param {*} input
     * @returns {ModelPrices}
     */
    static from(input?: any): ModelPrices;
    /**
     * @param {object} data
     * @param {number} [data.input]
     * @param {number} [data.output]
     * @param {number} [data.cache]
     * @param {number} [data.batchDiscount]
     * @param {number} [data.speed]
     * @param {string} [data.currency]
     */
    constructor(data?: {
        input?: number | undefined;
        output?: number | undefined;
        cache?: number | undefined;
        batchDiscount?: number | undefined;
        speed?: number | undefined;
        currency?: string | undefined;
    });
    /** @type {number} */
    input: number;
    /** @type {number} */
    output: number;
    /** @type {number} */
    cache: number;
    /** @type {number} */
    batchDiscount: number;
    /** @type {number} */
    speed: number;
    /** @type {string} */
    currency: string;
    get empty(): boolean;
}
import { ObjectWithAlias } from '@nan0web/types';
