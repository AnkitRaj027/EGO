'use client';

import React, { useMemo, useState } from 'react';
import { Activity, Droplets, Footprints, Moon, Plus } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useEgo } from '@/components/providers/EgoProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getPastNDates, getTodayISO } from '@/lib/utils';

export function PhysicalView() {
  const { state, addWorkoutLog } = useEgo();

  const [logDate, setLogDate] = useState(getTodayISO());
  const [workoutType, setWorkoutType] = useState('Brisk Walk');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [steps, setSteps] = useState('8000');
  const [waterMl, setWaterMl] = useState('2500');
  const [sleepHours, setSleepHours] = useState('7.5');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addWorkoutLog({
      logDate,
      workoutType: workoutType.trim() || 'Movement',
      durationMinutes: Number(durationMinutes) || 0,
      steps: Number(steps) || 0,
      waterMl: Number(waterMl) || 0,
      sleepHours: Number(sleepHours) || 0,
      notes: notes.trim(),
    });
    setNotes('');
  };

  const weeklyChartData = useMemo(() => {
    const dates = [...getPastNDates(7)].reverse();
    return dates.map((dt) => {
      const dayLogs = state.workoutLogs.filter((w) => w.logDate === dt);
      const mins = dayLogs.reduce((acc, w) => acc + w.durationMinutes, 0);
      const daySteps = dayLogs.reduce((acc, w) => acc + w.steps, 0);
      const d = new Date(`${dt}T12:00:00`);
      return {
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        minutes: mins,
        steps: daySteps,
      };
    });
  }, [state.workoutLogs]);

  const weeklyTotals = useMemo(() => {
    const past7 = new Set(getPastNDates(7));
    const logs = state.workoutLogs.filter((w) => past7.has(w.logDate));
    const totalMinutes = logs.reduce((a, b) => a + b.durationMinutes, 0);
    const avgSteps = logs.length
      ? Math.round(logs.reduce((a, b) => a + b.steps, 0) / logs.length)
      : 0;
    const avgWater = logs.length
      ? Math.round(logs.reduce((a, b) => a + b.waterMl, 0) / logs.length)
      : 0;
    const avgSleep = logs.length
      ? (logs.reduce((a, b) => a + b.sleepHours, 0) / logs.length).toFixed(1)
      : '0.0';
    return { totalMinutes, avgSteps, avgWater, avgSleep };
  }, [state.workoutLogs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Physical Development</h1>
        <p className="text-sm text-muted-foreground">
          Simple daily tracking for movement, steps, hydration, and sleep.
        </p>
      </div>

      {/* Weekly Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Activity className="h-3.5 w-3.5 text-emerald-500" /> Active Minutes (7d)
            </div>
            <p className="mt-2 text-2xl font-semibold">{weeklyTotals.totalMinutes}m</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Footprints className="h-3.5 w-3.5 text-sky-500" /> Avg Steps
            </div>
            <p className="mt-2 text-2xl font-semibold">
              {weeklyTotals.avgSteps.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Droplets className="h-3.5 w-3.5 text-blue-500" /> Avg Water
            </div>
            <p className="mt-2 text-2xl font-semibold">{weeklyTotals.avgWater} ml</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Moon className="h-3.5 w-3.5 text-indigo-500" /> Avg Sleep
            </div>
            <p className="mt-2 text-2xl font-semibold">{weeklyTotals.avgSleep} hrs</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Log Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Log Daily Physical Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Date</label>
                  <Input
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Workout / Activity</label>
                  <Input
                    value={workoutType}
                    onChange={(e) => setWorkoutType(e.target.value)}
                    placeholder="Run, Gym, Walk..."
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Duration (mins)</label>
                  <Input
                    type="number"
                    min="0"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Daily Steps</label>
                  <Input
                    type="number"
                    min="0"
                    value={steps}
                    onChange={(e) => setSteps(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Water Intake (ml)</label>
                  <Input
                    type="number"
                    min="0"
                    step="100"
                    value={waterMl}
                    onChange={(e) => setWaterMl(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Sleep Duration (hrs)</label>
                  <Input
                    type="number"
                    min="0"
                    max="24"
                    step="0.5"
                    value={sleepHours}
                    onChange={(e) => setSleepHours(e.target.value)}
                  />
                </div>
              </div>

              <Input
                placeholder="Notes (energy level, workout focus...)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" /> Save Physical Log
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Weekly Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Weekly Active Minutes</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="minutes" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Exercise History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Exercise &amp; Recovery History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {state.workoutLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No physical logs recorded yet.</p>
          ) : (
            state.workoutLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-sm"
              >
                <div>
                  <p className="font-medium">{log.workoutType}</p>
                  <p className="text-xs text-muted-foreground">{log.logDate}</p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <span>{log.durationMinutes} min</span>
                  <span>{log.steps.toLocaleString()} steps</span>
                  <span>{log.waterMl} ml</span>
                  <span>{log.sleepHours}h sleep</span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
