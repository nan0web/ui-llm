import { describe, it } from 'node:test'
import { ok, strictEqual, deepEqual } from 'node:assert'
import StreamEmitDataContext from './EmitDataContext.js'
import StreamOptions from './Options.js'
import ChatChunk from './Chunk.js'

describe('StreamEmitDataContext', () => {
	it('should create empty instance', () => {
		const context = new StreamEmitDataContext()
		ok(context instanceof StreamEmitDataContext)
		ok(context.options instanceof StreamOptions)
		deepEqual(context.chunks, [])
		deepEqual(context.answer, [])
		deepEqual(context.thoughts, [])
	})

	it('should create from props', () => {
		const props = {
			chatId: 'test-context',
			startedAt: 1_751_365_427_287,
			options: new StreamOptions({ model: 'test-model' }),
			chunk: new ChatChunk({ id: 'chunk-1' }),
			chunks: [new ChatChunk({ id: 'chunk-1' }), new ChatChunk({ id: 'chunk-2' })],
			answer: [new ChatChunk({ id: 'answer-1' })],
			thoughts: [new ChatChunk({ id: 'thought-1' })],
			thinking: true,
			delta: 'some delta',
		}
		const context = new StreamEmitDataContext(props)

		strictEqual(context.chatId, 'test-context')
		strictEqual(context.startedAt, 1_751_365_427_287)
		ok(context.options instanceof StreamOptions)
		ok(context.chunk instanceof ChatChunk)
		ok(context.chunks[0] instanceof ChatChunk)
		ok(context.answer[0] instanceof ChatChunk)
		ok(context.thoughts[0] instanceof ChatChunk)
		strictEqual(context.thinking, true)
		strictEqual(context.delta, 'some delta')
	})
})
