import { Contact } from '@nan0web/co'
import Model from './Model/index.js'

/**
 * Contact with metadata for LLM agents
 */
class LLiMoContact extends Contact {
	static LLM = 'llm://'
	/** @type {Model|null} */
	model

	/**
	 * e.g. "assistant", "planner", "coder"
	 * @type {string}
	 */
	persona

	/**
	 * @param {Object} input
	 * @param {string} [input.type=LLiMoContact.LLM] - One of the static URI prefixes
	 * @param {string} [input.value=""] - The raw value without the prefix
	 * @param {Model|string} [input.model]
	 * @param {string} [input.persona="assistant"]
	 */
	constructor(input = {}) {
		if (typeof input === 'string') {
			input = { value: input }
		}

		const { model = null, persona = 'assistant', value = '', type = LLiMoContact.LLM } = input

		super({ value, type })

		this.model = model ? Model.from(model) : null
		this.persona = persona
	}

	/**
	 * @returns {string}
	 */
	toString() {
		if (LLiMoContact.LLM === this.type) {
			return `${this.type}${this.value || this.persona}${this.model ? `@${this.model.name}` : ''}`
		}
		return super.toString()
	}

	/**
	 * Shortcut to create AI agent contact
	 * @param {string|Model} model
	 * @param {string} name
	 * @returns {LLiMoContact}
	 */
	static agent(model, name) {
		return new this({
			type: this.LLM,
			value: name,
			model: model,
		})
	}

	/**
	 * @param {any} input
	 * @returns {LLiMoContact}
	 */
	static from(input) {
		if (input instanceof LLiMoContact) return input
		return new LLiMoContact(input)
	}
}

export default LLiMoContact
