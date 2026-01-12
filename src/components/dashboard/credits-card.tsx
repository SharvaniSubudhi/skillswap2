import { Card, CardContent } from '@/components/ui/card';

interface CreditsCardProps {
  credits: number;
}

export function CreditsCard({ credits }: CreditsCardProps) {
  return (
    <Card className="shadow-lg transition-shadow duration-300 hover:shadow-xl">
      <CardContent className="p-6">
        <div className="text-6xl font-bold text-primary">{credits}</div>
        <p className="text-sm text-muted-foreground">
          Your Credits
        </p>
         <p className="text-xs text-muted-foreground mt-1">
          +10 starter bonus included
        </p>
      </CardContent>
    </Card>
  );
}
