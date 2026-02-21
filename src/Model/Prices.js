import { ObjectWithAlias } from '@nan0web/types'

class ModelPrices extends ObjectWithAlias {
	static ALIAS = {
		i: 'input',
		o: 'output',
		db: 'cache',
	}
	static SAVE_FIRST_PROP = 'output'
	/** @type {number} */
	input
	/** @type {number} */
	output
	/** @type {number} */
	cache
	/** @type {number} */
	batchDiscount
	/** @type {number} */
	speed
	/** @type {string} */
	currency
	/**
	 * @param {object} data
	 * @param {number} [data.input]
	 * @param {number} [data.output]
	 * @param {number} [data.cache]
	 * @param {number} [data.batchDiscount]
	 * @param {number} [data.speed]
	 * @param {string} [data.currency]
	 */
	constructor(data = {}) {
		super()
		const {
			input = -1,
			output = -1,
			cache = 0,
			batchDiscount = 0,
			speed = 0,
			currency = 'USD',
		} = data
		this.input = Number(input)
		this.output = Number(output)
		this.cache = Number(cache)
		this.batchDiscount = Number(batchDiscount)
		this.speed = Number(speed)
		this.currency = String(currency)
	}
	get empty() {
		return this.input < 0 && this.output < 0
	}
	toString() {
		const format = new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: this.currency,
		}).format
		if (this.input === this.output) {
			return `${format(this.output)} 1MT`
		}
		return `(${format(this.input)} ${format(this.output)} 1MT)`
	}
	/**
	 * @param {*} input
	 * @returns {ModelPrices}
	 */
	static from(input = {}) {
		if (input instanceof ModelPrices) return input
		return new ModelPrices(super.from(input))
	}
}

export default ModelPrices
