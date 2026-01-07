export interface User {
  uid: string;
  displayName: string;
  email: string;
  credits: number;
  personalMeetLink: string;
  skillsToLearn: string[];
  verifiedSkills: string[];
  createdAt: Date;
  avatarUrl: string;
}
