import { describe, it } from 'node:test'
import { strictEqual, ok, deepEqual } from 'node:assert'
import ChatChoice from './Choice.js'
import ChatDelta from './Delta.js'

describe('ChatChoice', () => {
	it('should create empty instance', () => {
		const choice = new ChatChoice()
		ok(choice instanceof ChatChoice)
		ok(choice.delta instanceof ChatDelta)
		strictEqual(choice.finish_reason, null)
		strictEqual(choice.index, 0)
		strictEqual(choice.logprobs, null)
	})

	it('should create from props', () => {
		const choice = new ChatChoice({
			delta: { content: 'Hello' },
			finish_reason: 'stop',
			index: 1,
			logprobs: 'info',
		})

		ok(choice.delta instanceof ChatDelta)
		strictEqual(choice.delta.content, 'Hello')
		strictEqual(choice.finish_reason, 'stop')
		strictEqual(choice.index, 1)
		strictEqual(choice.logprobs, 'info')
	})

	it('should use static from correctly', () => {
		const data = { delta: { content: 'Test' }, index: 5 }
		const a = ChatChoice.from(data)
		const b = ChatChoice.from(a)

		ok(a instanceof ChatChoice)
		strictEqual(b, a) // same instance
	})
})
