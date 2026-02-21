import Model from '../../Model/Model.js'

export const Gemini15Flash = new Model({
	name: 'gemini-1.5-flash',
	context: { window: 1_048_576, output: 8192 },
})

export const Gemini25Flash = new Model({
	name: 'gemini-2.5-flash',
	context: { window: 1_048_576, output: 8192 },
})

export const Gemini25Pro = new Model({
	name: 'gemini-2.5-pro',
	context: { window: 2_097_152, output: 8192 },
})

export default {
	'gemini-1.5-flash': Gemini15Flash,
	'gemini-2.5-flash': Gemini25Flash,
	'gemini-2.5-pro': Gemini25Pro,
}
