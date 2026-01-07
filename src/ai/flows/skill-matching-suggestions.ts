'use server';

/**
 * @fileOverview AI agent that suggests skill matches between users.
 *
 * - suggestSkillMatches - A function that suggests skill matches based on a user's skillsToLearn and other users' verifiedSkills.
 * - SkillMatchingInput - The input type for the suggestSkillMatches function.
 * - SkillMatchingOutput - The return type for the suggestSkillMatches function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SkillMatchingInputSchema = z.object({
  skillsToLearn: z
    .array(z.string())
    .describe('The list of skills the user wants to learn.'),
  verifiedSkills: z
    .array(z.string())
    .optional()
    .describe('The list of skills the other user has verified.'),
});
export type SkillMatchingInput = z.infer<typeof SkillMatchingInputSchema>;

const SkillMatchingOutputSchema = z.object({
  suggestedMatches: z
    .array(z.string())
    .describe(
      'A list of user IDs that are good matches based on skills to learn and verified skills.'
    ),
});
export type SkillMatchingOutput = z.infer<typeof SkillMatchingOutputSchema>;

export async function suggestSkillMatches(
  input: SkillMatchingInput
): Promise<SkillMatchingOutput> {
  return skillMatchingFlow(input);
}

const skillMatchingPrompt = ai.definePrompt({
  name: 'skillMatchingPrompt',
  input: {schema: SkillMatchingInputSchema},
  output: {schema: SkillMatchingOutputSchema},
  prompt: `You are an AI skill matching agent. Given a user's skills they want to learn and the verified skills of another user, determine if they are a good match for peer-to-peer skill sharing.

Skills to Learn: {{skillsToLearn}}
Verified Skills: {{verifiedSkills}}

Based on the above information, provide a list of user IDs that would be a good match for the user to connect with. Return an empty array if there are no good matches.`,
});

const skillMatchingFlow = ai.defineFlow(
  {
    name: 'skillMatchingFlow',
    inputSchema: SkillMatchingInputSchema,
    outputSchema: SkillMatchingOutputSchema,
  },
  async input => {
    const {output} = await skillMatchingPrompt(input);
    return output!;
  }
);
