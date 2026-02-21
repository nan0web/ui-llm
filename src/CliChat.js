import { AI } from '@nan0web/ai'

/**
 * Generic CLI Chat handler for nan•web applications.
 * Connects a declarative API to an AI-powered dialogue.
 */
/**
 * @deprecated Use CLI components from @nan0web/ui-cli or apps going forward. This violates pure architecture.
 */
export class CliChat {
	/**
	 * @param {Object} adapter - CLI InputAdapter
	 * @param {Object} props
	 * @param {import('@nan0web/ai').AI} [props.ai]
	 * @param {Object} props.api - Declarative API with schema and execute
	 * @param {any} props.context - Data context for execution (e.g. allBranches)
	 * @param {string} props.systemPrompt - Role and instructions
	 * @param {string} [props.welcomeMessage]
	 * @param {Function} [props.onToolCall] - Hook to notify UI about tool calls
	 * @param {Function} [props.formatter] - Function to format tool results for UI
	 */
	constructor(adapter, props) {
		this.adapter = adapter
		this.ai = props.ai || new AI()
		this.api = props.api
		this.context = props.context
		this.systemPrompt = props.systemPrompt
		this.welcomeMessage = props.welcomeMessage || 'How can I help you today?'
		this.onToolCall = props.onToolCall
		this.formatter = props.formatter
		this.messages = []
	}

	/**
	 * Convert declarative API schema to AI tools
	 */
	_getTools() {
		const tools = {}
		if (!this.api || !this.api.schema) return tools

		for (const [name, schema] of Object.entries(this.api.schema)) {
			tools[name] = {
				description: schema.description,
				// For real use, consider converting schema.params to Zod
				// but here we can pass it as a simple object description
				parameters: {
					type: 'object',
					properties: schema.params || {},
				},
				execute: async (params) => {
					this.onToolCall?.(name, params)
					return await this.api.execute(name, params, this.context)
				},
			}
		}
		return tools
	}

	async run() {
		if (this.welcomeMessage) {
			this.adapter.log(`\n🤖 ${this.welcomeMessage}`)
		}

		while (true) {
			const res = await this.adapter.ask('\n👤')
			const prompt = typeof res === 'string' ? res : res?.value

			if (!prompt || prompt.toLowerCase() === 'exit' || prompt.toLowerCase() === 'вихід') break

			this.messages.push({ role: 'user', content: prompt })
			this.adapter.log('')

			try {
				const model = this.ai.selectedModel || (await this.ai.ensureModel(null, 100))
				const tools = this._getTools()

				const { text, usage } = await this.ai.generateText(model, this.messages, {
					system: this.systemPrompt,
					tools,
					maxSteps: 5,
				})

				this.adapter.log(`\n🤖 ${text}`)
				this.messages.push({ role: 'assistant', content: text })
			} catch (error) {
				const err = /** @type {Error} */ (error)
				this.adapter.log(`\n❌ Error: ${err.message}`)
				console.error(err)
			}
		}
	}
}
