'use client';

import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useEgo } from '@/components/providers/EgoProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DIMENSIONS } from '@/lib/constants';
import { DimensionId } from '@/lib/types';
import { getTodayISO } from '@/lib/utils';

export function ReviewsView() {
  const { state, metrics, upsertReview } = useEgo();

  const [reviewType, setReviewType] = useState<'weekly' | 'monthly'>('weekly');
  const [ratings, setRatings] = useState<Record<DimensionId, number>>({
    mental: 7,
    communication: 7,
    physical: 7,
    intellectual: 7,
    career: 7,
    emotional: 7,
    personality: 7,
    exploration: 7,
  });
  const [reflections, setReflections] = useState('');
  const [achievements, setAchievements] = useState('');
  const [focusAreas, setFocusAreas] = useState('');

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    const today = getTodayISO();
    upsertReview({
      id: `review-${reviewType}-${today}`,
      reviewType,
      periodStart: today,
      periodEnd: today,
      dimensionRatings: ratings,
      reflections: reflections.trim(),
      achievements: achievements.trim(),
      focusAreas: focusAreas.trim(),
    });
  };

  const completedTopics = state.learningTopics.filter((t) => t.isCompleted).length;
  const speakingSessions = state.speakingSessions.length;
  const techDone = state.technicalLearning.filter((t) => t.status === 'completed').length;
  const goalsDone = state.goals.filter((g) => g.status === 'completed').length;

  const radarData = metrics.dimensionMetrics.map((d) => ({
    dimension: d.shortName,
    weekly: d.weeklyPercent,
    rating: ratings[d.dimensionId] * 10,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Weekly &amp; Monthly Reviews</h1>
        <p className="text-sm text-muted-foreground">
          Measure consistency trends, 8-dimension balance, strongest vs. weakest areas, and self-ratings (1–10).
        </p>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Weekly Consistency</p>
            <p className="mt-1 text-2xl font-semibold">{metrics.weeklyPercent}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Strongest Dimension</p>
            <p className="mt-1 text-lg font-semibold">
              {metrics.strongestDimension?.shortName || '—'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Needs Attention</p>
            <p className="mt-1 text-lg font-semibold">
              {metrics.weakestDimension?.shortName || '—'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Topics / Speaking / Tech</p>
            <p className="mt-1 text-lg font-semibold">
              {completedTopics} / {speakingSessions} / {techDone}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">8-Dimension Balance (Radar)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 10 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Weekly %"
                  dataKey="weekly"
                  stroke="#0284C7"
                  fill="#0284C7"
                  fillOpacity={0.22}
                />
                <Radar
                  name="Self-Rating"
                  dataKey="rating"
                  stroke="#4F46E5"
                  fill="#4F46E5"
                  fillOpacity={0.1}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">7-Day Consistency Trend (%)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.consistencyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="completion"
                  stroke="#2563EB"
                  fill="#2563EB"
                  fillOpacity={0.12}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Dimension Weekly Progress (%)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.dimensionMetrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="shortName" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="weeklyPercent" fill="#0F172A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Self-Rating & Review Form */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Self-Assessment &amp; Review</CardTitle>
            <Tabs
              value={reviewType}
              onValueChange={(v) => setReviewType(v as 'weekly' | 'monthly')}
            >
              <TabsList>
                <TabsTrigger value="weekly">Weekly</TabsTrigger>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
              </TabsList>
              <TabsContent value="weekly" className="hidden" />
              <TabsContent value="monthly" className="hidden" />
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveReview} className="space-y-5">
            <div>
              <p className="mb-3 text-xs font-medium text-muted-foreground">
                Rate each dimension (1–10)
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DIMENSIONS.map((dim) => (
                  <div
                    key={dim.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2"
                  >
                    <span className="text-xs font-medium">{dim.shortName}</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={ratings[dim.id]}
                        onChange={(e) =>
                          setRatings((prev) => ({ ...prev, [dim.id]: Number(e.target.value) }))
                        }
                        className="w-24 accent-primary"
                      />
                      <span className="w-6 text-right font-mono text-xs font-semibold">
                        {ratings[dim.id]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  {reviewType === 'weekly' ? 'Weekly Reflections' : 'Monthly Reflections'}
                </label>
                <Textarea
                  value={reflections}
                  onChange={(e) => setReflections(e.target.value)}
                  placeholder="Key patterns and observations..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Personal Achievements ({goalsDone} goals done)
                </label>
                <Textarea
                  value={achievements}
                  onChange={(e) => setAchievements(e.target.value)}
                  placeholder="Wins worth acknowledging..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Areas Needing Improvement
                </label>
                <Textarea
                  value={focusAreas}
                  onChange={(e) => setFocusAreas(e.target.value)}
                  placeholder="What to tighten next period..."
                />
              </div>
            </div>

            <Button type="submit">Save {reviewType === 'weekly' ? 'Weekly' : 'Monthly'} Review</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
