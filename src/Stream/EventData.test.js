import { describe, it } from 'node:test'
import { ok, strictEqual } from 'node:assert'
import ChatEventData from './EventData.js'

describe('ChatEventData', () => {
	it('should create empty instance', () => {
		const eventData = new ChatEventData()
		ok(eventData instanceof ChatEventData)
	})

	it('should transfuse empty instance', () => {
		const eventData = ChatEventData.from()
		ok(eventData instanceof ChatEventData)
	})

	it('should create from props', () => {
		const props = {
			id: 'event-test-id',
			startedAt: 1_751_365_427_287,
			model: 'gpt-4.1-nano',
			created: 1_751_365_430,
			object: 'chat.completion.chunk',
			service_tier: 'default',
			system_fingerprint: 'fp_38343a2f8f',
		}
		const eventData = new ChatEventData(props)

		strictEqual(eventData.chatId, 'event-test-id')
		strictEqual(eventData.startedAt, 1_751_365_427_287)
		strictEqual(eventData.model, 'gpt-4.1-nano')
		strictEqual(eventData.created, 1_751_365_430)
		strictEqual(eventData.object, 'chat.completion.chunk')
		strictEqual(eventData.service_tier, 'default')
		strictEqual(eventData.system_fingerprint, 'fp_38343a2f8f')
	})

	it('should use static from correctly', () => {
		const props = {
			id: 'event-test-id-2',
			startedAt: 1_751_365_428_000,
		}
		const a = ChatEventData.from(props)
		const b = ChatEventData.from(a)

		ok(a instanceof ChatEventData)
		strictEqual(b, a) // same instance
	})
})
