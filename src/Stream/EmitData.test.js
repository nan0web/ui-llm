import { describe, it } from 'node:test'
import { strictEqual, ok } from 'node:assert'
import ChatEmitData from './EmitData.js'

describe('ChatEmitData', () => {
	it('should create empty instance', () => {
		const data = new ChatEmitData()
		ok(data instanceof ChatEmitData)
	})

	it('should create from props', () => {
		const props = {
			chatId: 'test-chat-id',
			startedAt: 1_751_365_427_287,
		}
		const data = new ChatEmitData(props)
		strictEqual(data.chatId, 'test-chat-id')
		strictEqual(data.startedAt, 1_751_365_427_287)
	})

	it('should use static from correctly', () => {
		const props = { chatId: 'another-id', startedAt: 1_751_365_428_000 }
		const a = ChatEmitData.from(props)
		const b = ChatEmitData.from(a)

		ok(a instanceof ChatEmitData)
		strictEqual(b, a) // same instance
	})
})
