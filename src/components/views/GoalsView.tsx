'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Target, Trash2 } from 'lucide-react';
import { useEgo } from '@/components/providers/EgoProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DIMENSIONS } from '@/lib/constants';
import { DimensionId, GoalHorizon, GoalStatus } from '@/lib/types';
import { generateId, getTodayISO } from '@/lib/utils';

const HORIZONS: { value: GoalHorizon; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: '90_day', label: '90-Day' },
];

export function GoalsView() {
  const { state, upsertGoal, deleteGoal } = useEgo();
  const [filterHorizon, setFilterHorizon] = useState<GoalHorizon | 'all'>('all');
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dimensionId, setDimensionId] = useState<DimensionId>('career');
  const [horizon, setHorizon] = useState<GoalHorizon>('weekly');
  const [startDate, setStartDate] = useState(getTodayISO());
  const [targetDate, setTargetDate] = useState(getTodayISO());
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    return state.goals.filter((g) => filterHorizon === 'all' || g.horizon === filterHorizon);
  }, [state.goals, filterHorizon]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    upsertGoal({
      id: generateId('goal'),
      title: title.trim(),
      description: description.trim(),
      dimensionId,
      horizon,
      startDate,
      targetDate,
      progress: 0,
      status: 'active',
      notes: notes.trim(),
    });
    setTitle('');
    setDescription('');
    setNotes('');
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Goal Management</h1>
          <p className="text-sm text-muted-foreground">
            Daily, weekly, monthly, and 90-day outcomes linked to your eight dimensions.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> New Goal
        </Button>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFilterHorizon('all')}
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
            filterHorizon === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-muted-foreground'
          }`}
        >
          All Horizons
        </button>
        {HORIZONS.map((h) => (
          <button
            key={h.value}
            type="button"
            onClick={() => setFilterHorizon(h.value)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
              filterHorizon === h.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground'
            }`}
          >
            {h.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 p-8 text-center">
              <Target className="h-6 w-6 text-muted-foreground" />
              <p className="text-sm font-medium">No goals in this horizon yet</p>
              <p className="text-xs text-muted-foreground">
                Define a clear, measurable goal with start and target dates.
              </p>
            </CardContent>
          </Card>
        ) : (
          filtered.map((goal) => {
            const dim = DIMENSIONS.find((d) => d.id === goal.dimensionId);
            return (
              <Card key={goal.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold">{goal.title}</h3>
                        <Badge variant="outline" className="text-[11px]">
                          {dim?.shortName}
                        </Badge>
                        <Badge variant="secondary" className="text-[11px] uppercase">
                          {goal.horizon.replace('_', '-')}
                        </Badge>
                        <Badge
                          variant={goal.status === 'completed' ? 'success' : 'accent'}
                          className="text-[11px] capitalize"
                        >
                          {goal.status}
                        </Badge>
                      </div>
                      {goal.description && (
                        <p className="mt-1 text-xs text-muted-foreground">{goal.description}</p>
                      )}
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {goal.startDate} → {goal.targetDate}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteGoal(goal.id)}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{goal.progress}%</span>
                    </div>
                    <Progress value={goal.progress} indicatorColor={dim?.accentColor} />
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={goal.progress}
                        onChange={(e) => {
                          const p = Number(e.target.value);
                          const status: GoalStatus = p === 100 ? 'completed' : 'active';
                          upsertGoal({ ...goal, progress: p, status });
                        }}
                        className="w-full accent-primary"
                      />
                    </div>
                  </div>
                  {goal.notes && (
                    <p className="text-xs text-muted-foreground">Notes: {goal.notes}</p>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Goal</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3">
            <Input
              required
              placeholder="Goal title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Textarea
              placeholder="Description & success criteria"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Dimension</label>
                <Select
                  value={dimensionId}
                  onValueChange={(v) => setDimensionId(v as DimensionId)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DIMENSIONS.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.shortName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Horizon</label>
                <Select value={horizon} onValueChange={(v) => setHorizon(v as GoalHorizon)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HORIZONS.map((h) => (
                      <SelectItem key={h.value} value={h.value}>
                        {h.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Target Date</label>
                <Input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                />
              </div>
            </div>
            <Input
              placeholder="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button type="submit" className="w-full">
              Save Goal
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
