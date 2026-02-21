import { describe, it } from 'node:test'
import { ok, deepEqual } from 'node:assert'
import StreamEmitEndContext from './EmitEndContext.js'
import StreamOptions from './Options.js'
import Response from '../LLiMoResponse.js'

describe('StreamEmitEndContext', () => {
	it('should create empty instance', () => {
		const context = new StreamEmitEndContext()
		ok(context instanceof StreamEmitEndContext)
		ok(context.options instanceof StreamOptions)
		deepEqual(context.chunks, [])
		deepEqual(context.answer, [])
		deepEqual(context.thoughts, [])
	})

	it('should create from props', () => {
		const props = {
			chatId: 'end-context',
			startedAt: 1_751_365_427_287,
			options: new StreamOptions({ model: 'test-model' }),
			chunks: [{}],
			answer: [{}],
			thoughts: [{}],
			response: new Response({ status: 200 }),
		}
		const context = new StreamEmitEndContext(props)

		ok(context.options instanceof StreamOptions)
		ok(context.response instanceof Response)
	})
})
