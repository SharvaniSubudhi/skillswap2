import { currentUser, otherUsers } from '@/lib/data';
import { ProfileCard } from '@/components/dashboard/profile-card';
import { CreditsCard } from '@/components/dashboard/credits-card';
import { MeetCard } from '@/components/dashboard/meet-card';
import { SkillsCard } from '@/components/dashboard/skills-card';
import { PeerSuggestions } from '@/components/dashboard/peer-suggestions';
import { Header } from '@/components/layout/header';

export default async function Home() {
  const user = currentUser;

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="container mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          <div className="flex flex-col gap-8 md:col-span-1">
            <ProfileCard user={user} />
            <CreditsCard credits={user.credits} />
            <MeetCard link={user.personalMeetLink} />
          </div>
          <div className="flex flex-col gap-8 md:col-span-2">
            <SkillsCard
              skillsToLearn={user.skillsToLearn}
              verifiedSkills={user.verifiedSkills}
            />
            <PeerSuggestions
              currentUser={user}
              otherUsers={otherUsers}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
