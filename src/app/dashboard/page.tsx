'use client';
import { useUser, useDoc } from '@/firebase';
import { SkillsCard } from '@/components/dashboard/skills-card';
import { PeerSuggestions } from '@/components/dashboard/peer-suggestions';
import { doc, collection, query, where, getDocs, Timestamp, addDoc, serverTimestamp } from 'firebase/firestore';
import { useFirestore, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import type { User, AvailabilitySlot } from '@/lib/types';
import { useState, useEffect } from 'react';
import { suggestSkillMatches } from '@/ai/flows/skill-matching-suggestions';
import { BookingModal } from '@/components/dashboard/booking-modal';
import { useToast } from '@/hooks/use-toast';


// Helper function to serialize user data, converting Timestamps to strings
const serializeUser = (user: User): User => {
  return {
    ...user,
    createdAt: user.createdAt instanceof Timestamp ? user.createdAt.toDate().toISOString() : (user.createdAt as any),
  };
};


function Dashboard() {
  const { user: currentUser, isUserLoading: isUserHookLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(
    () => (currentUser ? doc(firestore, 'users', currentUser.uid) : null),
    [currentUser, firestore]
  );
  const { data: userData, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);

  const [matchedUsers, setMatchedUsers] = useState<{ user: User; matchingSkills: string[] }[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(true);
  const [otherUsers, setOtherUsers] = useState<User[]>([]);
  const [otherUsersLoading, setOtherUsersLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);

  // State for booking modal
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<User | null>(null);


  useEffect(() => {
    async function fetchOtherUsers() {
      if (!firestore || !currentUser) return;
      setOtherUsersLoading(true);
      const usersRef = collection(firestore, 'users');
      const q = query(usersRef, where('uid', '!=', currentUser.uid));
      try {
        const querySnapshot = await getDocs(q);
        const users: User[] = [];
        querySnapshot.forEach((doc) => {
          users.push({ id: doc.id, ...doc.data() } as User);
        });
        setOtherUsers(users);
      } catch (error) {
        console.error('Error fetching other users:', error);
      } finally {
        setOtherUsersLoading(false);
      }
    }
    fetchOtherUsers();
  }, [firestore, currentUser]);

  useEffect(() => {
    async function fetchMatches() {
      if (!userData || otherUsersLoading) return;
  
      // If user has no skills to learn, just show all other users as a fallback.
      if (!userData.skillsToLearn || userData.skillsToLearn.length === 0) {
        setIsFallback(true);
        const allOtherUsersAsMatches = otherUsers.map(u => ({ user: u, matchingSkills: [] }));
        setMatchedUsers(allOtherUsersAsMatches);
        setSuggestionsLoading(false);
        return;
      }
      
      // If there are no other users, don't attempt to fetch matches.
      if (otherUsers.length === 0) {
        setMatchedUsers([]);
        setSuggestionsLoading(false);
        return;
      }

      setSuggestionsLoading(true);
      setIsFallback(false);
      try {
        // Serialize the user objects before passing them to the server action
        const serializedCurrentUser = serializeUser(userData);
        const serializedOtherUsers = otherUsers.map(serializeUser);

        const result = await suggestSkillMatches({
          currentUser: serializedCurrentUser,
          otherUsers: serializedOtherUsers,
        });

        if (result && result.suggestedMatches && result.suggestedMatches.length > 0) {
          setMatchedUsers(result.suggestedMatches);
        } else {
          // DEMO SAVER FALLBACK
          setIsFallback(true);
          const allOtherUsersAsMatches = otherUsers.map(u => ({ user: u, matchingSkills: [] }));
          setMatchedUsers(allOtherUsersAsMatches);
        }
      } catch (e) {
        console.error(`AI skill matching failed:`, e);
        // Fallback on API error as well
        setIsFallback(true);
        const allOtherUsersAsMatches = otherUsers.map(u => ({ user: u, matchingSkills: [] }));
        setMatchedUsers(allOtherUsersAsMatches);
      } finally {
        setSuggestionsLoading(false);
      }
    }

    fetchMatches();

  }, [userData, otherUsers, otherUsersLoading]);

  const handleBookMentor = (mentor: User) => {
    setSelectedMentor(mentor);
    setIsBookingModalOpen(true);
  };

  const handleBookSession = async (mentor: User, slot: AvailabilitySlot, skill: string) => {
     if (!currentUser || !userData) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to book a session.' });
      return;
    }
    if (userData.credits < 1) {
        toast({ variant: 'destructive', title: 'Insufficient Credits', description: 'You do not have enough credits to book a session.' });
        return;
    }

    const startTime = new Date(`${slot.date}T${slot.startTime}`);
    const endTime = new Date(`${slot.date}T${slot.endTime}`);

    const sessionData = {
      participantIds: [currentUser.uid, mentor.uid],
      status: 'pending' as const,
      teacherId: mentor.uid,
      teacherName: mentor.displayName,
      learnerId: currentUser.uid,
      learnerName: userData.displayName,
      skill: skill,
      startTime: Timestamp.fromDate(startTime),
      endTime: Timestamp.fromDate(endTime),
      meetingLink: mentor.personalMeetLink,
      createdAt: serverTimestamp(),
      isRated: false,
    };

    addDocumentNonBlocking(collection(firestore, 'sessions'), sessionData);
    
    toast({
        title: 'Request Sent!',
        description: `Your request to learn ${skill} from ${mentor.displayName} has been sent.`,
    });

    setIsBookingModalOpen(false);
    setSelectedMentor(null);
  };


  const isLoading = isUserHookLoading || isUserDocLoading;

  if (isLoading || !userData) {
    return (
      <div className="p-8">
        <p>Loading...</p>
      </div>
    );
  }

  const hasSkillsToLearn = userData.skillsToLearn && userData.skillsToLearn.length > 0;
  let suggestionTitle = 'Recommended for You';
  let suggestionDescription = "AI-powered suggestions to help you find the right peer.";

  if (!hasSkillsToLearn) {
    suggestionTitle = 'Explore Community Mentors';
    suggestionDescription = 'Add skills to your profile to get personalized recommendations!';
  } else if (isFallback) {
    suggestionTitle = 'Explore Community Mentors';
    suggestionDescription = 'No specific skill matches found right now. Browsing all available mentors.';
  }


  return (
    <>
    <div className="p-8 space-y-6">
        <SkillsCard
            skillsToLearn={userData.skillsToLearn}
            verifiedSkills={userData.verifiedSkills}
            userId={userData.uid}
        />
        <PeerSuggestions
            matchedUsers={matchedUsers}
            isLoading={suggestionsLoading || otherUsersLoading}
            title={suggestionTitle}
            description={suggestionDescription}
            isFallback={isFallback || !hasSkillsToLearn}
            onBookMentor={handleBookMentor}
        />
    </div>
     {isBookingModalOpen && selectedMentor && userData && (
        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          mentor={selectedMentor}
          currentUser={userData}
          onBookSession={handleBookSession}
        />
      )}
    </>
  );
}

export default function ProtectedDashboard() {
  // The DashboardLayout already handles auth protection.
  // No need for another check here.
  return <Dashboard />;
}
