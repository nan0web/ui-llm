import { describe, it } from 'node:test'
import { ok, strictEqual } from 'node:assert'
import StreamEmitStartContext from './EmitStartContext.js'
import StreamOptions from './Options.js'

describe('StreamEmitStartContext', () => {
	it('should create empty instance', () => {
		const context = new StreamEmitStartContext()
		ok(context instanceof StreamEmitStartContext)
		ok(context.options instanceof StreamOptions)
	})

	it('should create from props and generate uri', () => {
		const props = {
			chatId: 'start-context',
			startedAt: 1_751_365_427_287,
			options: new StreamOptions({
				model: 'test-model',
				messages: [{ role: 'user', content: 'hello' }],
				max_tokens: 1_000,
				temperature: 0.7,
				top_p: 0.9,
			}),
		}
		const context = new StreamEmitStartContext(props)

		// Test hash generation
		const hash = context.getHash()
		ok(hash.length === 6)

		// Test uri generation
		const uri = context.uri
		ok(uri.includes('test-model'))
		ok(uri.includes(hash))
	})
})
