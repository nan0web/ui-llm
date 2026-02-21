import OpenAI, { APIPromise } from 'openai'
import OpenAIModels from './models.js'
import LLiMoDriver from '../Driver.js'
import StreamOptions from '../../Stream/Options.js'

/**
 * Driver for OpenAI API using official SDK
 */
class OpenAIDriver extends LLiMoDriver {
	static DEFAULT_ENDPOINT = 'https://api.openai.com/v1'

	static DEFAULT_MODEL = 'gpt-4o-mini'

	/** @type {OpenAI} */
	api

	constructor(input) {
		super(input)
		this.api = new OpenAI({ apiKey: this.auth?.apiKey })
	}

	async init() {
		await super.init()
		this.api = new OpenAI({ apiKey: this.auth?.apiKey })
	}

	/**
	 * @param {StreamOptions} options
	 * @returns {Promise<any>}
	 */
	async createChatCompletionStream(options) {
		// @ts-ignore
		return this.api.chat.completions.create(options)
	}

	getModels() {
		return Object.values(OpenAIModels)
	}

	getModel(modelId) {
		return OpenAIModels[modelId]
	}

	async requireDb() {
		if (!this.db) {
			throw new Error(
				'OpenAI API for getting usage is missing.\nSetup your local NANODb to store usage statistics.',
			)
		}
		if (!this.db.connected) {
			await this.db.connect()
		}
		return this.db
	}

	async getUsage(start, end) {
		const db = await this.requireDb()
		const [startYear, startMonth, startDay] = start
		const [endYear, endMonth, endDay] = end
		const usage = db.find((uri) => {
			if (!uri.startsWith(`usage/`)) return false
			// @ts-ignore
			this.isInDateRange()
			const [_, year, month, day] = uri.split('/')
			if (!(year >= startYear && year <= endYear)) return false
			if (!(month >= startMonth && month <= endMonth)) return false
			if (!(day >= startDay && day <= endDay)) return false
			return true
		})
		return usage
	}

	async getPricingTable() {
		// @ts-ignore
		const usage = await this.getBillingUsage()
		// @ts-ignore
		const sub = await this.getBillingSubscription()
		return { usage, subscription: sub }
	}
}

export default OpenAIDriver
