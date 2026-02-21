import crypto from 'node:crypto'
import fetch from '@nan0web/http-node'
import DB, { Data } from '@nan0web/db'
import { to } from '@nan0web/types'
import { encode } from 'gpt-tokenizer'
import Model from '../Model/Model.js'
import LLiMoResponse from '../LLiMoResponse.js'
import Event from '@nan0web/event/oop'
import { readValueOrFile } from 'nanoweb-fs'
import ChatMessage from '../LLiMoMessage.js'
import DriverOptions from './Options.js'

import Usage from '../Usage.js'
import ChatChunk from '../Stream/Chunk.js'
import StreamOptions from '../Stream/Options.js'
import StreamEmitStartContext from '../Stream/EmitStartContext.js'
import StreamEmitDataContext from '../Stream/EmitDataContext.js'
import StreamEmitEndContext from '../Stream/EmitEndContext.js'
import StreamLog from '../Stream/Log.js'

/**
 * Base class for chat drivers
 */
class LLiMoDriver extends Event {
	static MODELS = {}
	static PROVIDERS = {}
	static DRIVERS = {}
	static DEFAULT_MODEL = ''
	static DEFAULT_ENDPOINT = ''
	static DEFAULT_MAX_TOKENS = 65_536
	static LOG_STREAM_INTERVAL = 3000
	static IGNORE_AUTH = false
	static Prompt = ChatMessage
	static Response = LLiMoResponse
	static DB = DB
	/**
	 * @type {object}
	 * @deprecated
	 */
	config
	/** @type {object} */
	auth
	/** @type {Model} */
	model
	/** @type {DB} */
	db
	/** @type {DriverOptions & { provider?: string }} */
	options
	/** @type {string | undefined} */
	name
	/** @type {string | undefined} */
	root

	/**
	 * Creates driver instance
	 * @param {object} props
	 * @param {object} [props.auth={}] Auth config.
	 * @param {Model} props.model Model
	 * @param {DB} props.db Database
	 * @param {string} [props.name] Name
	 * @param {string} [props.root] Root
	 * @param {object} [props.options] Default options
	 */
	constructor(props) {
		super()
		const { auth = {}, model, db, options = {}, name, root } = props
		this.auth = auth
		this.model = model
		this.db = db
		this.options = options
		this.name = name
		this.root = root
	}

	get DEFAULT_ENDPOINT() {
		return /** @type {typeof LLiMoDriver} */ (this.constructor).DEFAULT_ENDPOINT
	}

	get DEFAULT_MAX_TOKENS() {
		return /** @type {typeof LLiMoDriver} */ (this.constructor).DEFAULT_MAX_TOKENS
	}

	get DEFAULT_MODEL() {
		return /** @type {typeof LLiMoDriver} */ (this.constructor).DEFAULT_MODEL
	}

	get LOG_STREAM_INTERVAL() {
		return /** @type {typeof LLiMoDriver} */ (this.constructor).LOG_STREAM_INTERVAL
	}

	get MODELS() {
		return /** @type {typeof LLiMoDriver} */ (this.constructor).MODELS
	}

	get Response() {
		return /** @type {typeof LLiMoDriver} */ (this.constructor).Response
	}

	toPublic() {
		const { auth, ...rest } = this.config || {}
		return { ...rest }
	}

	toString() {
		if (this.options?.provider) {
			return this.constructor.name + '.' + this.options.provider
		}
		return this.constructor.name
	}

	requireModel() {
		if (!this.model) {
			throw new Error('Model is not set')
		}
	}

	/**
	 * @todo write tests to be sure the events are triggered only once, without duplicates.
	 */
	requireEvents(prefix = '', off = false) {
		let lastSave = 0
		const suffix = '.' + (prefix ? prefix.replaceAll('.', '') : 'stream')
		const saveLog = async (log, useTimer = false) => {
			if (!this.db) return false
			const allowed = !useTimer || Date.now() - lastSave > this.LOG_STREAM_INTERVAL
			if (allowed) {
				await this.db.set(log.uri + suffix + '.json', to(Object)(log))
				await this.db.push()
				lastSave = Date.now()
			}
			return true
		}
		const onStart = async (log) => {
			this.emit('started', log)
			if (prefix) {
				this.emit(prefix + '.started', log)
			}
			await saveLog(log)
		}
		const onData = async (log) => {
			this.emit('received', log)
			if (prefix) {
				this.emit(prefix + '.received', log)
			}
			await saveLog(log, true)
		}
		const onEnd = async (log) => {
			this.emit('ended', log)
			if (prefix) {
				this.emit(prefix + '.ended', log)
			}
			await saveLog(log)
		}
		if (off) {
			this.off('start', onStart)
			this.off('data', onData)
			this.off('end', onEnd)
			return
		}
		this.on('start', onStart)
		this.on('data', onData)
		this.on('end', onEnd)
	}

