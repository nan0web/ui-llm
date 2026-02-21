/**
 * Represents token usage statistics
 */
class Usage {
	/** @type {Number} */
	prompt_tokens
	/** @type {Number} */
	completion_tokens
	/** @type {Number} */
	thoughts_tokens
	/** @type {Number} */
	cached_tokens
	/** @type {Number} */
	total_tokens
	/** @type {Number} */
	cost
	/**
	 * @param {Partial<Usage>} props
	 */
	constructor(props = {}) {
		const {
			prompt_tokens = 0,
			completion_tokens = 0,
			thoughts_tokens = 0,
			cached_tokens = 0,
			total_tokens = 0,
			cost = 0,
		} = props
		this.prompt_tokens = prompt_tokens
		this.completion_tokens = completion_tokens
		this.thoughts_tokens = thoughts_tokens
		this.cached_tokens = cached_tokens
		this.total_tokens = total_tokens
		this.cost = cost
	}

	/**
	 * Gets input tokens count
	 * @returns {number} Input tokens
	 */
	get tokensIn() {
		return this.prompt_tokens
	}

	/**
	 * Gets output tokens count
	 * @returns {number} Output tokens
	 */
	get tokensOut() {
		return this.completion_tokens
	}

	/**
	 * Gets total tokens count
	 * @returns {number} Total tokens
	 */
	get total() {
		return this.tokensIn + this.tokensOut
	}

	/**
	 * Returns formatted usage string
	 * @returns {string} Formatted usage info
	 */
	toString() {
		const format = new Intl.NumberFormat('en-US').format
		const str = format(this.total) + `T (→ ${format(this.tokensIn)} ← ${format(this.tokensOut)})`
		if (!this.cost) return str
		return str + ` $${this.cost.toFixed(4)}`
	}
	/**
	 * @param {*} input
	 * @returns {Usage}
	 */
	static from(input) {
		if (input instanceof Usage) return input
		return new Usage(input)
	}
}

export default Usage
