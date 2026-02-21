import ChatDriver from './Driver.js'
import CerebrasDriver from './Cerebras/index.js'
import HuggingFaceDriver from './HuggingFace/HuggingFaceDriver.js'
import OpenAIDriver from './OpenAI/OpenAIDriver.js'
import GeminiDriver from './Google/GeminiDriver.js'

/**
 * Main chat drivers collection
 */
ChatDriver.DRIVERS = {
	CerebrasDriver,
	HuggingFaceDriver,
	OpenAIDriver,
	GeminiDriver,
}

export default ChatDriver
