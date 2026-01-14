'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Handshake,
  LayoutDashboard,
  Calendar,
  Wallet,
  Receipt,
  User,
  LogOut,
  Inbox,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser, useDoc, useMemoFirebase, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { User as UserType } from '@/lib/types';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { signOut } from 'firebase/auth';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { buttonVariants } from '../ui/button';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/my-sessions', label: 'My Sessions', icon: Calendar },
  { href: '/dashboard/requested-sessions', label: 'Requested Sessions', icon: Inbox },
  { href: '/dashboard/wallet', label: 'Wallet', icon: Wallet },
  { href: '/dashboard/transactions', label: 'Transaction', icon: Receipt },
  { href: '/dashboard/profile', label: 'Profile', icon: User },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useUser();
  const firestore = useFirestore();
  const auth = useAuth();
  const router = useRouter();

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [
    user,
    firestore,
  ]);
  const { data: userData } = useDoc<UserType>(userDocRef);

  const initials =
    userData?.displayName
      .split(' ')
      .map((n) => n[0])
      .join('') || '';

  const onConfirmLogout = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <aside className="flex h-full w-64 flex-col bg-slate-900 text-white">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-3">
          <Handshake className="h-8 w-8 text-primary" />
          <h1 className="text-xl font-bold">SkillSwap Connect</h1>
        </Link>
      </div>
      <nav className="flex-1 px-4">
        <ul>
          {navItems.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                  pathname === item.href
                    ? 'bg-primary text-primary-foreground'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-slate-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
               {userData && (
                <AvatarImage asChild src={userData.avatarUrl} alt={userData.displayName}>
                  <Image 
                    src={userData.avatarUrl} 
                    alt={userData.displayName}
                    width={36}
                    height={36}
                    data-ai-hint="person portrait"
                  />
                </AvatarImage>
              )}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">{userData?.displayName}</span>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
                <button className="text-slate-400 hover:text-white">
                    <LogOut className="h-5 w-5" />
                </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
                <AlertDialogDescription>
                  You will be returned to the login page.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={onConfirmLogout} className={cn(buttonVariants({ variant: 'destructive' }))}>
                  Logout
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </aside>
  );
}
