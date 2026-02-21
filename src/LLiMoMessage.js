import { Enum } from '@nan0web/types'
import { Message } from '@nan0web/co'
import LLiMoContact from './LLiMoContact.js'

/**
 * LLM-aware message, built on @nan0web/co Message
 */
class LLiMoMessage extends Message {
	static ROLES = {
		assistant: 'assistant',
		user: 'user',
		os: 'os',
		system: 'system',
	}
	/** @type {string} */
	role = LLiMoMessage.ROLES.user
	/** @type {LLiMoContact|null} */
	author = null
	/** @type {any} */
	model = ''
	/** @type {number | undefined} */
	count

	/**
	 * @param {Object} input
	 */
	constructor(input = {}) {
		if (typeof input === 'string') {
			input = { body: input }
		}

		const {
			role = LLiMoMessage.ROLES.user,
			author = null,
			model = '',
			body = '',
			time = Date.now(),
			count,
		} = input

		super({ body, time })

		this.role = Enum(...Array.from(Object.values(LLiMoMessage.ROLES)))(role)
		this.author = author ? LLiMoContact.from(author) : null
		this.model = String(model ?? '')
		this.count = count ? Number(count) : undefined
	}

	/**
	 * Convert to OpenAI-style message
	 */
	toLLM() {
		return {
			role: this.role,
			content: this.body,
		}
	}

	/**
	 * @param {*} input
	 * @returns {LLiMoMessage}
	 */
	static from(input) {
		if (input instanceof LLiMoMessage) return input
		return new LLiMoMessage(input)
	}
}

export default LLiMoMessage
