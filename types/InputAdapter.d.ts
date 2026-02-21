export default LLMInputAdapter;
/**
 * Адаптер, що використовує LLM для розпізнавання команд
 */
declare class LLMInputAdapter {
    /**
     * @param {Object} options - Параметри адаптера
     * @param {function} options.generateFunction - Функція для генерації відповідей LLM
     * @param {string} [options.language="ua"] - Мова інтерфейсу
     */
    constructor({ generateFunction, language }: {
        generateFunction: Function;
        language?: string | undefined;
    });
    generateFunction: Function;
    language: string;
    awaitingResponse: boolean;
    contextMessages: any[];
    /**
     * Надсилає повідомлення до LLM та повертає відповідь як OutputMessage
     */
    sendMessage(message: any): Promise<any>;
    /**
     * Розпізнає команду з тексту за допомогою LLM
     */
    _parseCommand(text: any): Promise<any>;
    /**
     * Повертає системний промпт для LLM
     */
    _getSystemPrompt(): string;
}
