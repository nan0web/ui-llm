import { describe, it } from 'node:test'
import { deepEqual } from 'node:assert'
import LMStudioDriver from './LMStudioDriver.js'
import ChatMessage from '../../LLiMoMessage.js'

/**
 * Mock fetch function for LMStudioDriver tests.
 * @returns {Object} Mocked fetch response.
 */
function mockFetch() {
	return {
		json: async () => ({
			choices: [{ message: { content: 'response' } }],
			id: 'resid',
			model: 'local-model',
		}),
		body: {
			getReader: () => ({
				read: async () => ({ done: true }),
			}),
		},
	}
}

describe('LMStudioDriver', () => {
	/** @type {LMStudioDriver} */
	let driver, model

	it('should initialize with API', async () => {
		driver = new LMStudioDriver({
			model: { name: 'local-model' },
		})
		// @ts-ignore
		driver.fetch = mockFetch
		await driver.init()
		deepEqual(driver.api !== undefined, true)
	})

	it.skip('should perform chat (complete function)', async () => {
		/**
		 * @todo write a new version, the legacy does not work anymore
		 */
		driver = new LMStudioDriver({
			model: { name: 'local-model' },
		})
		// @ts-ignore
		driver.fetch = mockFetch
		await driver.init()
		const prompt = ChatMessage.from({ role: 'user', content: 'hi' })
		const res = await driver.complete(prompt, driver.model)
		deepEqual(res.content, 'response')
	})

	it('should get models', async () => {
		driver = new LMStudioDriver({
			model: { name: 'local-model' },
		})
		// @ts-ignore
		driver.fetch = mockFetch
		const models = await driver.getModels()
		deepEqual(Array.isArray(models), true)
	})

	it('should get model info', async () => {
		driver = new LMStudioDriver({
			model: { name: 'local-model' },
		})
		// @ts-ignore
		driver.fetch = mockFetch
		const info = await driver.getModel('local-model')
		deepEqual(info.name, 'local-model')
	})
})
