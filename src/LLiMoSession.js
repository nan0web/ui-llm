import LLiMoDriver from './Driver/Driver.js'
import LLiMoMessage from './LLiMoMessage.js'
import LLiMoResponse from './LLiMoResponse.js'
import Event from '@nan0web/event/oop'

/**
 * LLM chat session
 */
class LLiMoSession extends Event {
	/** @type {LLiMoMessage[]} */
	messages = []

	/** @type {Object} */
	options = {}

	/**
	 * @param {Object} props
	 * @param {Array<LLiMoMessage|Object>} [props.messages]
	 * @param {Object} [props.options]
	 */
	constructor(props = {}) {
		super()
		this.messages = (props.messages || []).map(LLiMoMessage.from)
		this.options = { ...props.options }
	}

	/**
	 * Add a message to the end
	 * @param {LLiMoMessage|Object} msg
	 */
	add(msg) {
		this.messages.push(LLiMoMessage.from(msg))
		return this
	}

	/**
	 * Clear messages
	 */
	clear() {
		this.messages = []
		return this
	}

	toLLM() {
		return this.messages.map((m) => m.toLLM())
	}

	get size() {
		return this.messages.length
	}

	get count() {
		return this.messages.reduce((acc, msg) => acc + (msg.count ?? 0), 0)
	}

	get recent() {
		return this.messages[this.messages.length - 1] || null
	}

	/**
	 * Запускає стрімінг відповіді
	 * @param {string|Object} prompt
	 * @param {LLiMoDriver} driver
	 * @param {Function} onData (delta: string) => void
	 * @param {Object} [options]
	 * @param {import('ai').ToolSet} [options.tools]
	 * @param {number} [options.maxSteps]
	 * @returns {Promise<LLiMoResponse>}
	 */
	async stream(prompt, driver, onData, options = {}) {
		const { tools, maxSteps } = options
		const msg = new LLiMoMessage({
			role: 'user',
			body: typeof prompt === 'string' ? prompt : prompt.body,
		})
		this.add(msg)

		this.emit('start', { session: this, prompt, driver })

		let content = ''
		const startedAt = Date.now()

		const response = await driver
			.stream(
				// @ts-ignore
				this.toLLM(),
				this.options.model,
				(delta) => {
					content += delta
					onData?.(delta)
					this.emit('data', { delta, content, session: this })
				},
			)
			.catch((err) => {
				this.emit('error', err)
				throw err
			})

		const llmRes = LLiMoResponse.from({
			...response,
			body: content,
			role: 'assistant',
			spentMs: Date.now() - startedAt,
		})

		this.add(llmRes)
		this.emit('end', llmRes)

		return llmRes
	}

	/**
	 * Повна відповідь
	 * @param {string|Object} prompt
	 * @param {LLiMoDriver} driver
	 */
	async complete(prompt, driver) {
		const msg = new LLiMoMessage({
			role: 'user',
			body: typeof prompt === 'string' ? prompt : prompt.body,
		})
		this.add(msg)

		// @ts-ignore
		const res = await driver.complete(this.toLLM(), this.options.model)
		const llmRes = LLiMoResponse.from(res)
		if (this.options.model) llmRes.model = this.options.model

		this.add(llmRes)
		return llmRes
	}

	static from(input) {
		if (input instanceof LLiMoSession) return input
		return new LLiMoSession(input)
	}
}

export default LLiMoSession
