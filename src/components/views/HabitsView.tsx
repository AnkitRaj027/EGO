'use client';

import React, { useMemo, useState } from 'react';
import { Check, Clock, Edit2, MessageSquare, Plus, SkipForward, Trash2 } from 'lucide-react';
import { useEgo } from '@/components/providers/EgoProvider';
import { DimensionIcon } from '@/components/DimensionIcon';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DIMENSIONS } from '@/lib/constants';
import { DimensionId, Habit, HabitFrequency } from '@/lib/types';
import { getTodayISO } from '@/lib/utils';

interface HabitsViewProps {
  initialDimension?: DimensionId;
}

export function HabitsView({ initialDimension }: HabitsViewProps) {
  const { state, setActivityStatus, updateActivityNotes, addHabit, updateHabit, deleteHabit } =
    useEgo();

  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [filterDim, setFilterDim] = useState<DimensionId | 'all'>(initialDimension || 'all');

  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDim, setNewDim] = useState<DimensionId>(initialDimension || 'mental');
  const [newFreq, setNewFreq] = useState<HabitFrequency>('daily');
  const [newReminder, setNewReminder] = useState('');

  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editFreq, setEditFreq] = useState<HabitFrequency>('daily');
  const [editReminder, setEditReminder] = useState('');

  const [noteTargetHabit, setNoteTargetHabit] = useState<Habit | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const logMap = useMemo(() => {
    const map = new Map<string, { status: string; notes: string }>();
    for (const l of state.activityLogs) {
      if (l.logDate === selectedDate) {
        map.set(l.habitId, { status: l.status, notes: l.notes });
      }
    }
    return map;
  }, [state.activityLogs, selectedDate]);

  const visibleDimensions = DIMENSIONS.filter((d) => filterDim === 'all' || d.id === filterDim);

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addHabit({
      dimensionId: newDim,
      title: newTitle,
      frequency: newFreq,
      reminderTime: newReminder || undefined,
    });
    setNewTitle('');
    setNewReminder('');
    setAddOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHabit || !editTitle.trim()) return;
    updateHabit(editingHabit.id, {
      title: editTitle.trim(),
      frequency: editFreq,
      reminderTime: editReminder || undefined,
    });
    setEditingHabit(null);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTargetHabit) return;
    updateActivityNotes(noteTargetHabit.id, noteDraft, selectedDate);
    setNoteTargetHabit(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Daily Habit Tracker</h1>
          <p className="text-sm text-muted-foreground">
            Every activity is independently trackable across your eight dimensions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-auto"
          />
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" /> Add Activity
          </Button>
        </div>
      </div>

      {/* Dimension Filter Chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFilterDim('all')}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
            filterDim === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          All Dimensions
        </button>
        {DIMENSIONS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setFilterDim(d.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              filterDim === d.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {d.shortName}
          </button>
        ))}
      </div>

      {/* Dimension Sections */}
      <div className="space-y-4">
        {visibleDimensions.map((dim) => {
          const habits = state.habits.filter((h) => !h.isArchived && h.dimensionId === dim.id);
          const doneCount = habits.filter((h) => logMap.get(h.id)?.status === 'completed').length;

          return (
            <Card key={dim.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${dim.accentColor}15`, color: dim.accentColor }}
                  >
                    <DimensionIcon dimensionId={dim.id} className="h-4 w-4" />
                  </span>
                  <div>
                    <CardTitle className="text-base">{dim.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">{dim.description}</p>
                  </div>
                </div>
                <Badge variant="outline">
                  {doneCount}/{habits.length}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-2">
                {habits.length === 0 ? (
                  <p className="py-2 text-xs text-muted-foreground">No activities in this dimension yet.</p>
                ) : (
                  habits.map((habit) => {
                    const entry = logMap.get(habit.id);
                    const status = entry?.status || 'pending';
                    const hasNote = Boolean(entry?.notes);

                    return (
                      <div
                        key={habit.id}
                        className="flex flex-col gap-2 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setActivityStatus(
                                habit.id,
                                status === 'completed' ? 'pending' : 'completed',
                                selectedDate
                              )
                            }
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              status === 'completed'
                                ? 'border-primary bg-primary text-primary-foreground'
                                : status === 'skipped'
                                ? 'border-muted-foreground/40 bg-secondary text-muted-foreground'
                                : 'border-input bg-card hover:border-primary'
                            }`}
                          >
                            {status === 'completed' && <Check className="h-3.5 w-3.5" />}
                            {status === 'skipped' && <SkipForward className="h-3 w-3" />}
                          </button>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-medium ${
                                status === 'completed'
                                  ? 'text-muted-foreground line-through'
                                  : status === 'skipped'
                                  ? 'text-muted-foreground italic'
                                  : ''
                              }`}
                            >
                              {habit.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                              <span className="capitalize">{habit.frequency.replace('_', ' ')}</span>
                              {habit.reminderTime && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" /> {habit.reminderTime}
                                </span>
                              )}
                              {hasNote && (
                                <span className="text-accent">Note: {entry?.notes}</span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setActivityStatus(
                                habit.id,
                                status === 'skipped' ? 'pending' : 'skipped',
                                selectedDate
                              )
                            }
                            title="Skip activity"
                          >
                            <SkipForward className="h-3.5 w-3.5" />
                            <span className="text-xs">{status === 'skipped' ? 'Unskip' : 'Skip'}</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              setNoteTargetHabit(habit);
                              setNoteDraft(entry?.notes || '');
                            }}
                            title="Add note"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              setEditingHabit(habit);
                              setEditTitle(habit.title);
                              setEditFreq(habit.frequency);
                              setEditReminder(habit.reminderTime || '');
                            }}
                            title="Edit activity"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          {!habit.isDefault && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => deleteHabit(habit.id)}
                              title="Delete custom activity"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add Activity Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Custom Activity</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddHabit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Dimension</label>
              <Select value={newDim} onValueChange={(v) => setNewDim(v as DimensionId)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIMENSIONS.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Activity Name</label>
              <Input
                required
                placeholder="e.g., Cold shower or deep focus block"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Frequency</label>
                <Select value={newFreq} onValueChange={(v) => setNewFreq(v as HabitFrequency)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekdays">Weekdays</SelectItem>
                    <SelectItem value="3x_week">3x / week</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Reminder Time</label>
                <Input
                  type="time"
                  value={newReminder}
                  onChange={(e) => setNewReminder(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" className="w-full">
              Save Activity
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Activity Dialog */}
      <Dialog open={Boolean(editingHabit)} onOpenChange={(o) => !o && setEditingHabit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Activity</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Activity Name</label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Frequency</label>
                <Select value={editFreq} onValueChange={(v) => setEditFreq(v as HabitFrequency)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekdays">Weekdays</SelectItem>
                    <SelectItem value="3x_week">3x / week</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Reminder Time</label>
                <Input
                  type="time"
                  value={editReminder}
                  onChange={(e) => setEditReminder(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" className="w-full">
              Update Activity
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Notes Dialog */}
      <Dialog open={Boolean(noteTargetHabit)} onOpenChange={(o) => !o && setNoteTargetHabit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Activity Note</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveNote} className="space-y-4">
            <p className="text-sm text-muted-foreground">{noteTargetHabit?.title}</p>
            <Input
              placeholder="What did you notice or accomplish?"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
            />
            <Button type="submit" className="w-full">
              Save Note
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
