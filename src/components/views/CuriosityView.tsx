'use client';

import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Circle, Mic, Plus, Search } from 'lucide-react';
import { useEgo } from '@/components/providers/EgoProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CURIOSITY_SCHEDULE } from '@/lib/constants';
import { LearningTopic } from '@/lib/types';
import { generateId, getTodayISO } from '@/lib/utils';

interface CuriosityViewProps {
  onPracticeSpeaking?: (prompt: string) => void;
}

export function CuriosityView({ onPracticeSpeaking }: CuriosityViewProps) {
  const { state, upsertLearningTopic, toggleTopicCompleted } = useEgo();
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    state.learningTopics[0]?.id || ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualSubject, setManualSubject] = useState(
    CURIOSITY_SCHEDULE[new Date().getDay()].subject
  );

  const selectedTopic = useMemo(() => {
    return (
      state.learningTopics.find((t) => t.id === selectedTopicId) || state.learningTopics[0] || null
    );
  }, [state.learningTopics, selectedTopicId]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.learningTopics.filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.whatILearned.toLowerCase().includes(q)
    );
  }, [state.learningTopics, searchQuery]);

  const updateField = (patch: Partial<LearningTopic>) => {
    if (!selectedTopic) return;
    upsertLearningTopic({ ...selectedTopic, ...patch });
  };

  const handleCreateManualTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim()) return;
    const now = new Date().toISOString();
    const today = getTodayISO();
    const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const topic: LearningTopic = {
      id: generateId('topic'),
      scheduledDate: today,
      dayOfWeek: dayName,
      subject: manualSubject,
      title: manualTitle.trim(),
      whatILearned: '',
      interestingFacts: ['', '', ''],
      personalOpinion: '',
      realWorldExample: '',
      conversationQuestions: ['', ''],
      exploreQuestions: '',
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
    };
    upsertLearningTopic(topic);
    setSelectedTopicId(topic.id);
    setManualTitle('');
    setAddOpen(false);
  };

  const handleSendToSpeaking = () => {
    if (!selectedTopic || !onPracticeSpeaking) return;
    const facts = selectedTopic.interestingFacts.filter(Boolean);
    const summary = facts.length > 0 ? ` (Key facts: ${facts.join('; ')})` : '';
    onPracticeSpeaking(
      `Explain "${selectedTopic.title}" (${selectedTopic.subject}) in 2 minutes using clear structure.${summary}`
    );
  };

  const todayDayNum = new Date().getDay();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Curiosity Hub</h1>
          <p className="text-sm text-muted-foreground">
            Seven-Day Learning System — structured curiosity without fabricated facts.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Add Topic
        </Button>
      </div>

      {/* 7-Day Weekly Subject Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {[1, 2, 3, 4, 5, 6, 0].map((dayIdx) => {
          const item = CURIOSITY_SCHEDULE[dayIdx];
          const isToday = dayIdx === todayDayNum;
          return (
            <div
              key={item.day}
              className={`rounded-xl border p-3 transition-colors ${
                isToday ? 'border-primary bg-primary/5' : 'border-border bg-card'
              }`}
            >
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {item.day.slice(0, 3)}
              </p>
              <p className="mt-1 text-xs font-semibold leading-snug">{item.subject}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Active Topic Editor */}
        <div className="lg:col-span-2">
          {selectedTopic ? (
            <Card>
              <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="accent">{selectedTopic.subject}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {selectedTopic.dayOfWeek} · {selectedTopic.scheduledDate}
                    </span>
                  </div>
                  <Input
                    className="mt-2 text-base font-semibold"
                    value={selectedTopic.title}
                    onChange={(e) => updateField({ title: e.target.value })}
                    placeholder="1. Topic title"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {onPracticeSpeaking && (
                    <Button variant="outline" size="sm" onClick={handleSendToSpeaking}>
                      <Mic className="h-3.5 w-3.5" /> Practice Speaking
                    </Button>
                  )}
                  <Button
                    variant={selectedTopic.isCompleted ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleTopicCompleted(selectedTopic.id)}
                  >
                    {selectedTopic.isCompleted ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> Completed
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" /> Mark Done
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    2. What I learned
                  </label>
                  <Textarea
                    placeholder="Summarize the core insight in your own words..."
                    value={selectedTopic.whatILearned}
                    onChange={(e) => updateField({ whatILearned: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">
                    3. Three interesting facts (verified by you)
                  </label>
                  {[0, 1, 2].map((idx) => (
                    <Input
                      key={idx}
                      placeholder={`Fact ${idx + 1}`}
                      value={selectedTopic.interestingFacts[idx] || ''}
                      onChange={(e) => {
                        const next: [string, string, string] = [
                          ...selectedTopic.interestingFacts,
                        ] as [string, string, string];
                        next[idx] = e.target.value;
                        updateField({ interestingFacts: next });
                      }}
                    />
                  ))}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    4. One personal opinion
                  </label>
                  <Textarea
                    placeholder="What is your independent take on this?"
                    value={selectedTopic.personalOpinion}
                    onChange={(e) => updateField({ personalOpinion: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    5. One real-world example
                  </label>
                  <Textarea
                    placeholder="Where does this show up in real life, history, or work?"
                    value={selectedTopic.realWorldExample}
                    onChange={(e) => updateField({ realWorldExample: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">
                    6. Two conversation questions
                  </label>
                  {[0, 1].map((idx) => (
                    <Input
                      key={idx}
                      placeholder={`Conversation question ${idx + 1}`}
                      value={selectedTopic.conversationQuestions[idx] || ''}
                      onChange={(e) => {
                        const next: [string, string] = [
                          ...selectedTopic.conversationQuestions,
                        ] as [string, string];
                        next[idx] = e.target.value;
                        updateField({ conversationQuestions: next });
                      }}
                    />
                  ))}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    7. Additional questions to explore
                  </label>
                  <Textarea
                    placeholder="Open questions to research next..."
                    value={selectedTopic.exploreQuestions}
                    onChange={(e) => updateField({ exploreQuestions: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>

        {/* Learning History */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="h-4 w-4" /> Learning History
            </CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search discoveries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[600px] overflow-y-auto">
            {filteredHistory.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedTopicId(topic.id)}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  selectedTopic?.id === topic.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:bg-secondary/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {topic.subject} · {topic.scheduledDate}
                  </span>
                  {topic.isCompleted && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  )}
                </div>
                <p className="mt-1 truncate text-sm font-medium">{topic.title}</p>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Learning Topic</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateManualTopic} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Subject</label>
              <Input
                value={manualSubject}
                onChange={(e) => setManualSubject(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Topic Title</label>
              <Input
                placeholder="e.g., Kahneman's System 1 vs System 2"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Create Topic
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