	/**
	 * Initializes the driver
	 * @returns {Promise<void>}
	 */
	async init() {
		this.model = /** @type {Model} */ (this.getModel(this.name || this.DEFAULT_MODEL))
		if (this.auth) {
			const entries = []
			for (const [key, value] of Object.entries(this.auth)) {
				const v = await this.readValueOrFile(value, this.root)
				entries.push([key, v])
			}
			this.auth = Object.fromEntries(entries)
		}
		return
	}

	async readValueOrFile(value, file) {
		return readValueOrFile(value, file)
	}

	/**
	 * Wrapper for fetch requests
	 * @param {string} url Request URL
	 * @param {object} req Request options
	 * @returns {Promise<*>} Fetch response
	 */
	async fetch(url, req) {
		return await fetch(url, req)
	}

	/**
	 * Generates unique ID for requests
	 * @returns {string} Unique ID
	 */
	static uniqueID() {
		const date = new Date().toISOString().replace(/[-:.]/g, '')
		const randomBytes = crypto.randomBytes(3).toString('hex')
		return `${date.slice(0, -1)}-${randomBytes}`
	}

	/**
	 * Gets model by name
	 * @param {string|Model} model - Model name
	 * @returns {Model|null} - Model instance
	 */
	getModel(model) {
		if (!model) return null
		if (model instanceof Model) {
			return Object.entries(this.MODELS)
				.map(([, m]) => m)
				.find((m) => m === model)
		}
		if (this.MODELS[model]) {
			return this.MODELS[model]
		}
		for (const entry of Object.values(this.MODELS)) {
			if (entry.name === model || entry.name.startsWith(model)) {
				return entry
			}
		}
		return null
	}

	/**
	 * @returns {Model[]}
	 */
	getModels() {
		return []
	}

	getRealModel() {
		return this.model.name ?? this.DEFAULT_MODEL
	}

	/**
	 * @param {StreamLog} log
	 */
	emitStreamStart(log) {
		this.emit('start', log)
	}
	/**
	 * @param {StreamLog} log
	 */
	emitStreamData(log) {
		this.emit('data', log)
	}
	/**
	 * @param {StreamLog} log
	 */
	emitStreamEnd(log) {
		this.emit('end', log)
	}

	/**
	 * @param {ChatChunk} chunk
	 * @param {ChatChunk[]} chunks
	 * @param {boolean} thinking
	 * @returns {boolean}
	 */
	isThinking(chunk, chunks = [], thinking = false) {
		if (!chunks.length && '<think>' === chunk.choices?.[0].delta.content) {
			thinking = true
		} else if (thinking && '</think>' === chunk.choices?.[0].delta.content) {
			thinking = false
		}
		return thinking
	}

	/**
	 * @param {ChatChunk} chunk
	 * @returns {boolean} True on success, false on failre.
	 */
	isThinkingToken(chunk) {
		return ['<think>', '</think>'].includes(chunk.choices?.[0].delta.content)
	}

	/**
	 * Completes prompt using LLM model
	 * @param {string|ChatMessage} prompt Input prompt
	 * @param {string|Model} model Model to use
	 * @param {object} [context={}] Context for events
	 * @returns {Promise<LLiMoResponse>} Response
	 */
	async complete(prompt, model, context = {}) {
		if ('string' === typeof model) {
			const found = this.getModel(model)
			if (!found) {
				throw new Error('Model not found: ' + model)
			}
			model = found
		}
		return this._complete(prompt, /** @type {Model} */ (model), context)
	}

