import { describe, it } from 'node:test'
import { deepEqual } from 'node:assert'
import models from './models.js'
import Model from '../../Model/index.js'

describe('OpenAI Models', () => {
	it('should contain models with prices', () => {
		deepEqual(typeof models, 'object')
		deepEqual('gpt-4.1' in models, true)
		deepEqual(typeof models['gpt-4.1'].prices.input, 'number')
	})

	it('should create model correctly', () => {
		const data = [
			'o1-pro',
			{
				prices: { i: 150.0, o: 600, speed: 1 },
				input: ['text', 'image'],
				output: ['text'],
				context: { window: 200_000, output: 100_000, date: '2023-10-01' },
			},
		]
		const model = Model.from({ ...data[1], name: data[0] })
		deepEqual(model instanceof Model, true)
		deepEqual(model.name, 'o1-pro')
		deepEqual(model.prices, {
			input: 150.0,
			output: 600,
			speed: 1,
			batchDiscount: 0,
			cache: 0,
			currency: 'USD',
		})
		deepEqual(model.input, ['text', 'image'])
		deepEqual(model.output, ['text'])
		deepEqual(model.context, {
			window: 200_000,
			output: 100_000,
			date: '2023-10-01',
			input: 100_000,
			name: '',
		})
	})
})
