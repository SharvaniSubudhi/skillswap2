'use client';
import { useUser, useDoc } from '@/firebase';
import { SkillsCard } from '@/components/dashboard/skills-card';
import { PeerSuggestions } from '@/components/dashboard/peer-suggestions';
import { doc, collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { useFirestore, useMemoFirebase } from '@/firebase';
import type { User } from '@/lib/types';
import { useState, useEffect } from 'react';
import { suggestSkillMatches } from '@/ai/flows/skill-matching-suggestions';

// Helper function to serialize user data, converting Timestamps to strings
const serializeUser = (user: User): User => {
  return {
    ...user,
    createdAt: user.createdAt instanceof Timestamp ? user.createdAt.toDate().toISOString() : (user.createdAt as any),
  };
};


function Dashboard() {
  const { user, isUserLoading: isUserHookLoading } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  const { data: userData, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);

  const [matchedUsers, setMatchedUsers] = useState<{ user: User; matchingSkills: string[] }[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(true);
  const [otherUsers, setOtherUsers] = useState<User[]>([]);
  const [otherUsersLoading, setOtherUsersLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);


  useEffect(() => {
    async function fetchOtherUsers() {
      if (!firestore || !user) return;
      setOtherUsersLoading(true);
      const usersRef = collection(firestore, 'users');
      const q = query(usersRef, where('uid', '!=', user.uid));
      try {
        const querySnapshot = await getDocs(q);
        const users: User[] = [];
        querySnapshot.forEach((doc) => {
          users.push({ id: doc.id, ...doc.data() } as User);
        });
        setOtherUsers(users);
      } catch (error) => {
        console.error('Error fetching other users:', error);
      } finally {
        setOtherUsersLoading(false);
      }
    }
    fetchOtherUsers();
  }, [firestore, user]);

  useEffect(() => {
    async function fetchMatches() {
      if (!userData || otherUsers.length === 0) return;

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

    if (userData && !otherUsersLoading) {
        if (otherUsers.length > 0) {
            fetchMatches();
        } else {
            // No other users to suggest
            setSuggestionsLoading(false);
            setMatchedUsers([]);
        }
    }
  }, [userData, otherUsers, otherUsersLoading]);

  const isLoading = isUserHookLoading || isUserDocLoading;

  if (isLoading || !userData) {
    return (
      <div className="p-8">
        <p>Loading...</p>
      </div>
    );
  }

  const suggestionTitle = isFallback ? "All Community Mentors" : "Peer Suggestions";
  const suggestionDescription = isFallback ? "No specific matches found. Browse all available mentors." : "AI-powered suggestions to help you find the right peer.";

  return (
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
            isFallback={isFallback}
        />
    </div>
  );
}

export default function ProtectedDashboard() {
  // The DashboardLayout already handles auth protection.
  // No need for another check here.
  return <Dashboard />;
}
