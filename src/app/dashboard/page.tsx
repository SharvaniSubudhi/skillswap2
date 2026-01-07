'use client';
import { useUser, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { ProfileCard } from '@/components/dashboard/profile-card';
import { CreditsCard } from '@/components/dashboard/credits-card';
import { MeetCard } from '@/components/dashboard/meet-card';
import { SkillsCard } from '@/components/dashboard/skills-card';
import { PeerSuggestions } from '@/components/dashboard/peer-suggestions';
import { Header } from '@/components/layout/header';
import { doc, collection } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { suggestSkillMatches } from '@/ai/flows/skill-matching-suggestions';

const getIntersection = (arr1: string[], arr2: string[]): string[] => {
  if (!arr1 || !arr2) return [];
  const lowerCaseArr2 = new Set(arr2.map(s => s.toLowerCase()));
  return arr1.filter(skill => lowerCaseArr2.has(skill.toLowerCase()));
};

function Dashboard() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  const { data: userData, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);

  const usersColRef = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const { data: otherUsersData, isLoading: areOtherUsersLoading } = useCollection<User>(usersColRef);

  const [matchedUsers, setMatchedUsers] = useState<{ user: User; matchingSkills: string[] }[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(true);
  
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    async function fetchMatches() {
      if (!userData || !otherUsersData) return;

      const skillsToLearn = userData.skillsToLearn;
      const otherUsers = otherUsersData.filter(u => u.id !== user?.uid);
      const matches: { user: User, matchingSkills: string[] }[] = [];

      for (const otherUser of otherUsers) {
        if (otherUser.uid === userData.uid) continue;

        try {
          const result = await suggestSkillMatches({
            skillsToLearn,
            verifiedSkills: otherUser.verifiedSkills,
          });
          
          if (result && result.suggestedMatches && result.suggestedMatches.length > 0) {
            const matchingSkills = getIntersection(skillsToLearn, otherUser.verifiedSkills);
            if (matchingSkills.length > 0) {
              matches.push({ user: otherUser, matchingSkills });
            }
          }
        } catch (e) {
          console.error(`AI skill matching failed for user ${otherUser.uid}:`, e);
        }
      }
      setMatchedUsers(matches);
      setSuggestionsLoading(false);
    }

    if(userData && otherUsersData) {
      fetchMatches();
    }
  }, [userData, otherUsersData, user?.uid]);


  const isLoading = isUserLoading || isUserDocLoading || areOtherUsersLoading;
  
  if (isLoading || !userData || !otherUsersData) {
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
            />
            <PeerSuggestions
              matchedUsers={matchedUsers}
              isLoading={suggestionsLoading}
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
