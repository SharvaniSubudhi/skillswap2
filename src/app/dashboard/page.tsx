'use client';
import { useUser, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { ProfileCard } from '@/components/dashboard/profile-card';
import { CreditsCard } from '@/components/dashboard/credits-card';
import { MeetCard } from '@/components/dashboard/meet-card';
import { SkillsCard } from '@/components/dashboard/skills-card';
import { PeerSuggestions } from '@/components/dashboard/peer-suggestions';
import { Header } from '@/components/layout/header';
import { doc, collection, query, where, getDocs, Query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { suggestSkillMatches } from '@/ai/flows/skill-matching-suggestions';


function Dashboard() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  const { data: userData, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);

  const [matchedUsers, setMatchedUsers] = useState<{ user: User; matchingSkills: string[] }[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(true);
  const [otherUsers, setOtherUsers] = useState<User[]>([]);
  const [otherUsersLoading, setOtherUsersLoading] = useState(true);
  
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    async function fetchOtherUsers() {
      if (!firestore || !user) return;
      setOtherUsersLoading(true);
      // This is not ideal, but for now we query for all other users.
      // A better approach for larger scale would be a dedicated backend function
      // that can perform this query securely.
      const usersRef = collection(firestore, "users");
      const q = query(usersRef, where("uid", "!=", user.uid));
      try {
        const querySnapshot = await getDocs(q);
        const users: User[] = [];
        querySnapshot.forEach((doc) => {
          users.push({ id: doc.id, ...doc.data() } as User);
        });
        setOtherUsers(users);
      } catch (error) {
        console.error("Error fetching other users:", error);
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
      try {
        const result = await suggestSkillMatches({
          currentUser: userData,
          otherUsers: otherUsers,
        });
        
        if (result && result.suggestedMatches) {
          setMatchedUsers(result.suggestedMatches);
        }
      } catch (e) {
        console.error(`AI skill matching failed:`, e);
      } finally {
        setSuggestionsLoading(false);
      }
    }

    if(userData && otherUsers.length > 0) {
      fetchMatches();
    } else if (!otherUsersLoading) {
      // If other users are loaded and there are none, stop loading suggestions.
      setSuggestionsLoading(false);
    }
  }, [userData, otherUsers, otherUsersLoading]);


  const isLoading = isUserLoading || isUserDocLoading;
  
  if (isLoading || !userData) {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <Header />
        <main className="flex-1 p-4 md:p-8">
          <div className="container mx-auto grid max-w-7xl gap-8">
            <p>Loading...</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="container mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          <div className="flex flex-col gap-8 md:col-span-1">
            <ProfileCard user={userData} />
            <CreditsCard credits={userData.credits} />
            <MeetCard link={userData.personalMeetLink} />
          </div>
          <div className="flex flex-col gap-8 md:col-span-2">
            <SkillsCard
              skillsToLearn={userData.skillsToLearn}
              verifiedSkills={userData.verifiedSkills}
              userId={userData.uid}
            />
            <PeerSuggestions
              matchedUsers={matchedUsers}
              isLoading={suggestionsLoading || otherUsersLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ProtectedDashboard() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
     return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return <Dashboard />;
}
