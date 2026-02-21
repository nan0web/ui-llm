// @ts-nocheck
// @nan0web/ui-llm/src/LLMAdapter.js
import BaseInputAdapter from '@nan0web/ui/core/InputAdapter.js'
import { InputMessage } from '@nan0web/ui/core/Message.js'

/**
 * Адаптер, що використовує LLM для розпізнавання команд
 */
class LLMInputAdapter extends BaseInputAdapter {
	/**
	 * @param {Object} options - Параметри адаптера
	 * @param {function} options.generateFunction - Функція для генерації відповідей LLM
	 * @param {string} [options.language="ua"] - Мова інтерфейсу
	 */
	constructor({ generateFunction, language = 'ua' }) {
		super()
		this.generateFunction = generateFunction
		this.language = language
		this.awaitingResponse = false
		this.contextMessages = []
	}

	/**
	 * Надсилає повідомлення до LLM та повертає відповідь як OutputMessage
	 */
	async sendMessage(message) {
		this.awaitingResponse = true

		// Додаємо до контексту
		this.contextMessages.push({ role: 'user', content: message })

		// Показуємо прогрес
		this.emit(
			'output',
			OutputMessage.from({
				content: ['Processing...'],
				metadata: { elementType: 'progress', progress: 0.3 },
			}),
		)

		try {
			// Викликаємо LLM
			const response = await this.generateFunction(
				[...this.contextMessages],
				this._getSystemPrompt(),
			)

			// Додаємо до контексту
			this.contextMessages.push({ role: 'assistant', content: response })

			// Повертаємо відповідь
			this.emit(
				'output',
				OutputMessage.from({
					content: [response],
					metadata: { elementType: 'text' },
				}),
			)

			// Аналізуємо відповідь для можливих команд
			const command = await this._parseCommand(response)
			if (command) {
				// Автоматично виконуємо команду
				this.emit(
					'input',
					InputMessage.from({
						value: command.value,
						action: command.action,
						elementType: 'command',
					}),
				)
			}

			return response
		} catch (error) {
			this.emit(
				'output',
				OutputMessage.from({
					content: [`Error: ${error.message}`],
					isError: true,
					metadata: { elementType: 'text' },
				}),
			)
			throw error
		} finally {
			this.awaitingResponse = false
		}
	}

	/**
	 * Розпізнає команду з тексту за допомогою LLM
	 */
	async _parseCommand(text) {
		const prompt = `
      Analyze the following user message and extract any actionable commands:

      Message: "${text}"

      Possible commands:
      - "покажи мене вітання" -> { action: "show", value: "welcome" }
      - "зміни тему на темну" -> { action: "set", value: "theme:dark" }
      - "знайди файли за ім'ям *.js" -> { action: "search", value: "*.js" }

      Respond ONLY with a JSON object like { "action": "...", "value": "..." } or null if no command detected.
      Use ${this.language === 'ua' ? 'Ukrainian' : 'English'} language for interpretation.
    `

		try {
			const result = await this.generateFunction(
				[{ role: 'user', content: prompt }],
				this._getSystemPrompt(),
			)

			try {
				return JSON.parse(result.trim())
			} catch (e) {
				return null
			}
		} catch (error) {
			console.error('Command parsing error:', error)
			return null
		}
	}

	/**
	 * Повертає системний промпт для LLM
	 */
	_getSystemPrompt() {
		return `
      You are a UI command interpreter assistant for a multi-interface application.
      Analyze user messages and convert them to appropriate commands for the system.
      The user interface is using ${this.language === 'ua' ? 'Ukrainian' : 'English'}.
      When user asks questions that require application commands, respond with the JSON command structure.
      For general conversation or greetings, return the appropriate UI message.
    `
	}
}

export default LLMInputAdapter
