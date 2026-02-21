import { describe, it } from 'node:test'
import assert from 'node:assert'
import { Data } from '@nan0web/db'
import Model from './Model.js'
import Usage from '../Usage.js'

const $default = {
	prices: { currency: 'USD', batchDiscount: 0.5 },
	features: {
		chatCompletions: true,
		assistants: true,
	},
}

const config = {
	'gpt-4.1': {
		prices: { i: 2.0, db: 0.5, o: 8.0, speed: 3 },
		// costIn: 2.00, costOut: 8.00, costCache: 0.50, speed: 3,
		input: ['text', 'image'],
		output: ['text'],
		context: { window: 1_047_576, output: 32_768, date: '2024-06-01', name: 'gpt-4.1-2025-04-14' },
	},
	'gpt-4.1-mini': {
		prices: { i: 0.4, db: 0.1, o: 1.6, speed: 4 },
		// costIn: 0.40, costOut: 1.60, costCache: 0.10, speed: 4,
		input: ['text', 'image'],
		output: ['text'],
		context: {
			window: 1_047_576,
			output: 32_768,
			date: '2024-06-01',
			name: 'gpt-4.1-mini-2025-04-14',
		},
	},
	'gpt-4.1-nano': {
		prices: { i: 0.1, db: 0.0025, o: 0.4, speed: 5 },
		// costIn: 0.10, costOut: 0.40, costCache: 0.0025, speed: 5,
		input: ['text', 'image'],
		output: ['text'],
		context: {
			window: 1_047_576,
			output: 32_768,
			date: '2024-06-01',
			name: 'gpt-4.1-nano-2025-04-14',
		},
	},
	'gpt-4.5-preview': {
		prices: { i: 75.0, db: 37.5, o: 150, speed: 3 },
		input: ['text', 'image'],
		output: ['text'],
		context: {
			window: 128_000,
			output: 16_384,
			date: '2023-10-01',
			name: 'gpt-4.5-preview-2025-02-27',
		},
	},
	'gpt-4o': {
		prices: { i: 2.5, db: 1.25, o: 10.0, speed: 3 },
		input: ['text', 'image'],
		output: ['text'],
		context: { window: 128_000, output: 16_384, date: '2023-10-01', name: 'gpt-4o-2024-08-06' },
	},
	'gpt-4o-mini': {
		prices: { i: 0.15, db: 0.0075, o: 0.6, speed: 4 },
		input: ['text', 'image'],
		output: ['text'],
		context: {
			window: 128_000,
			output: 16_384,
			date: '2023-10-01',
			name: 'gpt-4o-mini-2024-07-18',
		},
	},
	o3: {
		prices: { i: 2.0, db: 0.5, o: 8.0, speed: 1 },
		input: ['text', 'image'],
		output: ['text'],
		context: { window: 200_000, output: 100_000, date: '2024-06-01', name: 'o3-2025-04-16' },
	},
	'o3-pro': {
		prices: { i: 20.0, o: 80.0, speed: 1 },
		input: ['text', 'image'],
		output: ['text'],
		features: {
			chatCompletions: false,
			assistants: false,
		},
		context: { window: 200_000, output: 100_000, date: '2024-06-01', name: 'o3-pro-2025-06-10' },
	},
	'o3-mini': {
		prices: { i: 1.1, db: 0.55, o: 4.4, speed: 3 },
		input: ['text'],
		output: ['text'],
		context: { window: 200_000, output: 100_000, date: '2024-06-01', name: 'o3-mini-2025-01-31' },
	},
	o1: {
		prices: { i: 15.0, db: 7.5, o: 60, speed: 1 },
		input: ['text', 'image'],
		output: ['text'],
		context: { window: 200_000, output: 100_000, date: '2023-10-01', name: 'o1-2024-12-17' },
	},
	'o1-pro': {
		prices: { i: 150.0, o: 600, speed: 1 },
		input: ['text', 'image'],
		output: ['text'],
		context: { window: 200_000, output: 100_000, date: '2023-10-01', name: 'o1-pro-2025-03-19' },
	},
	'o1-mini': {
		prices: { i: 1.1, db: 0.55, o: 4.4, speed: 2 },
		input: ['text'],
		output: ['text'],
		context: { window: 128_000, output: 65_536, date: '2023-10-01', name: 'o1-mini-2024-09-12' },
	},
	'o4-mini': {
		prices: { i: 2.0, db: 0.5, o: 8.0, speed: 1 },
		input: ['text', 'image'],
		output: ['text'],
		context: { window: 200_000, output: 100_000, date: '2024-06-01', name: 'o4-mini-2025-04-16' },
	},
}
/** @type {Record<string, Model>} */
const models = Object.fromEntries(
	Object.entries(config).map(([name, props]) => [
		name,
		Model.from({ ...Data.merge($default, props), name }),
	]),
)

