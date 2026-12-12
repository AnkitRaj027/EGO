'use client';

import React, { useMemo, useState } from 'react';
import { Check, Moon, Sparkles } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useEgo } from '@/components/providers/EgoProvider';
import { getTodayISO } from '@/lib/utils';

interface EveningCheckInModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EveningCheckInModal({ open, onOpenChange }: EveningCheckInModalProps) {
  const { state, setActivityStatus, addWorkoutLog, upsertJournal, notify } = useEgo();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [steps, setSteps] = useState('8000');
  const [waterMl, setWaterMl] = useState('2500');
  const [sleepHours, setSleepHours] = useState('7.5');

  const [learnedToday, setLearnedToday] = useState('');
  const [doDifferently, setDoDifferently] = useState('');

  const today = getTodayISO();

  const pendingHabits = useMemo(() => {
    const doneOrSkipped = new Set(
      state.activityLogs
        .filter((l) => l.logDate === today && l.status !== 'pending')
        .map((l) => l.habitId)
    );
    return state.habits.filter((h) => !h.isArchived && !doneOrSkipped.has(h.id)).slice(0, 6);
  }, [state.habits, state.activityLogs, today]);

  const handleFinish = () => {
    addWorkoutLog({
      logDate: today,
      workoutType: 'Evening Check-In',
      durationMinutes: 0,
      steps: Number(steps) || 0,
      waterMl: Number(waterMl) || 0,
      sleepHours: Number(sleepHours) || 0,
      notes: 'Logged via 60-Second Evening Check-In',
    });

    if (learnedToday.trim() || doDifferently.trim()) {
      const existing = state.journals.find((j) => j.entryDate === today);
      upsertJournal({
        id: existing?.id || `journal-${today}`,
        entryDate: today,
        mood: existing?.mood || 'grounded',
        tags: existing?.tags || ['evening-checkin'],
        learnedToday: learnedToday.trim() || existing?.learnedToday || '',
        madeHappy: existing?.madeHappy || '',
        challengedMe: existing?.challengedMe || '',
        whereImproved: existing?.whereImproved || '',
        doDifferently: doDifferently.trim() || existing?.doDifferently || '',
        freeNotes: existing?.freeNotes || '',
        isPrivate: true,
      });
    }

    notify('Evening check-in complete');
    setStep(1);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Moon className="h-4 w-4 text-accent" />
            60-Second Evening Check-In
          </DialogTitle>
          <DialogDescription>
            Step {step} of 3 — wrap up your day cleanly.
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-3">
            <p className="text-xs font-medium text-muted-foreground">
              Remaining Habits ({pendingHabits.length})
            </p>
            {pendingHabits.length === 0 ? (
              <p className="rounded-lg border border-border p-3 text-sm text-emerald-600 dark:text-emerald-400">
                All highlighted habits are already logged today.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {pendingHabits.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border p-2.5"
                  >
                    <span className="text-sm">{h.title}</span>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setActivityStatus(h.id, 'completed', today)}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setActivityStatus(h.id, 'skipped', today)}
                      >
                        Skip
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Button className="w-full" onClick={() => setStep(2)}>
              Next: Physical Stats →
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Today&apos;s Steps</label>
              <Input type="number" value={steps} onChange={(e) => setSteps(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Water Intake (ml)</label>
              <Input type="number" step="100" value={waterMl} onChange={(e) => setWaterMl(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Target / Last Night Sleep (hrs)</label>
              <Input type="number" step="0.5" value={sleepHours} onChange={(e) => setSleepHours(e.target.value)} />
            </div>
            <div className="flex gap-2 pt-1">
              <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button className="flex-1" onClick={() => setStep(3)}>
                Next: Reflection →
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">What did I learn today?</label>
              <Textarea
                placeholder="One key insight..."
                value={learnedToday}
                onChange={(e) => setLearnedToday(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">What should I do differently tomorrow?</label>
              <Textarea
                placeholder="One concrete adjustment..."
                value={doDifferently}
                onChange={(e) => setDoDifferently(e.target.value)}
              />
            </div>
            <div className="flex gap-2 pt-1">
              <Button variant="outline" className="flex-1" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button className="flex-1" onClick={handleFinish}>
                <Sparkles className="h-3.5 w-3.5" /> Complete Day
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
