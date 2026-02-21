export default StreamOptions;
declare class StreamOptions {
    static from(props: any): StreamOptions;
    /**
     * @param {Partial<StreamOptions>} props
     */
    constructor(props?: Partial<StreamOptions>);
    /** @type {string | undefined} */
    model: string | undefined;
    /** @type {Array<{role: string, content: string}>} */
    messages: Array<{
        role: string;
        content: string;
    }>;
    /** @type {boolean | undefined} */
    stream: boolean | undefined;
    /** @type {number | undefined} */
    temperature: number | undefined;
    /** @type {number | undefined} */
    max_tokens: number | undefined;
    /** @type {number | undefined} */
    top_p: number | undefined;
    #private;
}
