import ChatDriver from '../Driver.js'
import LMStudioModels from './models.js'
import StreamOptions from '../../Stream/Options.js'
import Response from '../../LLiMoResponse.js'
import ChatMessage from '../../LLiMoMessage.js'
import Model from '../../Model/Model.js'

/**
 * Driver for LMStudio local server
 */
class LMStudioDriver extends ChatDriver {
	static DEFAULT_ENDPOINT = 'http://localhost:1234/v1'
	static DEFAULT_MODEL = 'local-model'
	static Response = Response

	/** @type {any} */
	api

	async init() {
		await super.init()
		this.api = {
			chat: {
				completions: {
					create: async (options) => {
						const response = await fetch(this.DEFAULT_ENDPOINT + '/chat/completions', {
							method: 'POST',
							headers: {
								'Content-Type': 'application/json',
							},
							body: JSON.stringify(options),
						})
						return response.json()
					},
				},
			},
		}
	}

	/**
	 * @param {ChatMessage} prompt
	 * @param {Model} model
	 * @returns {Promise<Response>}
	 */
	async chat(prompt, model) {
		const self = /** @type {typeof LMStudioDriver} */ (this.constructor)
		const options = {
			model: model?.name || self.DEFAULT_MODEL,
			messages: [{ role: prompt.role, content: prompt.body }],
		}
		const response = await this.api.chat.completions.create(options)
		const res = self.Response.from({
			content: response.choices[0].message.content,
			role: 'assistant',
			// @ts-ignore
			model: response.model,
			response_id: response.id,
		})
		res.model = model
		return res
	}

	/**
	 * @param {StreamOptions} options
	 * @returns {Promise<any>}
	 */
	async createChatCompletionStream(options) {
		const response = await fetch(this.DEFAULT_ENDPOINT + '/chat/completions', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				...options,
				stream: true,
			}),
		})

		if (!response.body) {
			throw new Error('No response body for streaming')
		}

		const reader = response.body.getReader()
		const decoder = new TextDecoder()

		return {
			async *[Symbol.asyncIterator]() {
				while (true) {
					const { done, value } = await reader.read()
					if (done) break
					const chunk = decoder.decode(value)
					const lines = chunk.split('\n\n').filter((line) => line.trim())
					for (const line of lines) {
						if (line === 'data: [DONE]') continue
						try {
							const data = JSON.parse(line.replace('data: ', ''))
							yield data
						} catch (e) {
							console.error('Error parsing chunk:', e)
						}
					}
				}
			},
		}
	}

	getModels() {
		return Object.values(LMStudioModels)
	}

	getModel(modelId) {
		return LMStudioModels[modelId]
	}
}

export default LMStudioDriver
