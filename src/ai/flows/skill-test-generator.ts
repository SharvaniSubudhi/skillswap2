'use server';

/**
 * @fileOverview AI agent that generates a multiple-choice quiz to verify a user's skill.
 *
 * - generateSkillTest - A function that generates a 10-question multiple-choice quiz.
 * - SkillTestInput - The input type for the generateSkillTest function.
 * - SkillTestOutput - The return type for the generateSkillTest function.
 */

import { ai } from '@/ai/genkit';
import {
  SkillTestInputSchema,
  type SkillTestInput,
  SkillTestOutputSchema,
  type SkillTestOutput,
} from '@/lib/types';


export async function generateSkillTest(
  input: SkillTestInput
): Promise<SkillTestOutput> {
  return skillTestFlow(input);
}


const skillTestPrompt = ai.definePrompt({
  name: 'skillTestPrompt',
  input: { schema: SkillTestInputSchema },
  output: { schema: SkillTestOutputSchema },
  prompt: `You are an expert technical assessor. Your task is to generate a 10-question multiple-choice quiz to verify a user's proficiency in a specific skill at a given level.

Skill: {{{skill}}}
Proficiency Level: {{{level}}}

Instructions:
1.  Generate exactly 10 multiple-choice questions.
2.  Each question must have exactly 4 options.
3.  Exactly one option for each question must be correct (isCorrect: true).
4.  The other three options must be incorrect (isCorrect: false).
5.  The questions should be challenging and relevant to the specified skill and proficiency level.

Do not include any introductory text or explanations in your response. Provide only the JSON object.
`,
});


const skillTestFlow = ai.defineFlow(
  {
    name: 'skillTestFlow',
    inputSchema: SkillTestInputSchema,
    outputSchema: SkillTestOutputSchema,
  },
  async (input) => {
    try {
      const {output} = await skillTestPrompt(input);
      return output!;
    } catch (error) {
      console.error('AI skill test generation failed:', error);
      // Re-throw a more generic error to be handled by the client.
      throw new Error('Failed to generate skill test. The AI service may be temporarily unavailable.');
    }
  }
);
