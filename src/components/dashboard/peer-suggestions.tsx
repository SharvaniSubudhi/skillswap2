import Image from 'next/image';
import type { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, MessageSquare, Users } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface PeerSuggestionsProps {
  matchedUsers: { user: User, matchingSkills: string[] }[];
  isLoading: boolean;
  title: string;
  description: string;
  isFallback: boolean;
}

export function PeerSuggestions({ matchedUsers, isLoading, title, description, isFallback }: PeerSuggestionsProps) {
  const Icon = isFallback ? Users : Sparkles;

  return (
    <Card className="shadow-lg transition-shadow duration-300 hover:shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className={`h-6 w-6 ${isFallback ? 'text-primary' : 'text-accent'}`} />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border bg-card p-4">
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-12 w-12 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-[150px]" />
                                <Skeleton className="h-4 w-[250px]" />
                            </div>
                        </div>
                        <Skeleton className="h-8 w-8" />
                    </div>
                ))}
            </div>
        ) : matchedUsers.length > 0 ? (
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
                      {!isFallback && matchingSkills.length > 0 && (
                        <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-1 mt-1">
                            <span>Can teach:</span>
                            {matchingSkills.map(skill => <Badge key={skill} variant="outline" className="font-medium">{skill}</Badge>)}
                        </div>
                      )}
                      {isFallback && user.verifiedSkills.length > 0 && (
                         <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-1 mt-1">
                            <span>Has skills in:</span>
                            {user.verifiedSkills.slice(0, 3).map(skill => <Badge key={skill.skill} variant="secondary" className="font-normal">{skill.skill}</Badge>)}
                         </div>
                      )}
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
            <Users className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="font-semibold">No other users in the community yet.</p>
            <p className="mt-1 text-sm text-muted-foreground">Check back later as more users join!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
