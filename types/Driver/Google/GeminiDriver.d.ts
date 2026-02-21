export default GeminiDriver;
/**
 * Driver for Google Gemini API via official OpenAI Node SDK compatibility layer
 */
declare class GeminiDriver extends OpenAIDriver {
    getModel(modelId: any): any;
}
import OpenAIDriver from '../OpenAI/OpenAIDriver.js';
