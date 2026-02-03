'use server';

import { generateObject } from 'ai';
import { getModel } from '@/lib/ai/factory';
import { AnalysisSchema, AnalysisResult, ModelConfig } from '@/lib/ai/schema';

export async function analyzePrompt(
  prompt: string, 
  modelConfig: ModelConfig,
  apiKeys: Record<string, string> = {}
): Promise<{ success: boolean; data?: AnalysisResult; error?: string }> {
  try {
    const model = getModel(modelConfig, apiKeys);

    const result = await generateObject({
      model,
      schema: AnalysisSchema,
      prompt: `
        You are an expert AI Coding Coach. Analyze the user's prompt for quality, clarity, and effectiveness.
        
        User Prompt:
        "${prompt}"
        
        Provide a structured critique.
        - Score it fairly (0-10).
        - If the prompt is vague, suggest adding constraints.
        - If it's missing context, point that out.
        - Give a specific "Pro Tip" for this kind of coding task.
        - The user speaks Chinese, so please provide the suggestions and critique in Simplified Chinese (zh-CN).
      `,
    });

    return { success: true, data: result.object };
  } catch (error: any) {
    console.error("AI Analysis Failed:", error);
    return { 
      success: false, 
      error: error.message || "Failed to analyze prompt. Please check your API keys." 
    };
  }
}
