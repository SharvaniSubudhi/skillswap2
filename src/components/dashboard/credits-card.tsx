import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Coins } from 'lucide-react';

interface CreditsCardProps {
  credits: number;
}

export function CreditsCard({ credits }: CreditsCardProps) {
  return (
    <Card className="shadow-lg transition-shadow duration-300 hover:shadow-xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Your Credits</CardTitle>
        <Coins className="h-5 w-5 text-accent" />
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold text-primary">{credits}</div>
        <p className="text-xs text-muted-foreground">
          +10 starter bonus included
        </p> dreary
      </CardContent>
    </Card>
  );
}
