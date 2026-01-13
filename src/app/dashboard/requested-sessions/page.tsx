'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, Clock, Inbox, User as UserIcon } from 'lucide-react';
import type { Session } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

function RequestCard({ session, currentUserId }: { session: Session; currentUserId: string }) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const isTeacher = session.teacherId === currentUserId;

  const handleUpdateStatus = (newStatus: 'accepted' | 'rejected') => {
    const sessionRef = doc(firestore, 'sessions', session.id);
    updateDocumentNonBlocking(sessionRef, { status: newStatus });
    toast({
      title: `Session ${newStatus}`,
      description: `The request has been ${newStatus}.`,
    });
  };

  const formatTime = (date: Date) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  const formatDate = (date: Date) => date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  const startTime = session.startTime.toDate();
  const endTime = session.endTime.toDate();

  return (
    <Card className="shadow-md transition-shadow duration-300 hover:shadow-lg">
      {isTeacher ? (
        <>
          <CardHeader>
            <CardTitle>Incoming Request</CardTitle>
            <CardDescription>
              {session.learnerName} wants to learn {session.skill}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center text-sm text-muted-foreground">
              <Calendar className="mr-2 h-4 w-4" />
              <span>{formatDate(startTime)}</span>
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock className="mr-2 h-4 w-4" />
              <span>{formatTime(startTime)} - {formatTime(endTime)}</span>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => handleUpdateStatus('rejected')}>Decline</Button>
            <Button onClick={() => handleUpdateStatus('accepted')}>Accept</Button>
          </CardFooter>
        </>
      ) : (
        <>
          <CardHeader>
            <CardTitle>Request Sent</CardTitle>
            <CardDescription>
              You requested a session with {session.teacherName} for {session.skill}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
             <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="mr-2 h-4 w-4" />
                <span>{formatDate(startTime)}</span>
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="mr-2 h-4 w-4" />
                <span>{formatTime(startTime)} - {formatTime(endTime)}</span>
            </div>
          </CardContent>
          <CardFooter>
            <Badge variant="secondary">Pending Approval</Badge>
          </CardFooter>
        </>
      )}
    </Card>
  );
}

export default function RequestedSessionsPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const sessionsQuery = useMemoFirebase(
    () =>
      user
        ? query(
            collection(firestore, 'sessions'),
            where('participantIds', 'array-contains', user.uid),
            where('status', '==', 'pending')
          )
        : null,
    [firestore, user]
  );

  const { data: sessions, isLoading } = useCollection<Session>(sessionsQuery);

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
                        </CardContent>
                        <CardFooter className="flex justify-end gap-2">
                             <Skeleton className="h-10 w-20" />
                             <Skeleton className="h-10 w-20" />
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    )
  }

  const incomingRequests = sessions?.filter(s => s.teacherId === user.uid) || [];
  const outgoingRequests = sessions?.filter(s => s.learnerId === user.uid) || [];


  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Requested Sessions</h1>

      <div className="space-y-8">
        <div>
            <h2 className="text-2xl font-semibold mb-4">Incoming Requests</h2>
            {incomingRequests.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {incomingRequests.map((session) => (
                        <RequestCard key={session.id} session={session} currentUserId={user.uid} />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                    <Inbox className="mb-4 h-12 w-12 text-muted-foreground/50" />
                    <p className="font-semibold">No incoming session requests</p>
                    <p className="mt-1 text-sm text-muted-foreground">When someone books a session with you, it will appear here.</p>
                </div>
            )}
        </div>

        <div>
            <h2 className="text-2xl font-semibold mb-4">Outgoing Requests</h2>
            {outgoingRequests.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {outgoingRequests.map((session) => (
                        <RequestCard key={session.id} session={session} currentUserId={user.uid} />
                    ))}
                </div>
            ) : (
                 <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                    <Inbox className="mb-4 h-12 w-12 text-muted-foreground/50" />
                    <p className="font-semibold">No outgoing session requests</p>
                    <p className="mt-1 text-sm text-muted-foreground">When you book a session with a peer, it will appear here.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
