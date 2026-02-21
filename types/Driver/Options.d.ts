export default DriverOptions;
declare class DriverOptions {
    /**
     *
     * @param {object} [props]
     * @param {number} [props.temperature]
     * @param {number} [props.max_tokens]
     * @param {number} [props.top_p]
     */
    constructor(props?: {
        temperature?: number | undefined;
        max_tokens?: number | undefined;
        top_p?: number | undefined;
    });
    /** @type {number | undefined} */
    temperature: number | undefined;
    /** @type {number | undefined} */
    max_tokens: number | undefined;
    /** @type {number | undefined} */
    top_p: number | undefined;
}
