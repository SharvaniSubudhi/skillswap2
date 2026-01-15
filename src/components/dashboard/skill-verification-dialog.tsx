'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { generateSkillTest } from '@/ai/flows/skill-test-generator';
import type { SkillTestOutput } from '@/lib/types';
import { Quiz } from './quiz';
import { Badge, ProficiencyLevel, VerifiedSkill } from '@/lib/types';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface SkillVerificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  existingSkills: VerifiedSkill[];
}

const formSchema = z.object({
  skill: z.string().min(2, { message: 'Skill name must be at least 2 characters.' }),
  level: z.enum(['Basic', 'Intermediate', 'Advanced'], {
    required_error: 'Please select a proficiency level.',
  }),
});

type FormValues = z.infer<typeof formSchema>;

export function SkillVerificationDialog({
  open,
  onOpenChange,
  userId,
  existingSkills
}: SkillVerificationDialogProps) {
  const [view, setView] = useState<'form' | 'quiz' | 'result'>('form');
  const [isLoading, setIsLoading] = useState(false);
  const [quizData, setQuizData] = useState<SkillTestOutput | null>(null);
  const [testResult, setTestResult] = useState<{ score: number; total: number, badge: Badge | null } | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { skill: '', level: undefined },
  });

  const resetState = () => {
    form.reset();
    setView('form');
    setIsLoading(false);
    setQuizData(null);
    setTestResult(null);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      resetState();
    }
    onOpenChange(isOpen);
  };

  const onStartTest = async (values: FormValues) => {
    setIsLoading(true);
    try {
      const data = await generateSkillTest({
        skill: values.skill,
        level: values.level as ProficiencyLevel,
      });
      setQuizData(data);
      setView('quiz');
    } catch (error: any) {
      console.error('Failed to generate skill test:', error);
      toast({
        variant: 'destructive',
        title: 'Error Generating Test',
        description: error.message || 'Could not generate the test. The AI service may be busy. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onQuizComplete = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    let badge: Badge | null = null;
    if (percentage >= 90) {
      badge = 'Gold';
    } else if (percentage >= 80) {
      badge = 'Silver';
    } else if (percentage >= 70) {
      badge = 'Bronze';
    }

    setTestResult({ score, total, badge });

    if (badge) {
      const newSkill: VerifiedSkill = {
        skill: form.getValues('skill'),
        level: form.getValues('level') as ProficiencyLevel,
        badge: badge,
      };

      const userRef = doc(firestore, 'users', userId);
      const updatedSkills = [...existingSkills, newSkill];
      updateDocumentNonBlocking(userRef, { verifiedSkills: updatedSkills });

       toast({
        title: 'Skill Verified!',
        description: `You earned a ${badge} badge for ${newSkill.skill}!`,
      });

    } else {
        toast({
            variant: 'destructive',
            title: 'Test Failed',
            description: `You scored ${score}/${total}. You need at least 70% to pass.`,
        });
    }

    setView('result');
  };

  const renderContent = () => {
    switch (view) {
      case 'quiz':
        return quizData ? (
          <Quiz
            questions={quizData.questions}
            onComplete={onQuizComplete}
          />
        ) : null;
      case 'result':
        return (
          <div className="text-center py-8">
            <h2 className="text-2xl font-bold mb-2">Test Complete!</h2>
            <p className="text-lg">Your Score: {testResult?.score} / {testResult?.total}</p>
            {testResult?.badge ? (
              <p className="mt-4 text-xl font-semibold text-primary">
                Congratulations! You earned a {testResult.badge} badge!
              </p>
            ) : (
              <p className="mt-4 text-xl font-semibold text-destructive">
                You did not pass. A score of 70% is required.
              </p>
            )}
            <DialogFooter className="mt-6">
                <Button onClick={() => handleOpenChange(false)}>Close</Button>
            </DialogFooter>
          </div>
        );
      case 'form':
      default:
        return (
          <>
            <DialogHeader>
              <DialogTitle>Verify a New Skill</DialogTitle>
              <DialogDescription>
                Select a skill and proficiency level to take a verification test.
                Passing with 70% or more will add a badge to your profile.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onStartTest)} className="space-y-4 py-4">
                <FormField
                  control={form.control}
                  name="skill"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Skill Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Java, React, SQL" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="level"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Proficiency Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Basic">Basic</SelectItem>
                          <SelectItem value="Intermediate">Intermediate</SelectItem>
                          <SelectItem value="Advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : 'Take Test'}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
