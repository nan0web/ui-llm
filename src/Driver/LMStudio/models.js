import Model from '../../Model/Model.js'

const models = {
	'local-model': Model.from({
		name: 'local-model',
		prices: { i: 0, o: 0, speed: 1 },
		input: ['text'],
		output: ['text'],
		context: { window: 4096, output: 1024 },
	}),
}

export default models
