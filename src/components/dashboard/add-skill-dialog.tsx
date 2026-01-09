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
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface AddSkillDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  existingSkills: string[];
}

const formSchema = z.object({
  skill: z.string().min(2, { message: 'Skill name must be at least 2 characters.' }),
});

type FormValues = z.infer<typeof formSchema>;

export function AddSkillDialog({
  open,
  onOpenChange,
  userId,
  existingSkills
}: AddSkillDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { skill: '' },
  });

  const resetState = () => {
    form.reset();
    setIsLoading(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      resetState();
    }
    onOpenChange(isOpen);
  };

  const onAddSkill = async (values: FormValues) => {
    setIsLoading(true);
    try {
      const userRef = doc(firestore, 'users', userId);
      const updatedSkills = [...existingSkills, values.skill];
      
      updateDocumentNonBlocking(userRef, { skillsToLearn: updatedSkills });

      toast({
        title: 'Skill Added!',
        description: `${values.skill} has been added to your learning goals.`,
      });

      handleOpenChange(false);
    } catch (error) {
      console.error('Failed to add skill:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not add the skill. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add a Skill to Learn</DialogTitle>
          <DialogDescription>
            Enter the name of a skill you want to master.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onAddSkill)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="skill"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Skill Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Python, Figma, Public Speaking" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin" /> : 'Add Skill'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
