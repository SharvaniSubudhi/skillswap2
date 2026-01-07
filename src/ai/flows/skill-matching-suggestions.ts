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
import { User } from '@/lib/types';

const SkillMatchingInputSchema = z.object({
  currentUser: z.custom<User>(),
  otherUsers: z.array(z.custom<User>()),
});
export type SkillMatchingInput = z.infer<typeof SkillMatchingInputSchema>;

const SkillMatchSchema = z.object({
  user: z.custom<User>(),
  matchingSkills: z.array(z.string()),
});

const SkillMatchingOutputSchema = z.object({
  suggestedMatches: z.array(SkillMatchSchema),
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
  prompt: `You are an AI skill matching agent. Your goal is to find the best peer-to-peer skill sharing matches.

Current User:
- Wants to learn: {{{JSON.stringify currentUser.skillsToLearn}}}

Potential Peers:
{{#each otherUsers}}
- User ID: {{this.uid}}
- Verified Skills: {{{JSON.stringify this.verifiedSkills}}}
---
{{/each}}

Analyze the list of potential peers. For each peer, determine if their 'Verified Skills' are a good match for the 'Current User''s 'skillsToLearn'.

A good match means there is at least one overlapping skill.

Your response must be a JSON object containing a 'suggestedMatches' array. Each object in the array should represent a matched user and include:
1.  'user': The full user object of the matched peer.
2.  'matchingSkills': An array of strings listing the specific skills that overlap between the current user's learning goals and the peer's verified skills.

If no matches are found, return an empty 'suggestedMatches' array.
`,
});

const skillMatchingFlow = ai.defineFlow(
  {
    name: 'skillMatchingFlow',
    inputSchema: SkillMatchingInputSchema,
    outputSchema: SkillMatchingOutputSchema,
  },
  async (input) => {
    if (!input.currentUser.skillsToLearn || input.currentUser.skillsToLearn.length === 0) {
      return { suggestedMatches: [] };
    }
    
    // Filter out users who have no verified skills before sending to the model
    const potentialPeers = input.otherUsers.filter(
      (user) => user.uid !== input.currentUser.uid && user.verifiedSkills && user.verifiedSkills.length > 0
    );

    if (potentialPeers.length === 0) {
      return { suggestedMatches: [] };
    }

    const {output} = await skillMatchingPrompt({
      currentUser: input.currentUser,
      otherUsers: potentialPeers,
    });
    return output!;
  }
);
