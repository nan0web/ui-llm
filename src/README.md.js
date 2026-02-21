import { describe, it, before, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import FS from '@nan0web/db-fs'
import { NoConsole } from '@nan0web/log'
import { DatasetParser, DocsParser, runSpawn } from '@nan0web/test'
import {
	LLiMoSession,
	LLiMoMessage,
	LLiMoResponse,
	LLiMoDriver,
	LLiMoContact,
	Model,
	CliChat,
} from './index.js'

const fs = new FS()
let pkg

before(async () => {
	pkg = await fs.loadDocument('package.json', {})
})

let console = new NoConsole()

beforeEach(() => {
	console = new NoConsole()
})

function docs() {
	/**
	 * @docs
	 * # @nan0web/ui-llm 🧠
	 *
	 * LLM Protocol layer for NanoWeb. Sessions, Drivers, Models, Streaming.
	 *
	 * <!-- %PACKAGE_STATUS% -->
	 *
	 * ## Architecture
	 *
	 * ### Core Exports
	 *
	 * - `LLiMoSession` — manages a conversation session with an LLM
	 * - `LLiMoMessage` — message format (role, content, metadata)
	 * - `LLiMoResponse` — structured response from LLM
	 * - `LLiMoDriver` — provider-specific driver (Cerebras, HuggingFace, OpenAI, Google)
	 * - `LLiMoContact` — contact information for LLM endpoint
	 * - `Model` — model metadata and capabilities
	 * - `CliChat` — CLI chat abstraction
	 *
	 * ## Philosophy: Chat as the Universal Base
	 *
	 * In the **One Logic — Many UI** strategy, the Chat/LLM interface serves as the primary abstraction for all sequential interactions.
	 *
	 * - **Voice** is simply a Chat where text is transported via audio (STT/TTS)
	 * - **Forms** are decomposed into a sequence of Chat messages (Input → Reply → Validation → Next)
	 *
	 * ### Component Mapping (CLI → LLM)
	 *
	 * | CLI Component             | LLM Translation                                           |
	 * | :------------------------ | :-------------------------------------------------------- |
	 * | **Select / Autocomplete** | Choice buttons, numbered list, or natural language intent |
	 * | **Confirm**               | Yes/No quick replies                                      |
	 * | **Tree / Navigation**     | Drill-down messages or breadcrumb-labeled options         |
	 * | **Table**                 | Paginated lists or summarized data cards                  |
	 * | **Alert / Toast**         | System notification messages with level-based styling     |
	 *
	 * ## Installation
	 */
	it('How to install with npm?', () => {
		/**
		 * ```bash
		 * npm install @nan0web/ui-llm
		 * ```
		 */
		assert.equal(pkg.name, '@nan0web/ui-llm')
	})

	/**
	 * @docs
	 */
	it('How to install with pnpm?', () => {
		/**
		 * ```bash
		 * pnpm add @nan0web/ui-llm
		 * ```
		 */
		assert.equal(pkg.name, '@nan0web/ui-llm')
	})

	/**
	 * @docs
	 * ## Usage
	 *
	 * ### Session
	 *
	 * Session manages the chat sequence.
	 */
	it('How to create a LLiMoSession instance?', () => {
		//import { LLiMoSession } from '@nan0web/ui-llm'
		const session = new LLiMoSession()
		console.info(typeof session) // 'object'
		assert.deepStrictEqual(console.output(), [['info', 'object']])
	})

	/**
	 * @docs
	 * ## Java•Script
	 */
	it('Uses `d.ts` files for autocompletion', () => {
		assert.equal(pkg.types, './types/index.d.ts')
	})

	/**
	 * @docs
	 * ## API
	 */
	it('All exported classes should pass basic test to ensure API examples work', () => {
		assert.ok(LLiMoSession)
		assert.ok(LLiMoMessage)
		assert.ok(LLiMoResponse)
		assert.ok(LLiMoDriver)
		assert.ok(LLiMoContact)
		assert.ok(Model)
		assert.ok(CliChat)
	})

	/**
	 * @docs
	 * ## Contributing
	 */
	it('How to contribute? - [check here]($pkgURL/blob/main/CONTRIBUTING.md)', async () => {
		assert.ok(pkg)
		const text = await fs.loadDocument('CONTRIBUTING.md')
		const str = String(text)
		assert.ok(str.includes('# Contributing'))
	})

	/**
	 * @docs
	 * ## License
	 */
	it('How to license? - [ISC LICENSE]($pkgURL/blob/main/LICENSE) file.', async () => {
		assert.ok(pkg)
		/** @docs */
		const text = await fs.loadDocument('LICENSE')
		assert.ok(String(text).includes('ISC'))
	})
}

describe('README.md testing', docs)

describe('Rendering README.md', async () => {
	const parser = new DocsParser()
	const text = String(parser.decode(docs))
	await fs.saveDocument('README.md', text)

	const dataset = DatasetParser.parse(text, pkg.name)
	await fs.saveDocument('.datasets/README.dataset.jsonl', dataset)

	it(`document is rendered [${Intl.NumberFormat('en-US').format(Buffer.byteLength(text))}b]`, async () => {
		const saved = await fs.loadDocument('README.md')
		assert.ok(saved.includes('## License'), 'README was not generated')
	})
})