describe('Model', () => {
	const usage = Usage.from({
		prompt_tokens: 100,
		completion_tokens: 200,
		cached_tokens: 300,
	})
	for (const model of Object.values(models)) {
		const orig = config[model.name]
		it(`should load model ${model.name}`, () => {
			assert.ok(model)
			assert.strictEqual(model.context.window, orig.context.window)
			assert.strictEqual(model.context.output, orig.context.output)
			assert.strictEqual(model.context.input, orig.context.window - orig.context.output)
			assert.strictEqual(model.context.date, orig.context.date)
			assert.strictEqual(model.prices.input, orig.prices.i)
			assert.strictEqual(model.prices.output, orig.prices.o)
			assert.strictEqual(model.prices.speed, orig.prices.speed)
			assert.strictEqual(model.prices.batchDiscount, $default.prices.batchDiscount)
			assert.strictEqual(model.prices.currency, $default.prices.currency)
			assert.deepStrictEqual(model.input, orig.input)
			assert.deepStrictEqual(model.output, orig.output)
			assert.strictEqual(
				model.features.chatCompletions,
				orig.features?.chatCompletions ?? $default.features.chatCompletions,
			)
			assert.strictEqual(
				model.features.assistants,
				orig.features?.assistants ?? $default.features.assistants,
			)
			assert.strictEqual(
				String(model),
				[
					model.name,
					' ($',
					model.prices.input.toFixed(2),
					' $',
					model.prices.output.toFixed(2),
					' 1MT)',
				].join(''),
			)
			assert.strictEqual(
				model.calc(usage),
				(orig.prices.i * usage.prompt_tokens +
					(orig.prices.db ? orig.prices.db * usage.cached_tokens : 0) +
					orig.prices.o * usage.completion_tokens) /
					10 ** 6,
			)
		})
	}

	const fakePrices = { input: 5, output: 10, cache: 0 }
	const fakeContext = { window: 4096, output: 512 }
	const fakeFeatures = {}

	it('constructs and formats toString', () => {
		const model = new Model({
			name: 'gpt-test',
			provider: 'openai',
			prices: fakePrices,
			context: fakeContext,
			features: fakeFeatures,
			input: ['text', 'image', 'audio'],
			output: ['text'],
		})

		assert.strictEqual(model.name, 'gpt-test')
		assert.deepStrictEqual(model.input, ['text', 'image'])
		assert.deepStrictEqual(model.output, ['text'])
		assert.ok(model.toString().includes('@openai'))
	})

	it('calculates cost from Usage', () => {
		const model = new Model({
			name: 'test',
			prices: { input: 10, output: 20, cache: 5 },
			context: fakeContext,
			features: fakeFeatures,
		})
		const usage = new Usage()
		usage.prompt_tokens = 1000
		usage.completion_tokens = 500
		usage.cached_tokens = 300

		model.calc(usage)
		assert.strictEqual(usage.cost, (10 * 1000 + 20 * 500 + 5 * 300) / 1e6)
	})
})
