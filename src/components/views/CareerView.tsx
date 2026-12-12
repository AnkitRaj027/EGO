'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Code2, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useEgo } from '@/components/providers/EgoProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CAREER_CATEGORIES } from '@/lib/constants';
import { CareerCategory, TechnicalItemType, TechnicalStatus } from '@/lib/types';

export function CareerView() {
  const { state, addTechnicalItem, updateTechnicalItem, deleteTechnicalItem } = useEgo();
  const [selectedCategory, setSelectedCategory] = useState<CareerCategory | 'All'>('All');
  const [selectedType, setSelectedType] = useState<TechnicalItemType | 'all'>('all');
  const [addOpen, setAddOpen] = useState(false);

  const [category, setCategory] = useState<CareerCategory>('LLMs and RAG');
  const [itemType, setItemType] = useState<TechnicalItemType>('topic');
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [githubUrl, setGithubUrl] = useState('');
  const [notes, setNotes] = useState('');

  const filteredItems = useMemo(() => {
    return state.technicalLearning.filter(
      (item) =>
        (selectedCategory === 'All' || item.category === selectedCategory) &&
        (selectedType === 'all' || item.itemType === selectedType)
    );
  }, [state.technicalLearning, selectedCategory, selectedType]);

  const completedCount = state.technicalLearning.filter((i) => i.status === 'completed').length;
  const problemsCount = state.technicalLearning.filter((i) => i.itemType === 'coding_problem').length;
  const projectsCount = state.technicalLearning.filter((i) => i.itemType === 'project').length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTechnicalItem({
      category,
      itemType,
      title: title.trim(),
      status: 'in_progress',
      difficulty,
      githubUrl: githubUrl.trim() || undefined,
      notes: notes.trim(),
    });
    setTitle('');
    setGithubUrl('');
    setNotes('');
    setAddOpen(false);
  };

  const cycleStatus = (id: string, current: TechnicalStatus) => {
    const next: TechnicalStatus =
      current === 'planned' ? 'in_progress' : current === 'in_progress' ? 'completed' : 'planned';
    updateTechnicalItem(id, {
      status: next,
      completedAt: next === 'completed' ? new Date().toISOString() : undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Career &amp; Technical Excellence</h1>
          <p className="text-sm text-muted-foreground">
            Track technical topics, coding problems, AI systems, projects, and interview prep.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Log Technical Item
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Completed</p>
            <p className="mt-1 text-2xl font-semibold">{completedCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Coding Problems</p>
            <p className="mt-1 text-2xl font-semibold">{problemsCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Projects</p>
            <p className="mt-1 text-2xl font-semibold">{projectsCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Category Chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
            selectedCategory === 'All'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-muted-foreground'
          }`}
        >
          All Categories
        </button>
        {CAREER_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
              selectedCategory === cat
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Type Filter */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['all', 'All Types'],
            ['goal', 'Learning Goals'],
            ['topic', 'Topics'],
            ['coding_problem', 'Coding Problems'],
            ['project', 'Projects'],
            ['interview', 'Interview Prep'],
          ] as [TechnicalItemType | 'all', string][]
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setSelectedType(val)}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
              selectedType === val
                ? 'border-primary bg-primary/5 text-foreground'
                : 'border-border text-muted-foreground'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Items List */}
      <div className="space-y-2.5">
        {filteredItems.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 p-8 text-center">
              <Code2 className="h-6 w-6 text-muted-foreground" />
              <p className="text-sm font-medium">No technical items logged yet</p>
              <p className="text-xs text-muted-foreground">
                Add a learning goal, coding problem, project milestone, or interview topic.
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredItems.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex items-start justify-between gap-3 p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => cycleStatus(item.id, item.status)}
                    className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground"
                    title="Cycle status"
                  >
                    {item.status === 'completed' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          item.status === 'completed' ? 'line-through text-muted-foreground' : ''
                        }`}
                      >
                        {item.title}
                      </span>
                      <Badge variant="outline" className="text-[11px]">
                        {item.category}
                      </Badge>
                      <Badge variant="secondary" className="text-[11px] capitalize">
                        {item.itemType.replace('_', ' ')}
                      </Badge>
                      {item.difficulty && (
                        <Badge variant="accent" className="text-[11px] capitalize">
                          {item.difficulty}
                        </Badge>
                      )}
                    </div>
                    {item.notes && (
                      <p className="mt-1.5 text-xs text-muted-foreground">{item.notes}</p>
                    )}
                    {item.githubUrl && (
                      <a
                        href={item.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs text-accent hover:underline"
                      >
                        GitHub Repository <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteTechnicalItem(item.id)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Technical Learning</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Category</label>
                <Select value={category} onValueChange={(v) => setCategory(v as CareerCategory)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CAREER_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Type</label>
                <Select value={itemType} onValueChange={(v) => setItemType(v as TechnicalItemType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="goal">Learning Goal</SelectItem>
                    <SelectItem value="topic">Topic</SelectItem>
                    <SelectItem value="coding_problem">Coding Problem</SelectItem>
                    <SelectItem value="project">Project Milestone</SelectItem>
                    <SelectItem value="interview">Interview Prep</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Title</label>
              <Input
                required
                placeholder="e.g., Implement Hybrid BM25 + Vector RAG Pipeline"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Difficulty</label>
                <Select
                  value={difficulty}
                  onValueChange={(v) => setDifficulty(v as 'easy' | 'medium' | 'hard')}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">GitHub URL (optional)</label>
                <Input
                  type="url"
                  placeholder="https://github.com/..."
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Technical Notes</label>
              <Textarea
                placeholder="Key concepts, trade-offs, time complexity, or takeaways..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full">
              Save Technical Item
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
