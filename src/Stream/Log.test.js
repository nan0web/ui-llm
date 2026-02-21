import { describe, it } from 'node:test'
import { ok, strictEqual, deepEqual } from 'node:assert'
import StreamLog from './Log.js'
import StreamEmitStartContext from './EmitStartContext.js'
import StreamEmitDataContext from './EmitDataContext.js'
import StreamEmitEndContext from './EmitEndContext.js'

describe('StreamLog', () => {
	it('should create empty instance', () => {
		const log = new StreamLog()
		ok(log instanceof StreamLog)
		ok(log.start instanceof StreamEmitStartContext)
		deepEqual(log.data, [])
		ok(log.end instanceof StreamEmitEndContext)
	})

	it('should create from props', () => {
		const start = new StreamEmitStartContext({ chatId: 'start-test' })
		const data = [new StreamEmitDataContext({ chatId: 'data-test' })]
		const end = new StreamEmitEndContext({ chatId: 'end-test' })

		const log = new StreamLog({
			start,
			data,
			end,
			uri: 'test/uri',
		})

		strictEqual(log.start.chatId, 'start-test')
		strictEqual(log.data.length, 1)
		strictEqual(log.data[0].chatId, 'data-test')
		strictEqual(log.end.chatId, 'end-test')
		strictEqual(log.uri, 'test/uri')
	})

	it('should add data context', () => {
		const log = new StreamLog()
		const context = new StreamEmitDataContext({ chatId: 'new-data' })

		log.add(context)

		strictEqual(log.data.length, 1)
		strictEqual(log.data[0].chatId, 'new-data')
	})

	it('should convert to object', () => {
		const log = new StreamLog()
		const result = log.toObject()

		ok(typeof result === 'object')
		ok('start' in result)
		ok('data' in result)
		ok('response' in result)
	})
})
