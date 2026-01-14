'use client';

import { useUser, useDoc, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { User, AvailabilitySlot } from '@/lib/types';
import { useState, useMemo, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Trash2, Star, StarHalf } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, parse, differenceInMinutes } from 'date-fns';
import Image from 'next/image';

const StarRating = ({ rating = 0, count = 0 }: { rating?: number; count?: number }) => {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 !== 0;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
        ))}
        {halfStar && <StarHalf className="h-5 w-5 fill-yellow-400 text-yellow-400" />}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={`empty-${i}`} className="h-5 w-5 text-gray-300" />
        ))}
      </div>
      <span className="text-sm text-muted-foreground">
        {rating > 0 ? rating.toFixed(1) : '0.0'} ({count} reviews)
      </span>
    </div>
  );
};


export default function ProfilePage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  const { data: userData, isLoading } = useDoc<User>(userDocRef);

  const [bio, setBio] = useState('');
  const [meetLink, setMeetLink] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  useEffect(() => {
    if (userData) {
      setBio(userData.bio || '');
      setMeetLink(userData.personalMeetLink || '');
    }
  }, [userData]);

  const handleUpdate = (field: string, value: any, successMessage: string) => {
    if (!user) return;
    const userRef = doc(firestore, 'users', user.uid);
    updateDocumentNonBlocking(userRef, { [field]: value });
    toast({ title: 'Success', description: successMessage });
  };
  
  const handleAddSlot = () => {
    if (!date || !startTime || !endTime || !user) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please fill out all time fields.' });
        return;
    }
    
    const startDateTime = new Date(`${date}T${startTime}`);
    const endDateTime = new Date(`${date}T${endTime}`);
    
    if (endDateTime <= startDateTime) {
        toast({ variant: 'destructive', title: 'Invalid Time', description: 'End time must be after start time.' });
        return;
    }

    const duration = differenceInMinutes(endDateTime, startDateTime);

    if (duration < 60) {
        toast({ variant: 'destructive', title: 'Duration Too Short', description: 'Sessions must be at least 1 hour.' });
        return;
    }

    if (duration > 180) {
        toast({ variant: 'destructive', title: 'Duration Too Long', description: 'Sessions cannot exceed 3 hours.' });
        return;
    }

    const newAvailability: AvailabilitySlot = {
      id: new Date().toISOString(), // simple unique id
      date,
      startTime,
      endTime,
    };
    const updatedAvailability = [...(userData?.availability || []), newAvailability];
    handleUpdate('availability', updatedAvailability, 'New availability slot added.');
    setDate('');
    setStartTime('');
    setEndTime('');
  };

  const handleDeleteSlot = (slotId: string) => {
    if (!user) return;
    const updatedAvailability = userData?.availability?.filter(slot => slot.id !== slotId) || [];
    handleUpdate('availability', updatedAvailability, 'Availability slot removed.');
  };
  
  const sortedAvailability = useMemo(() => {
    if (!userData?.availability) return [];
    return [...userData.availability].sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.startTime}`);
      const dateB = new Date(`${b.date}T${b.startTime}`);
      return dateA.getTime() - dateB.getTime();
    });
  }, [userData?.availability]);

  const formatSlot = (slot: AvailabilitySlot) => {
    try {
      const datePart = format(parse(slot.date, 'yyyy-MM-dd', new Date()), 'MMM dd, yyyy');
      const startPart = format(parse(slot.startTime, 'HH:mm', new Date()), 'h:mm a');
      const endPart = format(parse(slot.endTime, 'HH:mm', new Date()), 'h:mm a');
      return `${datePart} | ${startPart} - ${endPart}`;
    } catch(e) {
      console.error("Error formatting date:", e);
      return "Invalid date format";
    }
  };


  if (isLoading || !userData) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  const initials = userData.displayName.split(' ').map((n) => n[0]).join('');

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <Avatar className="h-24 w-24 border-4 border-primary">
                 <AvatarImage asChild src={userData.avatarUrl} alt={userData.displayName}>
                    <Image 
                    src={userData.avatarUrl} 
                    alt={userData.displayName}
                    width={96}
                    height={96}
                    data-ai-hint="person portrait"
                    />
                </AvatarImage>
                <AvatarFallback className="text-3xl">{initials}</AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <CardTitle className="text-3xl">{userData.displayName}</CardTitle>
                <CardDescription className="text-md">{userData.email}</CardDescription>
                <StarRating rating={userData.rating} count={userData.ratingCount} />
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bio</CardTitle>
              <CardDescription>Tell the community a little about yourself.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Your bio..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
              />
              <Button onClick={() => handleUpdate('bio', bio, 'Bio updated successfully.')}>Save Bio</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Meeting Link</CardTitle>
              <CardDescription>Your personal link for sessions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="https://meet.google.com/..."
                value={meetLink}
                onChange={(e) => setMeetLink(e.target.value)}
              />
              <Button onClick={() => handleUpdate('personalMeetLink', meetLink, 'Meeting link updated.')}>Update Link</Button>
            </CardContent>
          </Card>
           
          <Card>
            <CardHeader>
              <CardTitle>My Verified Skills</CardTitle>
              <CardDescription>These are the skills you've proven through testing.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-2">
                    {userData.verifiedSkills.length > 0 ? (
                        userData.verifiedSkills.map((skill) => (
                            <Badge key={skill.skill} variant="secondary" className="text-md px-3 py-1">{skill.skill} ({skill.level})</Badge>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground">No verified skills yet. Go to the dashboard to get verified!</p>
                    )}
                </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Manage Availability</CardTitle>
              <CardDescription>Let others know when you're free to teach.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div>
                <label className="text-sm font-medium mb-2 block">Add a new slot</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <Input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        min={new Date().toISOString().split("T")[0]}
                    />
                    <Input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                    />
                    <Input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                    />
                </div>
              </div>
              <Button onClick={handleAddSlot} className="w-full">Add Slot</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
                <CardTitle>Available On</CardTitle>
            </CardHeader>
            <CardContent>
              {sortedAvailability.length > 0 ? (
                <ul className="space-y-3">
                  {sortedAvailability.map((slot) => (
                    <li key={slot.id} className="flex items-center justify-between rounded-md border p-3">
                      <span className="font-medium text-sm">
                        {formatSlot(slot)}
                      </span>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteSlot(slot.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-center text-muted-foreground py-4">No available slots added yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
