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
import { useEffect } from 'react';

function Dashboard() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  const { data: userData, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);

  const usersColRef = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const { data: otherUsersData, isLoading: areOtherUsersLoading } = useCollection<User>(usersColRef);
  
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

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

  const otherUsers = otherUsersData.filter(u => u.id !== user?.uid);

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
              currentUser={userData}
              otherUsers={otherUsers}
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
