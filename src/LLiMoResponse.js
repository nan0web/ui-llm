import LLiMoMessage from './LLiMoMessage.js'
import Usage from './Usage.js'
import Model from './Model/index.js'

/**
 * LLM response with metadata (tokens, cost, timing, finish_reason)
 */
class LLiMoResponse extends LLiMoMessage {
	/** @type {string} */
	id

	/** @type {string} */
	response_id

	/** @type {string} */
	request_id

	/** @type {string} */
	finish_reason

	/** @type {Usage} */
	usage

	/** @type {number} */
	spentMs

	/** @type {Date} */
	startedAt

	/** @type {string} */
	thought

	/** @type {Model | null} */
	model

	/**
	 * @param {Object} input
	 */
	constructor(input = {}) {
		super(input)

		if (typeof input === 'string') {
			input = { body: input }
		}

		const {
			id = '',
			response_id = '',
			request_id = '',
			finish_reason = '',
			usage = new Usage(),
			spentMs = 0,
			startedAt = new Date(),
			thought = '',
			role = 'assistant',
			model = null,
		} = input

		this.id = id
		this.response_id = response_id
		this.request_id = request_id
		this.finish_reason = finish_reason
		this.usage = Usage.from(usage)
		this.spentMs = spentMs
		this.startedAt = new Date(startedAt)
		this.thought = thought
		this.role = role
		this.model = model ? Model.from(model) : null

		if (this.model && this.usage && !this.usage.cost) {
			this.model.calc(this.usage)
		}
	}

	/**
	 * @returns {number} Tokens per second
	 */
	get speed() {
		return this.usage.total_tokens / (this.spentMs / 1000)
	}

	get empty() {
		return !this.body || this.body.trim() === ''
	}

	/**
	 * Створює відповідь з даних API
	 * @param {Object} data - Наприклад { content, usage, model }
	 */
	static from(data) {
		if (data instanceof LLiMoResponse) return data
		return new LLiMoResponse(data)
	}

	/**
	 * Parsing `<thinking>` and `content` from a log
	 * @param {string} log
	 * @returns {LLiMoResponse}
	 */
	static fromLog(log) {
		let stats = {}
		let rows = String(log).split('\n')
		let thought = '',
			content = ''
		/**
		 * @todo some models only have </think> in the response, so the default value for inThinking is true.
		 * must be implemented.
		 */
		let inThinking = false,
			inContent = false

		// Loads stats
		if (rows[0].startsWith('<!-- {') && rows[0].endsWith('} -->')) {
			try {
				stats = JSON.parse(rows[0].slice(5, -4))
				rows = rows.slice(1)
			} catch {}
		}

		for (const row of rows) {
			const trimmed = row.trim()
			if (['<think>', '<blockquote id="think">'].includes(trimmed)) {
				inThinking = true
				inContent = false
			} else if ('</think>' === trimmed || '</blockquote><!-- </think> -->' === trimmed) {
				inThinking = false
				inContent = true
			} else if (inThinking) {
				thought += (thought ? '\n' : '') + row
			} else if (row.startsWith('# assistant:')) {
				inContent = true
				const clean = row.slice(12).trim()
				if (clean) content += (content ? '\n' : '') + clean
			} else if (inContent && row.trim()) {
				content += '\n' + row
			}
		}

		const response = new LLiMoResponse({
			body: content,
			thought: thought,
			...stats,
		})

		return response
	}

	toLog() {
		if (this.empty) return ''

		const stats = Object.keys(this).reduce((acc, key) => {
			const val = this[key]
			if (val != null && ['body', 'thought', 'id', 'next'].includes(key)) return acc
			if (val instanceof Date) acc[key] = val.toISOString()
			else if (val !== '' && val !== 0) acc[key] = val
			return acc
		}, {})

		const lines = ['<!-- ' + JSON.stringify(stats) + ' -->']

		if (this.thought) {
			lines.push('<blockquote id="think">')
			lines.push('')
			lines.push(this.thought)
			lines.push('')
			lines.push('<blockquote><!-- </think> -->')
		}

		if (this.body) {
			lines.push('# assistant:')
			lines.push(this.body)
		}

		return lines.join('\n')
	}
}

export default LLiMoResponse
