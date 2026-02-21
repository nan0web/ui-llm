export default LMStudioDriver;
/**
 * Driver for LMStudio local server
 */
declare class LMStudioDriver extends ChatDriver {
    /** @type {any} */
    api: any;
    /**
     * @param {ChatMessage} prompt
     * @param {Model} model
     * @returns {Promise<Response>}
     */
    chat(prompt: ChatMessage, model: Model): Promise<Response>;
    getModel(modelId: any): any;
}
import ChatDriver from '../Driver.js';
import ChatMessage from '../../LLiMoMessage.js';
import Model from '../../Model/Model.js';
import Response from '../../LLiMoResponse.js';
