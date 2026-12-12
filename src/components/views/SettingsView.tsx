'use client';

import React, { useEffect, useState } from 'react';
import { Bell, Cloud, Download, LogOut, Moon, Sun, User } from 'lucide-react';
import { useEgo } from '@/components/providers/EgoProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { exportActivityLogsAsCSV, exportStateAsJSON } from '@/lib/storage';

interface SettingsViewProps {
  onOpenAuth: () => void;
}

export function SettingsView({ onOpenAuth }: SettingsViewProps) {
  const { state, isAuthenticated, supabaseReady, updateProfile, signOut, notify } = useEgo();
  const [name, setName] = useState(state.profile.fullName);
  const [timezone, setTimezone] = useState(state.profile.timezone);

  useEffect(() => {
    setName(state.profile.fullName);
    setTimezone(state.profile.timezone);
  }, [state.profile.fullName, state.profile.timezone]);

  const prefs = state.profile.notificationPreferences;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: name.trim(),
      timezone: timezone.trim() || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    });
  };

  const requestBrowserNotifications = async () => {
    if (!('Notification' in window)) {
      notify('Browser notifications are not supported here');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      notify('Notifications enabled');
    } else {
      notify('Notification permission declined');
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings &amp; Preferences</h1>
        <p className="text-sm text-muted-foreground">
          Manage your profile, timezone, theme, reminders, cloud sync, and data exports.
        </p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4" /> Profile &amp; Timezone
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Display Name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Timezone</label>
              <Input value={timezone} onChange={(e) => setTimezone(e.target.value)} />
            </div>
            <Button type="submit" className="sm:w-fit">
              Save Profile
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Theme */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sun className="h-4 w-4" /> Appearance
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Theme</p>
            <p className="text-xs text-muted-foreground">Choose light, dark, or system default</p>
          </div>
          <Select
            value={state.profile.theme}
            onValueChange={(v) => updateProfile({ theme: v as 'light' | 'dark' | 'system' })}
          >
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="system">System</SelectItem>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">
                <span className="flex items-center gap-1.5">
                  <Moon className="h-3.5 w-3.5" /> Dark
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Notifications & Reminders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4" /> Reminders &amp; Notifications
          </CardTitle>
          <Button variant="outline" size="sm" onClick={requestBrowserNotifications}>
            Enable Browser Alerts
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Daily Activities</p>
              <p className="text-xs text-muted-foreground">Morning check-in reminder</p>
            </div>
            <div className="flex items-center gap-3">
              <Input
                type="time"
                className="w-28"
                value={prefs.dailyTime}
                onChange={(e) =>
                  updateProfile({
                    notificationPreferences: { ...prefs, dailyTime: e.target.value },
                  })
                }
              />
              <Switch
                checked={prefs.dailyActivities}
                onCheckedChange={(v) =>
                  updateProfile({
                    notificationPreferences: { ...prefs, dailyActivities: v },
                  })
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Learning Topics</p>
              <p className="text-xs text-muted-foreground">Curiosity Hub daily subject</p>
            </div>
            <div className="flex items-center gap-3">
              <Input
                type="time"
                className="w-28"
                value={prefs.learningTime}
                onChange={(e) =>
                  updateProfile({
                    notificationPreferences: { ...prefs, learningTime: e.target.value },
                  })
                }
              />
              <Switch
                checked={prefs.learningTopics}
                onCheckedChange={(v) =>
                  updateProfile({
                    notificationPreferences: { ...prefs, learningTopics: v },
                  })
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Speaking Exercises</p>
              <p className="text-xs text-muted-foreground">2-minute communication drill</p>
            </div>
            <div className="flex items-center gap-3">
              <Input
                type="time"
                className="w-28"
                value={prefs.speakingTime}
                onChange={(e) =>
                  updateProfile({
                    notificationPreferences: { ...prefs, speakingTime: e.target.value },
                  })
                }
              />
              <Switch
                checked={prefs.speakingExercises}
                onCheckedChange={(v) =>
                  updateProfile({
                    notificationPreferences: { ...prefs, speakingExercises: v },
                  })
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Weekly &amp; Monthly Reviews</p>
              <p className="text-xs text-muted-foreground">Periodic reflection prompts</p>
            </div>
            <Switch
              checked={prefs.weeklyReview}
              onCheckedChange={(v) =>
                updateProfile({
                  notificationPreferences: { ...prefs, weeklyReview: v, monthlyReview: v },
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Account & Sync */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Cloud className="h-4 w-4" /> Account &amp; Synchronization
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">
              {isAuthenticated
                ? 'Connected to Supabase Cloud Sync'
                : supabaseReady
                ? 'Not signed in (Local Mode active)'
                : 'Local-First Mode (Add Supabase keys to sync)'}
            </p>
            <p className="text-xs text-muted-foreground">
              {state.syncQueue.length} pending offline changes in queue
            </p>
          </div>
          {isAuthenticated ? (
            <Button variant="outline" onClick={signOut}>
              <LogOut className="h-4 w-4" /> Sign Out
            </Button>
          ) : (
            <Button onClick={onOpenAuth}>Sign In / Connect</Button>
          )}
        </CardContent>
      </Card>

      {/* Data Export */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Download className="h-4 w-4" /> Data Export
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() =>
              downloadFile(exportStateAsJSON(state), 'ego-backup.json', 'application/json')
            }
          >
            Export Full Backup (JSON)
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadFile(exportActivityLogsAsCSV(state), 'ego-activity-logs.csv', 'text/csv')
            }
          >
            Export Habit Logs (CSV)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
