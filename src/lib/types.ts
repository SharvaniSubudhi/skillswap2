import type { Timestamp } from 'firebase/firestore';

export interface User {
  id?: string;
  uid: string;
  displayName: string;
  email: string;
  credits: number;
  personalMeetLink: string;
  skillsToLearn: string[];
  verifiedSkills: string[];
  createdAt: Date | Timestamp;
  avatarUrl: string;
}
