'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BookMarked, Mic, Play, Plus, Square, Trash2 } from 'lucide-react';
import { useEgo } from '@/components/providers/EgoProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SPEAKING_PROMPTS } from '@/lib/constants';
import { SpeakingExerciseType } from '@/lib/types';
import { getTodayISO } from '@/lib/utils';

const SELF_TAG_OPTIONS = ['Clear', 'Structured', 'Confident', 'Too Fast', 'Filler-Heavy'];

interface CommunicationViewProps {
  initialPrompt?: string | null;
  onClearInitialPrompt?: () => void;
}

export function CommunicationView({
  initialPrompt,
  onClearInitialPrompt,
}: CommunicationViewProps) {
  const { state, addSpeakingSession, addVocabulary, deleteVocabulary } = useEgo();

  const [exerciseType, setExerciseType] = useState<SpeakingExerciseType>('daily_prompt');
  const [promptIndex, setPromptIndex] = useState(0);
  const [customPrompt, setCustomPrompt] = useState<string | null>(initialPrompt || null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sessionNotes, setSessionNotes] = useState('');

  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<'idle' | 'granted' | 'denied'>('idle');
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [pronunciation, setPronunciation] = useState('');
  const [example, setExample] = useState('');

  useEffect(() => {
    if (initialPrompt) {
      setCustomPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  const prompts = SPEAKING_PROMPTS[exerciseType];
  const currentPrompt = customPrompt || prompts[promptIndex % prompts.length];

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setPermissionStatus('granted');
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setRecordedAudioUrl(reader.result as string);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setSecondsElapsed(0);
      setTimerRunning(true);
    } catch {
      setPermissionStatus('denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setTimerRunning(false);
  };

  const handleSaveSession = () => {
    addSpeakingSession({
      sessionDate: getTodayISO(),
      exerciseType,
      prompt: currentPrompt,
      durationSeconds: secondsElapsed,
      audioDataUrl: recordedAudioUrl || undefined,
      tags: selectedTags,
      notes: sessionNotes,
    });
    setRecordedAudioUrl(null);
    setSessionNotes('');
    setSelectedTags([]);
    setSecondsElapsed(0);
  };

  const handleAddVocab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim() || !meaning.trim()) return;
    addVocabulary({
      word: word.trim(),
      meaning: meaning.trim(),
      pronunciationNote: pronunciation.trim(),
      exampleSentence: example.trim(),
      learnedDate: getTodayISO(),
    });
    setWord('');
    setMeaning('');
    setPronunciation('');
    setExample('');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Communication Practice</h1>
        <p className="text-sm text-muted-foreground">
          Two-minute speaking drills, voice recording, self-tag feedback, PREP framework, and vocabulary journal.
        </p>
      </div>

      <Tabs defaultValue="speaking">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="speaking">Speaking Studio</TabsTrigger>
          <TabsTrigger value="vocabulary">Vocabulary Journal</TabsTrigger>
          <TabsTrigger value="history">Saved Recordings ({state.speakingSessions.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="speaking" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Practice Mode</CardTitle>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['daily_prompt', 'Daily Prompt'],
                      ['storytelling', 'Storytelling'],
                      ['prep', 'PREP Framework'],
                      ['presentation', 'Weekly Challenge'],
                    ] as [SpeakingExerciseType, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setExerciseType(key);
                        setCustomPrompt(null);
                        onClearInitialPrompt?.();
                        setPromptIndex(0);
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        exerciseType === key && !customPrompt
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-muted-foreground'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-xl border border-border bg-secondary/30 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline">
                    {customPrompt ? 'From Curiosity Hub' : 'Prompt'}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCustomPrompt(null);
                      onClearInitialPrompt?.();
                      setPromptIndex((i) => i + 1);
                    }}
                  >
                    Next Prompt
                  </Button>
                </div>
                <p className="mt-2 text-base font-medium leading-relaxed">{currentPrompt}</p>
                {exerciseType === 'prep' && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Structure: Point → Reason → Example → Point
                  </p>
                )}
              </div>

              <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-border p-5 sm:flex-row">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    2-Minute Speaking Timer
                  </p>
                  <p className="mt-1 font-mono text-3xl font-semibold tracking-tight">
                    {formatTimer(secondsElapsed)}{' '}
                    <span className="text-sm font-normal text-muted-foreground">/ 02:00</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isRecording ? (
                    <Button onClick={startRecording}>
                      <Mic className="h-4 w-4" /> Record Voice
                    </Button>
                  ) : (
                    <Button variant="destructive" onClick={stopRecording}>
                      <Square className="h-4 w-4" /> Stop Recording
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => setTimerRunning((r) => !r)}
                    disabled={isRecording}
                  >
                    {timerRunning ? 'Pause Timer' : 'Timer Only'}
                  </Button>
                </div>
              </div>

              {permissionStatus === 'denied' && (
                <p className="text-xs text-destructive">
                  Microphone permission was declined. Enable microphone access in your browser settings to record audio, or use the timer-only mode.
                </p>
              )}

              {recordedAudioUrl && (
                <div className="space-y-2 rounded-lg border border-border p-3">
                  <p className="text-xs font-medium text-muted-foreground">Preview Recording</p>
                  <audio controls src={recordedAudioUrl} className="w-full" />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Quick Self-Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SELF_TAG_OPTIONS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Self-Review Notes (pacing, filler words, clarity)
                </label>
                <Textarea
                  placeholder="How clear was your structure? What would you refine on a second take?"
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                />
              </div>

              <Button onClick={handleSaveSession} className="w-full sm:w-auto">
                Save Speaking Session
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vocabulary" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BookMarked className="h-4 w-4" /> Add Vocabulary Word
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddVocab} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  placeholder="Word (e.g., Succinct)"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  required
                />
                <Input
                  placeholder="Pronunciation note (e.g., suhk-SINGKT)"
                  value={pronunciation}
                  onChange={(e) => setPronunciation(e.target.value)}
                />
                <Input
                  className="sm:col-span-2"
                  placeholder="Meaning"
                  value={meaning}
                  onChange={(e) => setMeaning(e.target.value)}
                  required
                />
                <Input
                  className="sm:col-span-2"
                  placeholder="Example sentence"
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                />
                <Button type="submit" className="sm:w-fit">
                  <Plus className="h-4 w-4" /> Save Word
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {state.vocabulary.length === 0 ? (
              <p className="text-sm text-muted-foreground">No vocabulary entries yet.</p>
            ) : (
              state.vocabulary.map((v) => (
                <Card key={v.id}>
                  <CardContent className="flex items-start justify-between gap-3 p-4">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-semibold">{v.word}</span>
                        {v.pronunciationNote && (
                          <span className="font-mono text-xs text-muted-foreground">
                            /{v.pronunciationNote}/
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm">{v.meaning}</p>
                      {v.exampleSentence && (
                        <p className="mt-1 text-xs italic text-muted-foreground">
                          &ldquo;{v.exampleSentence}&rdquo;
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteVocabulary(v.id)}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-3">
          {state.speakingSessions.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-sm text-muted-foreground">
                No speaking sessions saved yet. Record a 2-minute drill to track your articulation progress.
              </CardContent>
            </Card>
          ) : (
            state.speakingSessions.map((s) => (
              <Card key={s.id}>
                <CardContent className="space-y-2 p-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="capitalize">
                      {s.exerciseType.replace('_', ' ')} · {s.sessionDate}
                    </span>
                    <span className="font-mono">{formatTimer(s.durationSeconds)}</span>
                  </div>
                  <p className="text-sm font-medium">{s.prompt}</p>
                  {s.tags && s.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {s.tags.map((t) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {s.audioDataUrl && (
                    <div className="flex items-center gap-2 pt-1">
                      <Play className="h-3.5 w-3.5 text-muted-foreground" />
                      <audio controls src={s.audioDataUrl} className="h-8 w-full" />
                    </div>
                  )}
                  {s.notes && <p className="text-xs text-muted-foreground">{s.notes}</p>}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
