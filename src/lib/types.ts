import type { Timestamp } from 'firebase/firestore';

export type ProficiencyLevel = 'Basic' | 'Intermediate' | 'Advanced';
export type Badge = 'Bronze' | 'Silver' | 'Gold';

export interface VerifiedSkill {
  skill: string;
  level: ProficiencyLevel;
  badge: Badge;
}
export interface User {
  id?: string;
  uid: string;
  displayName: string;
  email: string;
  credits: number;
  personalMeetLink: string;
  skillsToLearn: string[];
  verifiedSkills: VerifiedSkill[];
  createdAt: Date | Timestamp;
  avatarUrl: string;
}
