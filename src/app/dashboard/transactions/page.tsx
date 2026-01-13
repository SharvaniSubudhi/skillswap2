'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Transaction } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowUpCircle, ArrowDownCircle, Banknote } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { useMemo } from 'react';

function TransactionCard({ transaction }: { transaction: Transaction }) {
  const isCredit = transaction.type === 'credit';
  const Icon = isCredit ? ArrowUpCircle : ArrowDownCircle;
  const colorClass = isCredit ? 'text-green-500' : 'text-red-500';
  const amountPrefix = isCredit ? '+' : '-';
  const description = isCredit ? `Received from ${transaction.peerName}` : `Sent to ${transaction.peerName}`;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Icon className={`h-8 w-8 ${colorClass}`} />
          <div>
            <p className="font-semibold">{description}</p>
            <p className="text-sm text-muted-foreground">
              {format(transaction.date.toDate(), 'MMM dd, h:mm a')}
            </p>
          </div>
        </div>
        <div className={`font-bold text-lg ${colorClass}`}>
          {amountPrefix} {transaction.amount}
        </div>
      </CardContent>
    </Card>
  );
}

export default function TransactionsPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const transactionsQuery = useMemoFirebase(
    () =>
      user
        ? query(
            collection(firestore, 'transactions'),
            where('userId', '==', user.uid)
          )
        : null,
    [user, firestore]
  );

  const { data: transactions, isLoading } = useCollection<Transaction>(transactionsQuery);

  const sortedTransactions = useMemo(() => {
    if (!transactions) return [];
    return [...transactions].sort((a, b) => b.date.toMillis() - a.date.toMillis());
  }, [transactions]);


  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <h1 className="text-3xl font-bold mb-6">Transaction History</h1>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </div>
                <Skeleton className="h-6 w-[50px]" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Transaction History</h1>
      {sortedTransactions && sortedTransactions.length > 0 ? (
        <div className="space-y-4">
          {sortedTransactions.map((tx) => (
            <TransactionCard key={tx.id} transaction={tx} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-16 text-center">
            <Banknote className="mb-4 h-16 w-16 text-muted-foreground/50" />
            <p className="font-semibold text-xl">No transactions yet</p>
            <p className="mt-2 text-sm text-muted-foreground">When you send or receive credits, your history will appear here.</p>
        </div>
      )}
    </div>
  );
}
