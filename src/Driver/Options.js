class DriverOptions {
	/** @type {number | undefined} */
	temperature
	/** @type {number | undefined} */
	max_tokens
	/** @type {number | undefined} */
	top_p
	/**
	 *
	 * @param {object} [props]
	 * @param {number} [props.temperature]
	 * @param {number} [props.max_tokens]
	 * @param {number} [props.top_p]
	 */
	constructor(props = {}) {
		const { temperature, max_tokens, top_p } = props
		this.temperature = temperature
		this.max_tokens = max_tokens
		this.top_p = top_p
	}
}

export default DriverOptions
