import ChatChoice from './Choice.js'

class ChatChunk {
	/** @type {string} */
	id
	/** @type {string} */
	object
	/** @type {number} */
	created
	/** @type {string} */
	model
	/** @type {string} */
	service_tier
	/** @type {string} */
	system_fingerprint
	/** @type {ChatChoice[]} */
	choices
	/** @type {number} */
	count

	/**
	 * @param {Partial<ChatChunk>} props
	 */
	constructor(props = {}) {
		const {
			id = '',
			object = '',
			created = 0,
			model = '',
			service_tier = '',
			system_fingerprint = '',
			choices = [],
		} = props

		this.id = id
		this.object = String(object)
		this.created = Number(created)
		this.model = String(model)
		this.service_tier = String(service_tier)
		this.system_fingerprint = String(system_fingerprint)
		this.choices = Array.isArray(choices) ? choices.map((c) => ChatChoice.from(c)) : []
		this.count = this.choices.reduce((acc, choice) => choice.delta.content.split(' ').length, 0)
	}

	/**
	 * Create ChatChunk from plain object or return if already instance.
	 * @param {object|ChatChunk} props
	 * @returns {ChatChunk}
	 */
	static from(props = {}) {
		if (props instanceof ChatChunk) return props
		return new this(props)
	}
}

export default ChatChunk
