'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Handshake } from 'lucide-react';
import { useAuth, setDocumentNonBlocking, useUser } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, serverTimestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect } from 'react';

const formSchema = z.object({
  displayName: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z
    .string()
    .email({ message: 'Invalid email address.' })
    .refine((email) => email.endsWith('.edu.in'), {
      message: 'Registration is restricted to institutional (.edu.in) emails only.',
    }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  personalMeetLink: z.string().url({ message: 'Please enter a valid Google Meet URL.' }),
});

export default function SignUpPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: 'onChange', // Validate on change to disable button
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      personalMeetLink: '',
    },
  });

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      const userDoc = {
        uid: user.uid,
        displayName: values.displayName,
        email: values.email,
        credits: 10,
        personalMeetLink: values.personalMeetLink,
        skillsToLearn: [],
        verifiedSkills: [],
        createdAt: serverTimestamp(),
        avatarUrl: `https://picsum.photos/seed/${user.uid}/200/200`
      };

      setDocumentNonBlocking(doc(firestore, 'users', user.uid), userDoc, { merge: false });

    } catch (e: any) {
      setError(e.message);
    }
  }

  const { isValid } = form.formState;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
        <div className="mx-auto flex w-full max-w-sm flex-col items-center justify-center space-y-6">
             <Link href="/" className="flex items-center gap-3 mb-4">
                <Handshake className="h-10 w-10 text-primary" />
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    SkillSwap Connect
                </h1>
            </Link>
            <Card className="w-full">
            <CardHeader>
                <CardTitle>Create an account</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                    control={form.control}
                    name="displayName"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                            <Input placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                            <Input placeholder="student@college.edu.in" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                            <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="personalMeetLink"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Personal Google Meet Link</FormLabel>
                        <FormControl>
                            <Input placeholder="https://meet.google.com/xxx-xxxx-xxx" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    {error && <p className="text-sm font-medium text-destructive">{error}</p>}
                    <Button type="submit" className="w-full" disabled={!isValid}>
                    Sign Up
                    </Button>
                </form>
                </Form>
                <div className="mt-4 text-center text-sm">
                    Already have an account?{' '}
                    <Link href="/login" className="underline">
                        Login
                    </Link>
                </div>
            </CardContent>
            </Card>
        </div>
    </div>
  );
}
