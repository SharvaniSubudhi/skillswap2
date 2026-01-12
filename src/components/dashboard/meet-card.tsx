import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Video, Edit } from 'lucide-react';

interface MeetCardProps {
  link: string;
}

export function MeetCard({ link }: MeetCardProps) {
  return (
    <Card className="shadow-lg transition-shadow duration-300 hover:shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Personal Meeting Room</CardTitle>
           <Button variant="ghost" size="icon">
              <Edit className="h-4 w-4" />
              <span className="sr-only">Change link</span>
          </Button>
        </div>
        <CardDescription>Use this link for your skill sharing sessions.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
          <a href={link} target="_blank" rel="noopener noreferrer">
            <Video className="mr-2 h-4 w-4" />
            Start a Call
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}
