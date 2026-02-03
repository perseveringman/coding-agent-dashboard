import { z } from 'zod';

export const AnalysisSchema = z.object({
  score: z.number().min(0).max(10).describe("Overall quality score of the prompt from 0-10"),
  detailScore: z.number().min(0).max(10).describe("Score for level of detail/specificity"),
  contextScore: z.number().min(0).max(10).describe("Score for provided context adequacy"),
  hasContext: z.boolean().describe("Whether the prompt provides sufficient context"),
  suggestions: z.array(z.string()).describe("List of 3-5 specific, actionable improvements"),
  proTip: z.string().describe("A master-level pro tip related to this specific type of request"),
  critique: z.string().describe("A brief, friendly critique explaining the score"),
});

export type AnalysisResult = z.infer<typeof AnalysisSchema>;

export interface ModelConfig {
  id: string;
  name: string;
  provider: 'openai' | 'anthropic' | 'google' | 'openrouter';
  envKey: string;
}

export const AVAILABLE_MODELS: ModelConfig[] = [
  { 
    id: 'gpt-4o', 
    name: 'GPT-4o (OpenAI)', 
    provider: 'openai',
    envKey: 'OPENAI_API_KEY'
  },
  { 
    id: 'claude-3-5-sonnet-latest', 
    name: 'Claude 3.5 Sonnet', 
    provider: 'anthropic',
    envKey: 'ANTHROPIC_API_KEY'
  },
  { 
    id: 'gemini-1.5-pro-latest', 
    name: 'Gemini 1.5 Pro', 
    provider: 'google',
    envKey: 'GOOGLE_GENERATIVE_AI_API_KEY'
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    provider: 'google',
    envKey: 'GOOGLE_GENERATIVE_AI_API_KEY'
  },
  {
    id: 'deepseek/deepseek-r1',
    name: 'DeepSeek R1 (OpenRouter)',
    provider: 'openrouter',
    envKey: 'OPENROUTER_API_KEY'
  },
  {
    id: 'anthropic/claude-3.5-sonnet',
    name: 'Claude 3.5 Sonnet (OpenRouter)',
    provider: 'openrouter',
    envKey: 'OPENROUTER_API_KEY'
  }
];
