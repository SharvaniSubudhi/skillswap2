'use client';
import { useUser, useDoc } from '@/firebase';
import { ProfileCard } from '@/components/dashboard/profile-card';
import { CreditsCard } from '@/components/dashboard/credits-card';
import { MeetCard } from '@/components/dashboard/meet-card';
import { SkillsCard } from '@/components/dashboard/skills-card';
import { PeerSuggestions } from '@/components/dashboard/peer-suggestions';
import { doc, collection, query, where, getDocs } from 'firebase/firestore';
import { useFirestore, useMemoFirebase } from '@/firebase';
import type { User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { suggestSkillMatches } from '@/ai/flows/skill-matching-suggestions';

function Dashboard() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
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

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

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
      } catch (error) {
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

    if (userData && otherUsers.length > 0) {
      fetchMatches();
    } else if (!otherUsersLoading) {
      setSuggestionsLoading(false);
    }
  }, [userData, otherUsers, otherUsersLoading]);

  const isLoading = isUserLoading || isUserDocLoading;

  if (isLoading || !userData) {
    return (
      <div className="p-8">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Row 1 */}
        <CreditsCard credits={userData.credits} />
        <MeetCard link={userData.personalMeetLink} />
        <ProfileCard user={userData} />

        {/* Row 2 */}
        <div className="lg:col-span-3">
          <SkillsCard
            skillsToLearn={userData.skillsToLearn}
            verifiedSkills={userData.verifiedSkills}
            userId={userData.uid}
          />
        </div>

        {/* Row 3 */}
        <div className="lg:col-span-3">
          <PeerSuggestions
            matchedUsers={matchedUsers}
            isLoading={suggestionsLoading || otherUsersLoading}
          />
        </div>
      </div>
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
