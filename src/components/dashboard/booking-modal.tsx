'use client';

import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { User, AvailabilitySlot } from '@/lib/types';
import { Calendar, Clock, AlertTriangle } from 'lucide-react';
import { format, parse } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  mentor: User;
  currentUser: User;
  onBookSession: (mentor: User, slot: AvailabilitySlot, skill: string) => void;
}

export function BookingModal({ isOpen, onClose, mentor, currentUser, onBookSession }: BookingModalProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string>('');
  const { toast } = useToast();

  const sortedAvailability = useMemo(() => {
    if (!mentor.availability) return [];
    const now = new Date();
    // Filter out past slots and sort remaining
    return [...mentor.availability]
      .filter(slot => {
        try {
          const slotEnd = new Date(`${slot.date}T${slot.endTime}`);
          return slotEnd > now;
        } catch {
          return false;
        }
      })
      .sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.startTime}`);
        const dateB = new Date(`${b.date}T${b.startTime}`);
        return dateA.getTime() - dateB.getTime();
      });
  }, [mentor.availability]);

  const handleBookClick = () => {
    if (!selectedSlotId || !selectedSkill) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please select a skill and a time slot to book.',
      });
      return;
    }
    const selectedSlot = sortedAvailability.find(slot => slot.id === selectedSlotId);
    if (selectedSlot) {
      onBookSession(mentor, selectedSlot, selectedSkill);
    }
  };

  const formatSlot = (slot: AvailabilitySlot) => {
    try {
      const datePart = format(parse(slot.date, 'yyyy-MM-dd', new Date()), 'E, MMM dd');
      const startPart = format(parse(slot.startTime, 'HH:mm', new Date()), 'h:mm a');
      const endPart = format(parse(slot.endTime, 'HH:mm', new Date()), 'h:mm a');
      return { datePart, timePart: `${startPart} - ${endPart}` };
    } catch (e) {
      return { datePart: 'Invalid Date', timePart: '' };
    }
  };
  
  const hasCredits = currentUser.credits > 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Book a Session with {mentor.displayName}</DialogTitle>
          <DialogDescription>
            Select a skill you want to learn and choose an available time slot.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
           {!hasCredits && (
             <div className="rounded-lg border-l-4 border-destructive bg-destructive/10 p-4 text-destructive-foreground">
                <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 mt-0.5" />
                    <div>
                        <h4 className="font-semibold">No Credits Remaining</h4>
                        <p className="text-sm">You need at least 1 credit to book a session. Earn credits by teaching others.</p>
                    </div>
                </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="skill-select">Skill to Learn</Label>
            <Select onValueChange={setSelectedSkill} value={selectedSkill}>
              <SelectTrigger id="skill-select" className="w-full" disabled={!hasCredits}>
                <SelectValue placeholder="Select a skill..." />
              </SelectTrigger>
              <SelectContent>
                {currentUser.skillsToLearn.length > 0 ? (
                  currentUser.skillsToLearn.map(skill => (
                    <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                  ))
                ) : (
                  <div className="p-4 text-sm text-muted-foreground">Add skills you want to learn on your dashboard first.</div>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Available Time Slots</Label>
            {sortedAvailability.length > 0 ? (
              <RadioGroup
                value={selectedSlotId || ''}
                onValueChange={setSelectedSlotId}
                className="max-h-60 overflow-y-auto pr-2"
                disabled={!hasCredits}
              >
                <div className="space-y-2">
                {sortedAvailability.map(slot => {
                  const { datePart, timePart } = formatSlot(slot);
                  return (
                    <Label
                      key={slot.id}
                      htmlFor={slot.id}
                      className={cn(
                        'flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent/50',
                        selectedSlotId === slot.id && 'border-primary ring-2 ring-primary bg-primary/5',
                        !hasCredits && 'cursor-not-allowed opacity-50'
                      )}
                    >
                      <div className="flex flex-col">
                        <span className="font-semibold flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground" /> {datePart}</span>
                        <span className="text-sm text-muted-foreground flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" /> {timePart}</span>
                      </div>
                      <RadioGroupItem value={slot.id} id={slot.id} />
                    </Label>
                  );
                })}
                </div>
              </RadioGroup>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center">
                <Calendar className="mb-2 h-8 w-8 text-muted-foreground/50" />
                <p className="font-semibold text-sm">No upcoming slots</p>
                <p className="mt-1 text-xs text-muted-foreground">{mentor.displayName} has not added their availability yet.</p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleBookClick} disabled={!selectedSlotId || !selectedSkill || !hasCredits}>
            Send Request (1 Credit)
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
