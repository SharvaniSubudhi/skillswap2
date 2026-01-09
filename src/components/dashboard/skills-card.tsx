'use client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, BadgeCheck, Award, PlusCircle } from 'lucide-react';
import type { VerifiedSkill } from '@/lib/types';
import { SkillVerificationDialog } from './skill-verification-dialog';
import { AddSkillDialog } from './add-skill-dialog';
import { Button } from '../ui/button';
import { useState } from 'react';

interface SkillsCardProps {
  skillsToLearn: string[];
  verifiedSkills: VerifiedSkill[];
  userId: string;
}

export function SkillsCard({ skillsToLearn, verifiedSkills, userId }: SkillsCardProps) {
  const [isVerificationDialogOpen, setIsVerificationDialogOpen] = useState(false);
  const [isAddSkillDialogOpen, setIsAddSkillDialogOpen] = useState(false);

  const getBadgeColor = (badge: 'Bronze' | 'Silver' | 'Gold') => {
    switch (badge) {
      case 'Bronze':
        return 'bg-[#cd7f32] hover:bg-[#cd7f32]/90';
      case 'Silver':
        return 'bg-[#c0c0c0] hover:bg-[#c0c0c0]/90 text-black';
      case 'Gold':
        return 'bg-[#ffd700] hover:bg-[#ffd700]/90 text-black';
      default:
        return 'bg-primary';
    }
  };


  return (
    <>
      <Card className="shadow-lg transition-shadow duration-300 hover:shadow-xl h-full">
        <CardHeader>
          <CardTitle>Your Skills</CardTitle>
          <CardDescription>Manage your learning goals and showcase your expertise.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="flex items-center text-lg font-semibold">
                <BookOpen className="mr-2 h-5 w-5 text-accent" />
                Skills to Learn
              </h3>
              <Button variant="outline" size="sm" onClick={() => setIsAddSkillDialogOpen(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {skillsToLearn.length > 0 ? (
                skillsToLearn.map((skill) => (
                  <Badge key={skill} variant="secondary" className="px-3 py-1 text-sm">
                    {skill}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Add skills you want to learn!</p>
              )}
            </div>
          </div>
          <div>
             <div className="flex items-center justify-between mb-3">
                <h3 className="flex items-center text-lg font-semibold">
                    <BadgeCheck className="mr-2 h-5 w-5 text-primary" />
                    Verified Skills
                </h3>
                <Button variant="outline" size="sm" onClick={() => setIsVerificationDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Verify New Skill
                </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {verifiedSkills.length > 0 ? (
                verifiedSkills.map(({ skill, level, badge }) => (
                  <div key={skill} className="flex items-center gap-2 rounded-lg bg-secondary/50 p-2 border">
                     <Award className="h-5 w-5 text-primary" />
                     <div>
                        <p className="font-semibold text-sm">{skill}</p>
                        <p className="text-xs text-muted-foreground">{level}</p>
                     </div>
                     <Badge className={getBadgeColor(badge)}>{badge}</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No verified skills yet. Pass a test to get verified!</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      <AddSkillDialog open={isAddSkillDialogOpen} onOpenChange={setIsAddSkillDialogOpen} userId={userId} existingSkills={skillsToLearn} />
      <SkillVerificationDialog open={isVerificationDialogOpen} onOpenChange={setIsVerificationDialogOpen} userId={userId} existingSkills={verifiedSkills} />
    </>
  );
}
