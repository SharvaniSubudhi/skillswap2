
'use client';

import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import { useMemo } from 'react';
import type { User, Transaction } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowUpCircle, ArrowDownCircle, Coins } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

function StatCard({ title, value, icon, colorClass }: { title: string; value: number; icon: React.ElementType; colorClass: string }) {
    const Icon = icon;
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className={`h-5 w-5 ${colorClass}`} />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground">credits</p>
            </CardContent>
        </Card>
    );
}

export default function WalletPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const userDocRef = useMemoFirebase(
        () => (user ? doc(firestore, 'users', user.uid) : null),
        [user, firestore]
    );
    const { data: userData, isLoading: isUserLoading } = useDoc<User>(userDocRef);


    const transactionsQuery = useMemoFirebase(
        () => (user ? query(collection(firestore, 'transactions'), where('userId', '==', user.uid)) : null),
        [user, firestore]
    );
    const { data: transactions, isLoading: areTransactionsLoading } = useCollection<Transaction>(transactionsQuery);

    const { totalEarned, totalSpent } = useMemo(() => {
        if (!transactions) return { totalEarned: 0, totalSpent: 0 };

        return transactions.reduce(
            (acc, transaction) => {
                if (transaction.type === 'credit') {
                    acc.totalEarned += transaction.amount;
                } else {
                    acc.totalSpent += transaction.amount;
                }
                return acc;
            },
            { totalEarned: 0, totalSpent: 0 }
        );
    }, [transactions]);
    
    const isLoading = isUserLoading || areTransactionsLoading;

    if (isLoading) {
        return (
            <div className="p-8 space-y-6">
                <Skeleton className="h-10 w-1/4" />
                <div className="space-y-6">
                   <Card>
                        <CardContent className="p-6">
                            <Skeleton className="h-4 w-1/4 mb-2" />
                            <Skeleton className="h-12 w-1/2 mb-2" />
                            <Skeleton className="h-4 w-1/3" />
                        </CardContent>
                    </Card>
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <Skeleton className="h-4 w-20" />
                                <Skeleton className="h-5 w-5" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-16 mb-1" />
                                <Skeleton className="h-4 w-12" />
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <Skeleton className="h-4 w-20" />
                                <Skeleton className="h-5 w-5" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-16 mb-1" />
                                <Skeleton className="h-4 w-12" />
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        );
    }


    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6">My Wallet</h1>
            <div className="space-y-6">
                <Card className="shadow-lg transition-shadow duration-300 hover:shadow-xl border-primary/20 relative overflow-hidden">
                    <CardContent className="p-6">
                        <Coins className="absolute -top-4 -right-4 h-28 w-28 text-yellow-400 opacity-20" />
                         <p className="text-sm text-muted-foreground mb-1">Available Balance</p>
                        <div className="text-6xl font-bold text-primary">{userData?.credits ?? 0}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Use credits to learn new skills from peers.
                        </p>
                    </CardContent>
                </Card>

                <div className="grid gap-6 md:grid-cols-2">
                    <StatCard 
                        title="Total Earned" 
                        value={totalEarned} 
                        icon={ArrowUpCircle} 
                        colorClass="text-green-500"
                    />
                    <StatCard 
                        title="Total Spent" 
                        value={totalSpent} 
                        icon={ArrowDownCircle} 
                        colorClass="text-red-500"
                    />
                </div>
            </div>
        </div>
    );
}

