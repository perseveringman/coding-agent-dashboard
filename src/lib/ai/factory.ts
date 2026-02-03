import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { ModelConfig } from './schema';

export function getModel(config: ModelConfig, keys: Record<string, string> = {}) {
  // Prioritize keys passed from client (localStorage), fallback to env
  const apiKey = keys[config.envKey] || process.env[config.envKey];
  
  if (!apiKey) {
    throw new Error(`Missing API Key for ${config.name}. Please configure it in settings or .env.local (${config.envKey})`);
  }

  switch (config.provider) {
    case 'openai':
      const openai = createOpenAI({ apiKey });
      return openai(config.id);
    case 'anthropic':
      const anthropic = createAnthropic({ apiKey });
      return anthropic(config.id);
    case 'google':
      const google = createGoogleGenerativeAI({ apiKey });
      return google(config.id);
    case 'openrouter':
      const openrouter = createOpenAI({ 
        apiKey,
        baseURL: 'https://openrouter.ai/api/v1' 
      });
      return openrouter(config.id);
    default:
      // @ts-ignore
      throw new Error(`Provider ${config.provider} not implemented`);
  }
}
