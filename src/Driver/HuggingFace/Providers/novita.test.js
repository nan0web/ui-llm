import { describe, it } from 'node:test'
import { deepEqual } from 'node:assert'
import novita from './novita.js'

describe('novita provider', () => {
	it('should have name and url', () => {
		deepEqual(novita.name, 'novita')
		deepEqual(typeof novita.url, 'string')
	})

	it('should have models array', () => {
		deepEqual(Array.isArray(novita.models), true)
	})

	it('should have models with Model instances and prices', () => {
		for (const model of novita.models) {
			deepEqual(typeof model.name, 'string')
			deepEqual(typeof model.prices, 'object')
			deepEqual(typeof model.prices.input, 'number')
			deepEqual(typeof model.prices.output, 'number')
		}
	})

	it('should parse prices correctly', () => {
		const models = novita.models
		// @ts-ignore
		const model = models.find((m) => m.is('DeepSeek-V3-0324'))
		deepEqual(model !== undefined, true)
		deepEqual(model.prices.input, 0.28)
		deepEqual(model.prices.output, 1.14)
	})
})