	/**
	 * @param {Array<{ role: string, content: string }>} messages
	 * @returns {StreamOptions}
	 */
	getStreamOptions(messages) {
		return new StreamOptions({
			...to(Object)(this.options),
			model: this.getRealModel(),
			messages,
			stream: true,
		})
	}

	/**
	 * @param {ChatMessage} chat
	 * @param {Model} model
	 * @param {Function} onData
	 * @returns {Promise<LLiMoResponse>}
	 */
	async stream(chat, model, onData = (delta) => 1) {
		this.model = model
		this.requireModel()
		this.requireEvents('stream.')
		try {
			// @ts-ignore
			const promptArr = typeof chat.toArray === 'function' ? chat.toArray() : [chat]
			const messages = promptArr.flat().map((msg) => ({ role: msg.role, content: msg.content }))
			const options = this.getStreamOptions(messages)
			let usage = new Usage({
				prompt_tokens: chat.count,
				cached_tokens: chat.count,
				total_tokens: chat.count,
			})
			model.calc(usage)
			const start = new StreamEmitStartContext({ options, chat, usage })
			const log = new StreamLog({ start })
			this.emitStreamStart(log)
			/** @type {any} */
			const stream = await this.createChatCompletionStream(options)
			let content = '',
				thinking = false,
				startedAt = Date.now()
			const chunks = [],
				thoughts = [],
				answer = []
			for await (const ch of stream) {
				const chunk = new ChatChunk(ch)
				const delta = chunk.choices[0]?.delta.content
				thinking = this.isThinking(chunk, chunks, thinking)
				if (thinking) {
					thoughts.push(chunk)
				} else if (!this.isThinkingToken(chunk)) {
					answer.push(chunk)
				}
				chunks.push(chunk)
				if (delta) {
					content += delta
					onData?.(delta)
					const ctx = new StreamEmitDataContext({
						chunk,
						chunks,
						answer,
						thoughts,
						thinking,
						delta,
						options,
					})
					log.add(ctx)
					this.emitStreamData(log)
				}
			}
			const chunk = chunks[chunks.length - 1] ?? new ChatChunk()
			usage = new Usage({
				prompt_tokens: chat.count,
				completion_tokens: chunks.length,
				thoughts_tokens: thoughts.length,
				cached_tokens: chat.count,
				total_tokens: (chat.count || 0) + chunks.length + -1,
			})
			const response = this.Response.from({
				content,
				role: this.Response.ROLES.assistant,
				response_id: chunk.id,
				// @ts-ignore
				model: chunk.model,
				count: usage.completion_tokens,
				usage,
				// @ts-ignore
				finish_reason: chunk.finish_reason,
				complete: true,
				spentMs: Date.now() - startedAt,
				startedAt: new Date(startedAt),
			})
			// Assign model explicitly
			response.model = model

			log.end = new StreamEmitEndContext({ options, chunks, answer, thoughts, content, response })
			this.emitStreamEnd(log)
			return response
		} catch (err) {
			throw err
		} finally {
			this.requireEvents('stream.', true)
		}
	}

	/**
	 * Gets authorization headers
	 * @returns {object} Headers object
	 */
	_authHeader() {
		if (!this.auth?.apiKey) {
			return {}
		}
		return {
			Authorization: `Bearer ${this.auth.apiKey}`,
		}
	}

	/**
	 * Decodes prompt to Prompt instance
	 * @param {ChatMessage|function} prompt ChatMessage or function
	 * @returns {ChatMessage} Message instance
	 */
	_decodePrompt(prompt) {
		let ChatMessage = /** @type {typeof LLiMoDriver} */ (this.constructor).Prompt
		if ('function' === typeof prompt && !prompt.prototype) {
			prompt = prompt(this.model)
		}
		return ChatMessage.from(prompt)
	}

