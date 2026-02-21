export default CerebrasDriver;
declare class CerebrasDriver extends OpenAIDriver {
    static MODELS: {
        [k: string]: import("../../index.js").Model;
    };
}
import OpenAIDriver from '../OpenAI/OpenAIDriver.js';
