import OpenAI from 'openai'
import OpenAIDriver from '../OpenAI/OpenAIDriver.js'
import GoogleModels from './models.js'

/**
 * Driver for Google Gemini API via official OpenAI Node SDK compatibility layer
 */
class GeminiDriver extends OpenAIDriver {
	static DEFAULT_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/openai/'

	static DEFAULT_MODEL = 'gemini-2.5-flash'

	constructor(input) {
		super(input)
		this.api = new OpenAI({
			apiKey: this.auth?.apiKey,
			baseURL: this.DEFAULT_ENDPOINT,
		})
	}

	async init() {
		await super.init()
		this.api = new OpenAI({
			apiKey: this.auth?.apiKey,
			baseURL: this.DEFAULT_ENDPOINT,
		})
	}

	getModels() {
		return Object.values(GoogleModels)
	}

	getModel(modelId) {
		return GoogleModels[modelId] || super.getModel(modelId)
	}
}

export default GeminiDriver
