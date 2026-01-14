import type { Timestamp } from 'firebase/firestore';
import { z } from 'zod';

export type ProficiencyLevel = 'Basic' | 'Intermediate' | 'Advanced';
export type Badge = 'Bronze' | 'Silver' | 'Gold';

export interface VerifiedSkill {
  skill: string;
  level: ProficiencyLevel;
  badge: Badge;
}

export interface AvailabilitySlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
}
export interface User {
  id?: string;
  uid: string;
  displayName: string;
  email: string;
  bio?: string;
  credits: number;
  personalMeetLink: string;
  skillsToLearn: string[];
  verifiedSkills: VerifiedSkill[];
  availability?: AvailabilitySlot[];
  rating?: number;
  ratingCount?: number;
  createdAt: Date | Timestamp | string;
  avatarUrl: string;
}

export interface Session {
    id: string;
    participantIds: string[];
    status: 'pending' | 'accepted' | 'rejected' | 'completed';
    teacherId: string;
    teacherName: string;
    learnerId: string;
    learnerName: string;
    skill: string;
    startTime: Timestamp;
    endTime: Timestamp;
    meetingLink: string;
    createdAt: Timestamp;
    isRated?: boolean;
    review?: {
      rating: number;
      comment?: string;
    }
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'credit' | 'debit';
  date: Timestamp;
  description: string;
  peerName: string;
}


// Types for Skill Test Generation
export const SkillTestInputSchema = z.object({
  skill: z.string().describe('The technical skill to be tested (e.g., "Java", "React").'),
  level: z.enum(['Basic', 'Intermediate', 'Advanced']).describe('The proficiency level for the test.'),
});
export type SkillTestInput = z.infer<typeof SkillTestInputSchema>;

export const McqOptionSchema = z.object({
    text: z.string(),
    isCorrect: z.boolean(),
});

export const McqQuestionSchema = z.object({
    question: z.string(),
    options: z.array(McqOptionSchema).length(4),
});

export const SkillTestOutputSchema = z.object({
  questions: z.array(McqQuestionSchema).length(10),
});

export type SkillTestOutput = z.infer<typeof SkillTestOutputSchema>;
