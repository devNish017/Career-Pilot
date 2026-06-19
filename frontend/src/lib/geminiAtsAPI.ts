export {
  scoreResumeWithGroqAPI,
  groqResponseToAnalysisFormat
} from './groqAtsAPI';

export type { GroqAtsResponse } from './groqAtsAPI';

export type { GroqAtsResponse as GeminiAtsResponse } from './groqAtsAPI';
export { scoreResumeWithGroqAPI as scoreResumeWithGeminiAPI } from './groqAtsAPI';
export { groqResponseToAnalysisFormat as geminiResponseToAnalysisFormat } from './groqAtsAPI';
