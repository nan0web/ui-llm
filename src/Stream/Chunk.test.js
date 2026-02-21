import { describe, it } from 'node:test'
import { strictEqual, ok, deepEqual } from 'node:assert'
import ChatChunk from './Chunk.js'
import ChatChoice from './Choice.js'

describe('ChatChunk', () => {
	it('should create empty instance', () => {
		const chunk = new ChatChunk()
		ok(chunk instanceof ChatChunk)
		deepEqual(chunk.choices, [])
	})

	it('should create from full props', () => {
		const chunk = new ChatChunk({
			id: 'abc123',
			object: 'chat.completion.chunk',
			created: 123456,
			model: 'gpt-4.1',
			service_tier: 'default',
			system_fingerprint: 'fp_0000',
			choices: [{ index: 0, delta: { content: 'Hi' }, finish_reason: null }],
		})

		strictEqual(chunk.id, 'abc123')
		strictEqual(chunk.object, 'chat.completion.chunk')
		strictEqual(chunk.model, 'gpt-4.1')
		strictEqual(chunk.choices.length, 1)
		ok(chunk.choices[0] instanceof ChatChoice)
		strictEqual(chunk.choices[0].delta.content, 'Hi')
	})

	it('should use static from', () => {
		const chunk = ChatChunk.from({ model: 'nano', choices: [] })
		strictEqual(chunk.model, 'nano')

		const again = ChatChunk.from(chunk)
		strictEqual(again, chunk)
	})
})
