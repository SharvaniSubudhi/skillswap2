import Image from 'next/image';
import type { User } from '@/lib/types';
import { suggestSkillMatches } from '@/ai/flows/skill-matching-suggestions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, MessageSquare } from 'lucide-react';

interface PeerSuggestionsProps {
  currentUser: User;
  otherUsers: User[];
}

const getIntersection = (arr1: string[], arr2: string[]): string[] => {
  const lowerCaseArr2 = new Set(arr2.map(s => s.toLowerCase()));
  return arr1.filter(skill => lowerCaseArr2.has(skill.toLowerCase()));
};

export async function PeerSuggestions({ currentUser, otherUsers }: PeerSuggestionsProps) {
  const matchedUsers: { user: User, matchingSkills: string[] }[] = [];
  const skillsToLearn = currentUser.skillsToLearn;

  for (const otherUser of otherUsers) {
    if (otherUser.uid === currentUser.uid) continue;

    try {
      const result = await suggestSkillMatches({
        skillsToLearn,
        verifiedSkills: otherUser.verifiedSkills,
      });
      
      if (result && result.suggestedMatches && result.suggestedMatches.length > 0) {
        const matchingSkills = getIntersection(skillsToLearn, otherUser.verifiedSkills);
        if (matchingSkills.length > 0) {
          matchedUsers.push({ user: otherUser, matchingSkills });
        }
      }
    } catch (e) {
      console.error(`AI skill matching failed for user ${otherUser.uid}:`, e);
    }
  }

  return (
    <Card className="shadow-lg transition-shadow duration-300 hover:shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-accent" />
          Peer Suggestions
        </CardTitle>
        <CardDescription>AI-powered suggestions to help you find the right peer.</CardDescription>
      </CardHeader>
      <CardContent>
        {matchedUsers.length > 0 ? (
          <ul className="space-y-4">
            {matchedUsers.map(({ user, matchingSkills }) => {
              const initials = user.displayName.split(' ').map((n) => n[0]).join('');
              return (
                <li key={user.uid} className="flex items-center justify-between rounded-lg border bg-card p-4 transition-colors hover:bg-accent/10">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage asChild src={user.avatarUrl} alt={user.displayName}>
                         <Image 
                          src={user.avatarUrl} 
                          alt={user.displayName}
                          width={48}
                          height={48}
                          data-ai-hint="person portrait"
                        />
                      </AvatarImage>
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{user.displayName}</p>
                      <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-1 mt-1">
                        <span>Can teach:</span>
                        {matchingSkills.map(skill => <Badge key={skill} variant="outline" className="font-medium">{skill}</Badge>)}
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" asChild>
                    <a href={`mailto:${user.email}`} aria-label={`Message ${user.displayName}`}>
                      <MessageSquare className="h-5 w-5" />
                    </a>
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center">
            <Sparkles className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="font-semibold">No skill matches found right now</p>
            <p className="mt-1 text-sm text-muted-foreground">We're constantly looking for new peers. Try adding more skills you want to learn!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
