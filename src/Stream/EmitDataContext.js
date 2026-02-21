import ChatChunk from './Chunk.js'
import StreamEmitData from './EmitData.js'
import StreamOptions from './Options.js'

class StreamEmitDataContext extends StreamEmitData {
	/** @type {StreamOptions} */
	options
	/** @type {ChatChunk | undefined} */
	chunk
	/** @type {ChatChunk[]} */
	chunks
	/** @type {ChatChunk[]} */
	answer
	/** @type {ChatChunk[]} */
	thoughts
	/** @type {boolean | undefined} */
	thinking
	/** @type {string | undefined} */
	delta

	/**
	 * @param {Partial<StreamEmitDataContext>} props
	 */
	constructor(props = {}) {
		super(props)
		const {
			options = new StreamOptions(),
			chunk,
			chunks = [],
			answer = [],
			thoughts = [],
			thinking,
			delta,
		} = props
		this.options = options
		this.chunk = chunk
		this.chunks = chunks
		this.answer = answer
		this.thoughts = thoughts
		this.thinking = thinking
		this.delta = delta
	}
}

export default StreamEmitDataContext
