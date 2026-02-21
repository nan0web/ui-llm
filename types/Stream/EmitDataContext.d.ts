export default StreamEmitDataContext;
declare class StreamEmitDataContext extends StreamEmitData {
    /**
     * @param {Partial<StreamEmitDataContext>} props
     */
    constructor(props?: Partial<StreamEmitDataContext>);
    /** @type {StreamOptions} */
    options: StreamOptions;
    /** @type {ChatChunk | undefined} */
    chunk: ChatChunk | undefined;
    /** @type {ChatChunk[]} */
    chunks: ChatChunk[];
    /** @type {ChatChunk[]} */
    answer: ChatChunk[];
    /** @type {ChatChunk[]} */
    thoughts: ChatChunk[];
    /** @type {boolean | undefined} */
    thinking: boolean | undefined;
    /** @type {string | undefined} */
    delta: string | undefined;
}
import StreamEmitData from './EmitData.js';
import StreamOptions from './Options.js';
import ChatChunk from './Chunk.js';
