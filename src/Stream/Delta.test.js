import { describe, it } from 'node:test'
import { strictEqual, ok } from 'node:assert'
import ChatDelta from './Delta.js'

describe('ChatDelta', () => {
	it('should create empty instance', () => {
		const delta = new ChatDelta()
		ok(delta instanceof ChatDelta)
		strictEqual(delta.content, '')
		strictEqual(delta.refusal, null)
		strictEqual(delta.role, null)
	})

	it('should create from string', () => {
		const delta = new ChatDelta('Hello world')
		strictEqual(delta.content, 'Hello world')
	})

	it('should create from props', () => {
		const delta = new ChatDelta({
			content: 'Hello world',
			refusal: 'No',
			role: 'assistant',
		})
		strictEqual(delta.content, 'Hello world')
		strictEqual(delta.refusal, 'No')
		strictEqual(delta.role, 'assistant')
	})

	it('should use static from correctly', () => {
		const data = { content: 'Test content', refusal: null, role: 'user' }
		const a = ChatDelta.from(data)
		const b = ChatDelta.from(a)

		ok(a instanceof ChatDelta)
		strictEqual(b, a) // same instance
	})

	it('should convert to string', () => {
		const delta = new ChatDelta({ content: 'Test content' })
		strictEqual(delta.toString(), 'Test content')
	})
})