	/**
	 * Gets request options for API
	 * @param {ChatMessage|function} prompt ChatMessage or function
	 * @returns {object} Request options
	 */
	_request(prompt) {
		prompt = this._decodePrompt(prompt)
		return {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				...this._authHeader(),
			},
			body: JSON.stringify({
				model: this.model?.name || this.DEFAULT_MODEL,
				messages: /** @type {any} */ (prompt).toArray(),
			}),
		}
	}

	/**
	 * Gets chat completion endpoint URL
	 * @returns {string} Endpoint URL
	 */
	_chatCompletionEndpoint() {
		let endpoint = this.config?.chat?.endpoint
		if (endpoint) {
			return endpoint
		}
		return (
			String(this.config.endpoint ?? this.DEFAULT_ENDPOINT).replace(/\/+$/, '') +
			'/chat/completions'
		)
	}

	/**
	 * @param {StreamOptions} options
	 * @returns {Promise<any>}
	 */
	async createChatCompletionStream(options) {
		throw new Error('Abstract! Must be extended')
	}

	/**
	 * Prepares chat completion request
	 * @param {ChatMessage|function} prompt ChatMessage or function
	 * @returns {Promise<object>} Request options for fetch()
	 */
	async _chatCompletionRequest(prompt) {
		const endpoint = this._chatCompletionEndpoint()
		const data = await this.prepareRequest(prompt)
		return {
			endpoint,
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				...this._authHeader(),
			},
			body: JSON.stringify(data),
		}
	}

	/**
	 * Internal completion method
	 * @param {string|ChatMessage} prompt Input prompt
	 * @param {Model} model Model to use
	 * @param {object} [context={}] Context for events
	 * @returns {Promise<any>}
	 * @emits data {Object} On receiving data chunk
	 * @emits end {Response} On completion
	 * @emits error {Error} On error
	 */
	// @ts-ignore
	async _complete(prompt, model, context = {}) {
		const self = /** @type {typeof LLiMoDriver} */ (this.constructor)
		const id = self.uniqueID()
		const startedAt = Date.now()
		const eventData = { ...context, id, model, prompt, startedAt }

		this.emit('start', eventData)

		let i = 0
		const interval = setInterval(() => {
			this.emit('completeInterval', { ...eventData, i: i++ })
		}, 99)

		try {
			const { endpoint, ...rest } = await this._chatCompletionRequest(
				/** @type {ChatMessage|function} */ (prompt),
			)
			const res = await this.fetch(endpoint, rest)

			clearInterval(interval)

			if (!res.ok) {
				let errorData
				try {
					errorData = await res.json()
				} catch {
					errorData = await res.text()
				}
				const err = new Error(errorData?.error?.message || 'Unknown API error')
				this.emit('error', err)
				return Promise.reject(err)
			}

			let content = ''
			const Response = this.Response

			if (typeof res.body?.on === 'function') {
				res.body.on('data', (chunk) => {
					const chunkStr = chunk.toString()
					content += chunkStr
					this.emit('data', { ...eventData, chunk: chunkStr, content })
				})
				res.body.on('end', () => {
					const spentMs = Date.now() - startedAt
					const response = Response.from({
						content,
						role: 'assistant',
						spentMs,
						request_id: id,
						model,
					})
					this.emit('end', response)
					return context.resolve ? context.resolve(response) : null
				})
				res.body.on('error', (err) => {
					this.emit('error', err)
					return context.reject ? context.reject(err) : null
				})
			} else {
				const data = await this._parseChatCompletionResponse(res)
				const content = data?.choices?.[0]?.message?.content ?? ''
				const spentMs = Date.now() - startedAt
				const response = Response.from({
					content,
					role: 'assistant',
					spentMs,
					request_id: id,
					response_id: data?.id ?? '',
					usage: data.usage ?? {},
					model: data?.model ?? this.model?.name,
				})
				this.emit('end', response)
				return response
			}
		} catch (err) {
			clearInterval(interval)
			this.emit('error', err)
			return Promise.reject(err)
		}
	}

	/**
	 * Gets tokens for content
	 * @param {string} content Input content
	 * @returns {Promise<Array<number>>} Tokens
	 */
	async getTokens(content) {
		return encode(content)
	}

	/**
	 * Returns extra added tokens to remove from the max_tokens.
	 * Gpt-tokenizer throws an error if special tags included.
	 * @returns {Promise<array>} - The extra added tokens.
	 */
	async getAddedTokens() {
		return ['<' + '|start|' + '>', '<' + '|end|' + '>']
	}

	/**
	 * Returns the max_tokens value.
	 * @param {array|number} tokens The tokens array or its count.
	 */
	getMaxTokensOption(tokens = 0) {
		if (Array.isArray(tokens)) tokens = tokens.length
		const modelAny = /** @type {any} */ (this.model)
		const maxInput = this.config?.maxInput ?? modelAny?.maxInput
		const maxOutput = this.config?.maxOutput ?? modelAny?.output
		const maxTokens = this.config?.maxTokens ?? modelAny?.maxTokens
		if (maxInput && Math.abs(tokens) > maxInput) {
			const format = new Intl.NumberFormat('en-US').format
			throw new RangeError(
				`Tokens count ${format(tokens)} is greater than maxInput ${format(maxInput)}`,
			)
		}
		if (maxOutput) {
			return maxOutput - Math.abs(tokens)
		} else if (maxTokens) {
			return maxTokens - Math.abs(tokens)
		}
		return this.DEFAULT_MAX_TOKENS - Math.abs(tokens)
	}

	/**
	 * Returns the count of tokens in the prompt(s).
	 * @param {ChatMessage} prompt The prompt to weight.
	 * @returns {Promise<number>} The count of tokens, returns negative count in case of guessing,
	 *                            and positive if precise number is counted by LLM model.
	 */
	async getTokensCount(prompt) {
		// @ts-ignore
		const tokens = await this.getTokens(prompt.toString(true))
		return tokens.length
	}

	/**
	 * Deep merges multiple objects. Only objects are merged, other types are skipped.
	 * Priorty of merging: [0] <= [1] <= [2] <= [3], so [3] is the lowest in priority.
	 * @param {...Object} sources - The source objects to merge from.
	 * @returns {Object} The merged result
	 */
	merge(...sources) {
		let target = {}
		for (let i = sources.length - 1; i >= 0; i--) {
			let source = sources[i]
			if (Array.isArray(source) || 'object' !== typeof source || null === source) {
				source = {}
				this.emit('merge.error', { target, source, i, message: 'Source in not an Object' })
			}
			target = Data.merge(target, source)
		}
		return target
	}

	async prepareRequest(prompt, { max_tokens = null } = {}) {
		prompt = this._decodePrompt(prompt)
		const messages = Array.isArray(prompt)
			? prompt.map((msg) => ({ role: msg.role, content: msg.content }))
			: typeof prompt.toArray === 'function'
				? prompt.toArray()
				: [prompt]
		const options = new DriverOptions({
			max_tokens: Number(max_tokens ?? 0),
		})
		const defaultOpts = {
			...options,
			// @ts-ignore
			model: this.model?.name || this.constructor.DEFAULT_MODEL,
		}
		/** @type {number | null} */
		let resolvedMaxTokens = max_tokens
		if (null === max_tokens) {
			const tokens = await this.getTokensCount(prompt)
			resolvedMaxTokens = this.getMaxTokensOption(tokens)
		}
		const added = await this.getAddedTokens()
		const maxTokens = (resolvedMaxTokens || 0) - added.length
		const modelOpts =
			/** @type {any} */ (this.model)?.options?.toObject?.() ??
			/** @type {any} */ (this.model)?.options ??
			{}
		const configOpts = {
			...this.options,
		}
		const reqOpts = { max_tokens: maxTokens, messages }
		/** @note Priority = request, config, model, default */
		return this.merge(reqOpts, configOpts, modelOpts, defaultOpts)
	}

	/**
	 * Gets embeddings for text
	 * @param {string|string[]} text Input text or array
	 * @param {boolean} [averageVector=false] Return average vector
	 * @returns {Promise<number[][]>} Embeddings
	 */
	async getEmbeddings(text, averageVector = false) {
		let endpoint = this.config.embedder?.endpoint
		if (!endpoint) {
			const self = /** @type {typeof LLiMoDriver} */ (this.constructor)
			endpoint = this.config?.endpoint ?? self.DEFAULT_ENDPOINT
			if (endpoint) endpoint = `${endpoint.replace(/\/$/, '')}/embeddings`
		}
		if (!endpoint) throw new Error('No endpoint')
		text = Array.isArray(text) ? text : [text]
		const result = []
		for (const str of text) {
			const res = await this.fetch(endpoint, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					...this._authHeader(),
				},
				body: JSON.stringify({ input: [`search_query: ${str}`] }),
			})
			const data = await res.json()
			if (!data?.[0]?.embedding?.[0]) {
				throw new Error(data.error?.message || 'Invalid embedding response')
			}
			result.push(data[0].embedding[0])
		}
		return averageVector ? [this.average(result)] : result
	}

	/**
	 * Calculates average vector
	 * @param {Array<number[]>} vectors Input vectors
	 * @returns {number[]} Average vector
	 */
	average(vectors) {
		const length = vectors[0].length
		const sum = new Array(length).fill(0)

		for (const vec of vectors) {
			for (let i = 0; i < length; i++) {
				sum[i] += vec[i]
			}
		}

		return sum.map((val) => val / vectors.length)
	}

	/**
	 * Finds driver for model
	 * @param {string} model - Model name
	 * @param {string} driver - Config options, might have {driver}.
	 * @returns {typeof LLiMoDriver|null} Driver class
	 */
	static findDriver(model, driver) {
		const drivers = Object.values(this.DRIVERS)
		if (driver) {
			for (const Driver of drivers) {
				if ([driver, driver + 'Driver'].includes(Driver.name)) {
					return Driver
				}
			}
		}
		return null
	}

	/**
	 * @param {string} name - The driver name
	 * @returns {typeof LLiMoDriver|null} - LLiMoDriver class on success, null on
	 */
	static getDriver(name) {
		if (!name.endsWith('Driver')) name += 'Driver'
		return this.DRIVERS[name] ?? null
	}

	/**
	 * Extracts files from response
	 * @param {Response} response Response object
	 * @returns {object} Files dictionary
	 */
	extractFiles(response) {
		return this.readCodeResponse(/** @type {any} */ (response).content)
	}

	/**
	 * Reads code blocks from text
	 * @param {string} text Input text
	 * @returns {object} Files dictionary
	 */
	readCodeResponse(text) {
		let current,
			files = {}
		text.split('\n').forEach((row, i) => {
			if (current) {
				if (current.type) {
					if ('```' === row) {
						const { file, ...obj } = current
						files[file] = obj
						current = null
					} else {
						current.data += row + '\n'
					}
				} else {
					if (row.startsWith('```')) {
						current.type = row.slice(3)
					}
				}
			} else {
				if (row.startsWith('`') && row.endsWith('`:')) {
					current = { file: row.slice(1, -2), data: '', type: null }
				}
			}
		})
		return files
	}

	/**
	 * Parses completion response
	 * @param {object} res API response
	 * @param {object} [context={}] Context object
	 * @returns {Promise<object>} Parsed data
	 */
	async _parseChatCompletionResponse(res, context = {}) {
		if ('string' === typeof res) {
			return this._parseChatCompletionResponseText(res, context)
		}
		try {
			const data = await res.json()
			return data
		} catch (err) {
			const text = await res.text()
			return this._parseChatCompletionResponseText(text, context)
		}
	}

	/**
	 * Parses completion text
	 * @param {string} text Response text
	 * @param {object} [context={}] Context object
	 * @returns {object|null} Parsed data
	 */
	_parseChatCompletionResponseText(text, context = {}) {
		const needle = '\n\ndata: '
		let count = 0
		let pos = 0

		while ((pos = text.indexOf(needle, pos)) !== -1) {
			count++
			pos += needle.length
		}
		if (!count) {
			let str = text.trim()
			if (str.startsWith('data: ')) {
				str = str.slice(5).trim()
				if ('[DONE]' === str) {
					return null
				}
			}
			try {
				const data = JSON.parse(str)
				return data
			} catch {
				return null
			}
		}
		const rows = text.split('\n\n')
		context.first = null
		context.last = null
		let content = ''
		let result
		for (const row of rows) {
			const data = this._parseChatCompletionResponseText(row)
			if (null === data) continue
			if (null === context.first && data.created) {
				context.first = data.created
			}
			const chunk = data?.choices?.[0]?.delta?.content ?? null
			if ([null, undefined].includes(chunk)) {
				result = data
				context.last = data.created
			} else {
				content += chunk
			}
		}
		result.content = content
		if (result.id && !result.response_id) result.response_id = result.id
		return result
	}
}

export default LLiMoDriver
