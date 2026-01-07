import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, BadgeCheck } from 'lucide-react';

interface SkillsCardProps {
  skillsToLearn: string[];
  verifiedSkills: string[];
}

export function SkillsCard({ skillsToLearn, verifiedSkills }: SkillsCardProps) {
  return (
    <Card className="shadow-lg transition-shadow duration-300 hover:shadow-xl">
      <CardHeader>
        <CardTitle>Your Skills</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="mb-3 flex items-center text-lg font-semibold">
            <BookOpen className="mr-2 h-5 w-5 text-accent" />
            Skills to Learn
          </h3>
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
          <h3 className="mb-3 flex items-center text-lg font-semibold">
            <BadgeCheck className="mr-2 h-5 w-5 text-primary" />
            Verified Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {verifiedSkills.length > 0 ? (
              verifiedSkills.map((skill) => (
                <Badge key={skill} variant="default" className="px-3 py-1 text-sm">
                  {skill}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No verified skills yet. Pass a test to get verified!</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
