import { describe, it } from 'node:test'
import { deepEqual } from 'node:assert'
import OpenAIDriver from './OpenAIDriver.js'
import ChatMessage from '../../LLiMoMessage.js'

/**
 * Mock OpenAI API client for testing.
 */
class MockOpenAIAPI {
	/**
	 * Mock chat completions create method.
	 * @returns {Promise<{choices: Array<{message: {content: string}}>, id: string, model: string}>} Mocked response.
	 */
	async create() {
		return {
			choices: [{ message: { content: 'response' } }],
			id: 'resid',
			model: 'model',
		}
	}
}

/**
 * Mock OpenAI class that returns chat completions.
 */
class MockOpenAI {
	/**
	 * Get chat property.
	 * @returns {Object} Mocked chat object.
	 */
	get chat() {
		return {
			completions: new MockOpenAIAPI(),
		}
	}
}

describe('OpenAIDriver', () => {
	/** @type {OpenAIDriver} */
	let driver, model

	it('should initialize with API', async () => {
		driver = new OpenAIDriver({
			auth: { apiKey: 'test' },
			model: { name: 'model' },
			db: new OpenAIDriver.DB(),
		})
		// @ts-ignore
		driver.OpenAI = MockOpenAI
		await driver.init()
		deepEqual(driver.api !== undefined, true)
	})

	it.skip('should perform chat (complete function)', async () => {
		/**
		 * @todo write a new version, the legacy does not work anymore
		 */
		driver = new OpenAIDriver({
			auth: { apiKey: 'test' },
			model: { name: 'model' },
			db: new OpenAIDriver.DB(),
		})
		// @ts-ignore
		driver.OpenAI = MockOpenAI
		await driver.init()
		const prompt = ChatMessage.from({ role: 'user', content: 'hi' })
		const res = await driver.complete(prompt, driver.model)
		deepEqual(res.content, 'response')
	})

	it('should require db', async () => {
		driver = new OpenAIDriver({
			auth: { apiKey: 'test' },
			model: { name: 'model' },
			db: new OpenAIDriver.DB(),
		})
		await driver.requireDb()
		deepEqual(driver.db !== undefined, true)
	})

	it('should get usage', async () => {
		driver = new OpenAIDriver({
			auth: { apiKey: 'test' },
			model: { name: 'model' },
			db: new OpenAIDriver.DB(),
		})
		const usage = await driver.getUsage([2024, 1, 1], [2024, 12, 31])
		deepEqual(usage !== undefined, true)
	})

	it('should get models', async () => {
		driver = new OpenAIDriver({
			auth: { apiKey: 'test' },
			model: { name: 'model' },
			db: new OpenAIDriver.DB(),
		})
		const models = await driver.getModels()
		deepEqual(Array.isArray(models), true)
	})

	it('should get model info', async () => {
		driver = new OpenAIDriver({
			auth: { apiKey: 'test' },
			model: { name: 'model' },
			db: new OpenAIDriver.DB(),
		})
		const info = await driver.getModel('gpt-4.1')
		deepEqual(typeof info.name, 'string')
	})
})
