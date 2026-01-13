
'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, Timestamp, doc, writeBatch, increment, serverTimestamp } from 'firebase/firestore';
import { useEffect, useState, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Video, Calendar, Clock, User as UserIcon, CheckCircle } from 'lucide-react';
import type { Session } from '@/lib/types';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

type CategorizedSessions = {
  ongoing: Session[];
  upcoming: Session[];
  completed: Session[];
};

function SessionCard({ session, currentUserId }: { session: Session; currentUserId: string }) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const isTeacher = session.teacherId === currentUserId;
  const otherParticipantName = isTeacher ? session.learnerName : session.teacherName;
  const otherParticipantRole = isTeacher ? 'Learner' : 'Teacher';
  const isCompleted = session.status === 'completed';

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleCompleteSession = async () => {
    const batch = writeBatch(firestore);

    // 1. Update session status
    const sessionRef = doc(firestore, 'sessions', session.id);
    batch.update(sessionRef, { status: 'completed' });

    // 2. Decrement learner's credits
    const learnerRef = doc(firestore, 'users', session.learnerId);
    batch.update(learnerRef, { credits: increment(-1) });

    // 3. Increment teacher's credits
    const teacherRef = doc(firestore, 'users', session.teacherId);
    batch.update(teacherRef, { credits: increment(1) });

    // 4. Create debit transaction for learner
    const learnerTxRef = doc(collection(firestore, 'transactions'));
    batch.set(learnerTxRef, {
      userId: session.learnerId,
      amount: 1,
      type: 'debit',
      date: serverTimestamp(),
      description: `Session for ${session.skill}`,
      peerName: session.teacherName,
    });

    // 5. Create credit transaction for teacher
    const teacherTxRef = doc(collection(firestore, 'transactions'));
    batch.set(teacherTxRef, {
      userId: session.teacherId,
      amount: 1,
      type: 'credit',
      date: serverTimestamp(),
      description: `Taught ${session.skill}`,
      peerName: session.learnerName,
    });

    try {
      await batch.commit();
      toast({
        title: 'Session Completed!',
        description: 'Credit has been successfully transferred.',
      });
    } catch (error) {
      console.error('Failed to complete session:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not complete the session. Please try again.',
      });
    }
  };

  const startTime = session.startTime.toDate();
  const endTime = session.endTime.toDate();

  return (
    <Card className="shadow-md transition-shadow duration-300 hover:shadow-lg flex flex-col">
      <CardHeader>
        <CardTitle>{session.skill}</CardTitle>
        <CardDescription>
          Session with {otherParticipantName} ({otherParticipantRole})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 flex-grow">
        <div className="flex items-center text-sm text-muted-foreground">
          <Calendar className="mr-2 h-4 w-4" />
          <span>{formatDate(startTime)}</span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <Clock className="mr-2 h-4 w-4" />
          <span>
            {formatTime(startTime)} - {formatTime(endTime)}
          </span>
        </div>
        <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
          <a href={session.meetingLink} target="_blank" rel="noopener noreferrer">
            <Video className="mr-2 h-4 w-4" />
            Join Meeting
          </a>
        </Button>
      </CardContent>
      {isTeacher && !isCompleted && (
         <CardFooter>
            <Button
                onClick={handleCompleteSession}
                className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white"
            >
                <CheckCircle className="mr-2 h-4 w-4" />
                Mark as Completed
            </Button>
         </CardFooter>
      )}
    </Card>
  );
}

function SessionList({
  sessions,
  status,
  currentUserId,
}: {
  sessions: Session[];
  status: string;
  currentUserId: string;
}) {
  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
        <Calendar className="mb-4 h-12 w-12 text-muted-foreground/50" />
        <p className="font-semibold">No {status} sessions</p>
        <p className="mt-1 text-sm text-muted-foreground">Check back later or schedule a new session.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {sessions.map((session) => (
        <SessionCard key={session.id} session={session} currentUserId={currentUserId} />
      ))}
    </div>
  );
}


export default function MySessionsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [categorizedSessions, setCategorizedSessions] = useState<CategorizedSessions>({
    ongoing: [],
    upcoming: [],
    completed: [],
  });

  const sessionsQuery = useMemoFirebase(
    () =>
      user
        ? query(
            collection(firestore, 'sessions'),
            where('participantIds', 'array-contains', user.uid),
            where('status', 'in', ['accepted', 'completed'])
          )
        : null,
    [firestore, user]
  );

  const { data: sessions, isLoading } = useCollection<Session>(sessionsQuery);

  useEffect(() => {
    if (!sessions) return;

    const categorize = () => {
      const now = new Date();
      const newCategorizedSessions: CategorizedSessions = {
        ongoing: [],
        upcoming: [],
        completed: [],
      };

      sessions.forEach((session) => {
        if (session.status === 'completed') {
            newCategorizedSessions.completed.push(session);
            return;
        }

        const startTime = session.startTime.toDate();
        const endTime = session.endTime.toDate();

        if (now >= startTime && now <= endTime) {
          newCategorizedSessions.ongoing.push(session);
        } else if (now < startTime) {
          newCategorizedSessions.upcoming.push(session);
        } else { // Session time has passed but not marked 'completed'
          newCategorizedSessions.upcoming.push(session);
        }
      });
      
      // Sort upcoming sessions by start time (soonest first)
      newCategorizedSessions.upcoming.sort((a, b) => a.startTime.toMillis() - b.startTime.toMillis());
      // Sort ongoing sessions by end time (ending soonest first)
      newCategorizedSessions.ongoing.sort((a, b) => a.endTime.toMillis() - b.endTime.toMillis());
       // Sort completed sessions by end time (most recent first)
      newCategorizedSessions.completed.sort((a, b) => b.endTime.toMillis() - a.endTime.toMillis());

      setCategorizedSessions(newCategorizedSessions);
    };

    categorize(); // Initial categorization
    const interval = setInterval(categorize, 60000); // Re-categorize every minute

    return () => clearInterval(interval); // Cleanup on unmount
  }, [sessions]);
  
  if (isLoading || !user) {
    return (
        <div className="p-8 space-y-6">
            <Skeleton className="h-10 w-1/3 rounded-lg" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                     <Card key={i}>
                        <CardHeader>
                            <Skeleton className="h-6 w-2/3 mb-2" />
                            <Skeleton className="h-4 w-1/2" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Skeleton className="h-5 w-full" />
                            <Skeleton className="h-5 w-full" />
                            <Skeleton className="h-10 w-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">My Sessions</h1>
      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 md:w-1/2">
          <TabsTrigger value="upcoming">Upcoming ({categorizedSessions.upcoming.length})</TabsTrigger>
          <TabsTrigger value="ongoing">Ongoing ({categorizedSessions.ongoing.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({categorizedSessions.completed.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-6">
          <SessionList sessions={categorizedSessions.upcoming} status="upcoming" currentUserId={user.uid} />
        </TabsContent>
        <TabsContent value="ongoing" className="mt-6">
          <SessionList sessions={categorizedSessions.ongoing} status="ongoing" currentUserId={user.uid} />
        </TabsContent>
        <TabsContent value="completed" className="mt-6">
          <SessionList sessions={categorizedSessions.completed} status="completed" currentUserId={user.uid} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
