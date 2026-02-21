import { describe, it } from 'node:test'
import { ok, strictEqual, deepEqual } from 'node:assert'
import StreamOptions from './Options.js'
import ChatMessage from '../LLiMoMessage.js'

describe('StreamOptions', () => {
	it('should create empty instance', () => {
		const options = new StreamOptions()
		ok(options instanceof StreamOptions)
	})

	it('should create from props', () => {
		const messages = [
			{ role: 'user', content: 'Hello' },
			{ role: 'assistant', content: 'Hi there!' },
		]

		const options = new StreamOptions({
			model: 'gpt-4.1-nano',
			messages,
			stream: true,
			temperature: 0.7,
			max_tokens: 1_000,
			top_p: 0.9,
		})

		strictEqual(options.model, 'gpt-4.1-nano')
		strictEqual(options.stream, true)
		strictEqual(options.temperature, 0.7)
		strictEqual(options.max_tokens, 1_000)
		strictEqual(options.top_p, 0.9)
		deepEqual(options.messages, messages)
	})

	it('should remove temperature for o1 models', () => {
		const options = new StreamOptions({
			model: 'o1',
			temperature: 0.5,
		})

		strictEqual(options.temperature, undefined)
	})

	it('should change system messages to user for o1-mini models', () => {
		const options = new StreamOptions({
			model: 'o1-mini',
			messages: [
				new ChatMessage({ role: ChatMessage.ROLES.system, content: 'System message' }),
				new ChatMessage({ role: ChatMessage.ROLES.user, content: 'User message' }),
			],
		})

		strictEqual(options.messages[0].role, ChatMessage.ROLES.user)
		strictEqual(options.messages[1].role, ChatMessage.ROLES.user)
	})

	it('should use static from correctly', () => {
		const props = { model: 'test-model' }
		const a = StreamOptions.from(props)
		const b = StreamOptions.from(a)

		ok(a instanceof StreamOptions)
		strictEqual(b, a) // same instance
	})
})
