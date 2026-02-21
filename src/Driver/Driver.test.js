import { describe, it } from 'node:test'
import { deepEqual, notDeepEqual, rejects, ok } from 'node:assert'
import LLimoDriver from './Driver.js'
import Response from '../LLiMoResponse.js'
import ChatMessage from '../LLiMoMessage.js'

/**
 * Mock fetch function for HTTP requests.
 * @returns {Promise<Object>} Mocked HTTP response.
 */
async function mockFetch() {
	return {
		ok: true,
		json: async () => ({
			choices: [
				{
					message: { content: 'response' },
				},
			],
			id: 'resid',
			model: 'model',
		}),
	}
}

/**
 * Mock failing fetch function.
 * @throws {Error} Always throws an error.
 */
function mockFailingFetch() {
	throw new Error('fail')
}

describe('LLimoDriver', () => {
	/** @type {LLimoDriver} */
	let driver

	it('should initialize and fetch model', async () => {
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		await driver.init()
		deepEqual(driver.model !== undefined, true)
	})

	it('should generate unique ID', () => {
		const id1 = LLimoDriver.uniqueID()
		const id2 = LLimoDriver.uniqueID()
		notDeepEqual(id1, id2)
	})

	it('should get model by name', () => {
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		const model = driver.getModel('model')
		deepEqual(model !== undefined, true)
	})

	it.skip('should handle complete with string model', async () => {
		/**
		 * @todo write a new version, the legacy does not work anymore
		 */
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		const prompt = ChatMessage.from({ role: 'user', content: 'hello' })
		// @ts-ignore
		driver.fetch = mockFetch
		const response = await driver.complete(prompt, 'model')
		deepEqual(response instanceof Response, true)
		deepEqual(response.content, 'response')
	})

	it.skip('should handle complete with object model', async () => {
		/**
		 * @todo write a new version, the legacy does not work anymore
		 */
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		const modelObj = { name: 'model' }
		const prompt = ChatMessage.from({ role: 'user', content: 'hello' })
		// @ts-ignore
		driver.fetch = mockFetch
		const resp = await driver.complete(prompt, modelObj)
		deepEqual(resp instanceof Response, true)
	})

	it('should decode prompt', () => {
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		const prompt = { role: 'user', content: 'hi' }
		const msg = driver._decodePrompt(prompt)
		ok(msg instanceof ChatMessage)
	})

	it('should get tokens', async () => {
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		const tokens = await driver.getTokens('test')
		deepEqual(Array.isArray(tokens), true)
	})

	it('should get tokens count', async () => {
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		const prompt = ChatMessage.from({ role: 'user', content: 'hi' })
		const count = await driver.getTokensCount(prompt)
		deepEqual(typeof count, 'number')
	})

	it('should merge objects', () => {
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		const obj1 = { a: 1, nested: { b: 2 } }
		const obj2 = { nested: { c: 3 } }
		const result = driver.merge(obj1, obj2)
		deepEqual(result.nested.c, 3)
	})

	it('should prepare request', async () => {
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		const prompt = ChatMessage.from({ role: 'user', content: 'hi' })
		// @ts-ignore
		driver.fetch = mockFetch
		const req = await driver.prepareRequest(prompt, { max_tokens: 50 })
		deepEqual(typeof req.messages, 'object')
	})

	it('should parse chat completion response', async () => {
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		const res = {
			json: async () => ({ choices: [{ message: { content: 'ok' } }], id: 'id', model: 'model' }),
		}
		const data = await driver._parseChatCompletionResponse(res)
		deepEqual(typeof data.choices, 'object')
	})

	it('should parse chat completion response text', () => {
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		const text = 'data: {"created":123,"choices":[{"delta":{"content":"hi"}}],"id":"id"}'
		const context = {}
		const result = driver._parseChatCompletionResponseText(text, context)
		deepEqual(typeof result.choices, 'object')
	})

	it.skip('should handle error in fetch', async () => {
		/**
		 * @todo write a new version of complete(), the legacy does not work anymore
		 */
		driver = new LLimoDriver({ auth: { apiKey: 'test' }, model: { name: 'model' }, db: {} })
		// @ts-ignore
		driver.fetch = mockFailingFetch
		await rejects(async () => {
			await driver._complete('prompt', { name: 'model' })
		}, /fail/)
	})

	it.todo('should implement stream cancellation', () => {
		// signal: controller.signal,
		ok(false, 'Test must be implemented')
	})
})
