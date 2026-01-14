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
import { User, VerifiedSkill } from '@/lib/types';

// We only need a subset of the user data for the prompt.
const PromptUserSchema = z.object({
  uid: z.string(),
  displayName: z.string(),
  email: z.string().email(),
  avatarUrl: z.string().url(),
  verifiedSkills: z.array(z.object({
    skill: z.string(),
    level: z.string(),
    badge: z.string(),
  })),
});

const PromptCurrentUserSchema = PromptUserSchema.extend({
  skillsToLearn: z.array(z.string()),
});

// The full user object is needed for the output to render the card
const OutputUserSchema = z.custom<User>();


const SkillMatchingInputSchema = z.object({
  currentUser: z.custom<User>(),
  otherUsers: z.array(z.custom<User>()),
});
export type SkillMatchingInput = z.infer<typeof SkillMatchingInputSchema>;

const SkillMatchSchema = z.object({
  user: OutputUserSchema,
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
  input: {schema: z.object({
      currentUser: PromptCurrentUserSchema.extend({
        // For the prompt, we'll pass skills as a simple string
        skillsToLearn: z.string(), 
      }),
      // For the prompt, we'll pass skills as a simple string
      otherUsers: z.array(PromptUserSchema.extend({
        verifiedSkills: z.string(),
      }))
  })},
  output: {schema: SkillMatchingOutputSchema},
  prompt: `You are an AI skill matching agent. Your goal is to find the best peer-to-peer skill sharing matches.

Current User:
- Wants to learn: {{{currentUser.skillsToLearn}}}

Potential Peers:
{{#each otherUsers}}
- User ID: {{this.uid}}
- Verified Skills: {{{this.verifiedSkills}}}
---
{{/each}}

Analyze the list of potential peers. For each peer, determine if any of their 'Verified Skills' are a good match for the 'Current User''s 'skillsToLearn'.

A good match is defined as an overlapping or closely related skill. Your matching should be flexible and intelligent:
- It must be **case-insensitive** (e.g., 'Java' should match 'java').
- It must handle **partial matches** and abbreviations (e.g., a user wanting 'JS' should match a peer offering 'JavaScript').
- It should recognize **related concepts** (e.g., 'React Native' is a valid match for 'React').
- It must **ignore proficiency levels or badges** in parentheses when matching skills (e.g., 'Java (Basic)' should match 'Java (Advanced)'). The core skill is what matters.

Your response must be a JSON object containing a 'suggestedMatches' array. Each object in the array should represent a matched user and include:
1.  'user': The full user object of the matched peer (you are provided the full user object, so return it as is).
2.  'matchingSkills': An array of strings listing the specific skills from the peer's 'Verified Skills' that overlap or relate to the current user's learning goals.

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

    // The prompt needs a different shape than our main types.
    // Convert arrays to comma-separated strings for the prompt.
    const promptInput = {
        currentUser: {
            ...input.currentUser,
            verifiedSkills: input.currentUser.verifiedSkills,
            skillsToLearn: input.currentUser.skillsToLearn.join(', '),
        },
        otherUsers: potentialPeers.map(u => ({
            ...u,
            // Create a more descriptive string for the AI to parse
            verifiedSkills: u.verifiedSkills.map(s => `${s.skill} (${s.level}, ${s.badge})`).join(', '),
        }))
    }

    try {
        const {output} = await skillMatchingPrompt(promptInput);

        // The model will return the full user object we provided it.
        // We just need to ensure the types are correct on the way out.
        if (output && output.suggestedMatches) {
            const validatedMatches = output.suggestedMatches.map(match => ({
                ...match,
                // Find the original full user object to return in the final output
                user: input.otherUsers.find(u => u.uid === (match.user as any).uid) as User
            })).filter(match => match.user); // Filter out any potential mismatches

            return { suggestedMatches: validatedMatches };
        }
    } catch (error) {
        console.error("AI skill matching failed:", error);
        // Fallback to returning an empty array of matches if the AI call fails
        return { suggestedMatches: [] };
    }
    
    return { suggestedMatches: [] };
  }
);
