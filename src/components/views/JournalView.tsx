'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, Lock, Plus, Search } from 'lucide-react';
import { useEgo } from '@/components/providers/EgoProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MoodType } from '@/lib/types';
import { getTodayISO } from '@/lib/utils';

const MOODS: { value: MoodType; label: string }[] = [
  { value: 'grounded', label: 'Grounded' },
  { value: 'energized', label: 'Energized' },
  { value: 'focused', label: 'Focused' },
  { value: 'reflective', label: 'Reflective' },
  { value: 'grateful', label: 'Grateful' },
  { value: 'challenged', label: 'Challenged' },
];

export function JournalView() {
  const { state, upsertJournal } = useEgo();

  const [entryDate, setEntryDate] = useState(getTodayISO());
  const [mood, setMood] = useState<MoodType>('grounded');
  const [tagsInput, setTagsInput] = useState('');
  const [learnedToday, setLearnedToday] = useState('');
  const [madeHappy, setMadeHappy] = useState('');
  const [challengedMe, setChallengedMe] = useState('');
  const [whereImproved, setWhereImproved] = useState('');
  const [doDifferently, setDoDifferently] = useState('');
  const [freeNotes, setFreeNotes] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    upsertJournal({
      id: `journal-${entryDate}`,
      entryDate,
      mood,
      tags,
      learnedToday: learnedToday.trim(),
      madeHappy: madeHappy.trim(),
      challengedMe: challengedMe.trim(),
      whereImproved: whereImproved.trim(),
      doDifferently: doDifferently.trim(),
      freeNotes: freeNotes.trim(),
      isPrivate: true,
    });
  };

  const loadEntryForDate = (dt: string) => {
    setEntryDate(dt);
    const existing = state.journals.find((j) => j.entryDate === dt);
    if (existing) {
      setMood(existing.mood);
      setTagsInput(existing.tags.join(', '));
      setLearnedToday(existing.learnedToday);
      setMadeHappy(existing.madeHappy);
      setChallengedMe(existing.challengedMe);
      setWhereImproved(existing.whereImproved);
      setDoDifferently(existing.doDifferently);
      setFreeNotes(existing.freeNotes);
    } else {
      setTagsInput('');
      setLearnedToday('');
      setMadeHappy('');
      setChallengedMe('');
      setWhereImproved('');
      setDoDifferently('');
      setFreeNotes('');
    }
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.journals.filter((j) => {
      if (!q) return true;
      return (
        j.entryDate.includes(q) ||
        j.tags.some((t) => t.toLowerCase().includes(q)) ||
        j.learnedToday.toLowerCase().includes(q) ||
        j.madeHappy.toLowerCase().includes(q) ||
        j.challengedMe.toLowerCase().includes(q) ||
        j.freeNotes.toLowerCase().includes(q)
      );
    });
  }, [state.journals, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Journal &amp; Reflection</h1>
          <p className="text-sm text-muted-foreground">
            Private daily reflections, mood tracking, and searchable entries.
          </p>
        </div>
        <Badge variant="outline" className="w-fit gap-1.5">
          <Lock className="h-3 w-3" /> Private Entries
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Daily Reflection</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> Date
                  </label>
                  <Input
                    type="date"
                    value={entryDate}
                    onChange={(e) => loadEntryForDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Mood</label>
                  <Select value={mood} onValueChange={(v) => setMood(v as MoodType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MOODS.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Tags (comma separated)</label>
                  <Input
                    placeholder="focus, clarity, work"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  What did I learn today?
                </label>
                <Textarea
                  value={learnedToday}
                  onChange={(e) => setLearnedToday(e.target.value)}
                  placeholder="Insights, technical lessons, or human observations..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  What made me happy?
                </label>
                <Textarea
                  value={madeHappy}
                  onChange={(e) => setMadeHappy(e.target.value)}
                  placeholder="Moments of calm, progress, or connection..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  What challenged me?
                </label>
                <Textarea
                  value={challengedMe}
                  onChange={(e) => setChallengedMe(e.target.value)}
                  placeholder="Friction, resistance, or tough decisions..."
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Where did I improve?
                  </label>
                  <Textarea
                    value={whereImproved}
                    onChange={(e) => setWhereImproved(e.target.value)}
                    placeholder="Small wins in discipline or mindset..."
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    What should I do differently tomorrow?
                  </label>
                  <Textarea
                    value={doDifferently}
                    onChange={(e) => setDoDifferently(e.target.value)}
                    placeholder="One concrete adjustment..."
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Additional Notes</label>
                <Textarea
                  value={freeNotes}
                  onChange={(e) => setFreeNotes(e.target.value)}
                  placeholder="Freeform thoughts..."
                />
              </div>

              <Button type="submit" className="w-full sm:w-auto">
                <Plus className="h-4 w-4" /> Save Reflection
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Calendar / Searchable Archive */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Journal Archive</CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search reflections or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[640px] overflow-y-auto">
            {filteredEntries.length === 0 ? (
              <p className="text-xs text-muted-foreground">No matching journal entries yet.</p>
            ) : (
              filteredEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => loadEntryForDate(entry.entryDate)}
                  className="w-full rounded-lg border border-border p-3 text-left transition-colors hover:bg-secondary/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">{entry.entryDate}</span>
                    <Badge variant="secondary" className="capitalize text-[10px]">
                      {entry.mood}
                    </Badge>
                  </div>
                  {entry.learnedToday && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {entry.learnedToday}
                    </p>
                  )}
                  {entry.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {entry.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
