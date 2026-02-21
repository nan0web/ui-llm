import Cerebras from '@cerebras/cerebras_cloud_sdk'
import CerebrasModels from './models.js'
import OpenAIDriver from '../OpenAI/OpenAIDriver.js'

class CerebrasDriver extends OpenAIDriver {
	static DEFAULT_MODEL = 'gpt-oss-120b'
	static MODELS = CerebrasModels

	async init() {
		await super.init()
		// @ts-ignore
		this.api = new Cerebras({ apiKey: this.auth?.apiKey })
	}

	getModels() {
		return Object.values(CerebrasModels)
	}

	getModel(modelId) {
		return CerebrasModels[modelId]
	}

	async requireDb() {
		if (!this.db) {
			throw new Error(
				'Cerebras API for getting usage is missing.\nSetup your local NANODb to store usage statistics.',
			)
		}
		return await super.requireDb()
	}
}

export default CerebrasDriver
