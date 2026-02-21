import { describe, it } from 'node:test'
import { deepEqual, rejects, throws } from 'node:assert'
import HuggingFaceDriver from './HuggingFaceDriver.js'
import Prompt from '../../LLiMoMessage.js'
import Model from '../../Model/Model.js'

/**
 * Mock InferenceClient for HuggingFaceDriver.
 */
class MockInferenceClient {
	/**
	 * Constructor for the mock client.
	 */
	constructor() {
		// empty constructor
	}

	/**
	 * Mock chat completion stream method.
	 * @returns {AsyncGenerator<{choices: Array<{delta: {content: string}}>}>} Mocked stream.
	 */
	async *chatCompletionStream() {
		yield { choices: [{ delta: { content: 'hello' } }] }
		yield { choices: [{ delta: { content: ' world' } }] }
	}
}

describe('HuggingFaceDriver', () => {
	let driver
	const model = Model.from({ name: 'DeepSeek-V3-0324' })

	it('should initialize client', () => {
		driver = new HuggingFaceDriver({
			auth: { apiKey: 'test' },
			model,
			options: {
				provider: 'novita',
			},
		})
		driver.client = new MockInferenceClient()
		deepEqual(driver.client !== undefined, true)
	})

	it.skip('should complete prompt', async () => {
		/**
		 * @todo Prompt must be changed to other class, probably LLiMoMessage
		 */
		driver = new HuggingFaceDriver({
			auth: { apiKey: 'test' },
			model,
			options: {
				provider: 'novita',
			},
		})
		driver.client = new MockInferenceClient()
		const prompt = Prompt.from('Hello')
		const response = await driver._complete(prompt, driver.model)
		deepEqual(response.content.includes('hello'), true)
	})

	it.skip('should emit events during completion', async () => {
		driver = new HuggingFaceDriver({
			auth: { apiKey: 'test' },
			model,
			options: {
				provider: 'novita',
			},
		})
		driver.client = new MockInferenceClient()
		const events = []
		driver.on('start', () => events.push('start'))
		driver.on('stream', () => events.push('stream'))
		driver.on('data', () => events.push('data'))
		driver.on('end', () => events.push('end'))
		const prompt = Prompt.from('Hello')
		await driver._complete(prompt, driver.model)
		deepEqual(events.includes('start'), true)
		deepEqual(events.includes('stream'), true)
		deepEqual(events.includes('data'), true)
		deepEqual(events.includes('end'), true)
	})

	it('should throw error if no apiKey', async () => {
		const d = new HuggingFaceDriver({ auth: {} })
		await rejects(async () => {
			await d.init()
		}, /Hugging Face API key is required/)
	})

	it.skip('should get tokens count', async () => {
		/**
		 * @todo add mock for the response or add authorization that is required for HF
		 */
		driver = new HuggingFaceDriver({
			auth: { apiKey: 'test' },
			model,
			options: {
				provider: 'novita',
			},
		})
		driver.client = new MockInferenceClient()
		const tokens = await driver.getTokens('Hello world')
		deepEqual(Array.isArray(tokens), true)
		deepEqual(tokens.length > 0, true)
	})

	it.skip('should get added tokens', async () => {
		/**
		 * @todo add mock for the response or add authorization that is required for HF
		 */
		driver = new HuggingFaceDriver({
			auth: { apiKey: 'test' },
			model,
			options: {
				provider: 'novita',
			},
		})
		driver.client = new MockInferenceClient()
		const added = await driver.getAddedTokens()
		deepEqual(Array.isArray(added), true)
	})

	it('should get model by name', () => {
		driver = new HuggingFaceDriver({
			auth: { apiKey: 'test' },
			model,
			options: {
				provider: 'novita',
			},
		})
		const modelInstance = driver.getModel('deepseek-ai/DeepSeek-V3')
		deepEqual(modelInstance !== undefined, true)
	})

	it('should throw if client not initialized', () => {
		driver = new HuggingFaceDriver({ auth: { apiKey: 'test' } })
		driver.client = null
		throws(() => {
			driver.requireClient()
		}, /Hugging Face API client is not initialized/)
	})
})
