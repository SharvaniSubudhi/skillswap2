import Image from 'next/image';
import type { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Timestamp } from 'firebase/firestore';

interface ProfileCardProps {
  user: User;
}

export function ProfileCard({ user }: ProfileCardProps) {
  const initials = user.displayName
    .split(' ')
    .map((n) => n[0])
    .join('');

  const getCreatedAtDate = () => {
    if (user.createdAt instanceof Timestamp) {
      return user.createdAt.toDate();
    }
    // This is a simplistic fallback. If createdAt can be a string, more robust parsing is needed.
    return new Date(user.createdAt as any);
  }

  return (
    <Card className="overflow-hidden shadow-lg transition-shadow duration-300 hover:shadow-xl">
      <CardHeader className="flex flex-row items-center gap-4 p-6">
        <Avatar className="h-16 w-16 border-2 border-primary">
          <AvatarImage asChild src={user.avatarUrl} alt={user.displayName}>
            <Image 
              src={user.avatarUrl} 
              alt={user.displayName}
              width={64}
              height={64}
              data-ai-hint="person portrait"
            />
          </AvatarImage>
          <AvatarFallback className="text-xl font-bold">{initials}</AvatarFallback>
        </Avatar>
        <div>
          <CardTitle className="text-2xl font-headline">{user.displayName}</CardTitle>
          <p className="text-muted-foreground">{user.email}</p>
        </div>
      </CardHeader>
      <CardContent className="p-6 pt-0 text-sm">
        <p>Member since {getCreatedAtDate().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </CardContent>
    </Card>
  );
}
