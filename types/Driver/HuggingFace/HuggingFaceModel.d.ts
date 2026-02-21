export default HuggingFaceModel;
declare class HuggingFaceModel extends Model {
    static from(props: any): HuggingFaceModel;
    constructor(props?: {});
    /** @type {string} */
    status: string;
    /** @type {any} */
    features: any;
    /** @type {Record<string, number>} */
    performance: Record<string, number>;
    /** @type {Record<string, string | number | boolean>} */
    author: Record<string, string | number | boolean>;
    /** @type {string} */
    validatedAt: string;
}
import Model from '../../Model/Model.js';
