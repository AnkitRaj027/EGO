'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  CheckSquare,
  Cloud,
  Code2,
  Download,
  Home,
  Menu,
  Mic,
  Moon,
  NotebookPen,
  Plus,
  Settings,
  Sparkles,
  Sun,
  Target,
  WifiOff,
  X,
} from 'lucide-react';
import { useEgo } from '@/components/providers/EgoProvider';
import { AuthModal } from '@/components/auth/AuthModal';
import { EveningCheckInModal } from '@/components/views/EveningCheckInModal';
import { Button } from '@/components/ui/button';
import { DimensionId } from '@/lib/types';
import { DashboardView, NavSection } from '@/components/views/DashboardView';
import { HabitsView } from '@/components/views/HabitsView';
import { CuriosityView } from '@/components/views/CuriosityView';
import { CommunicationView } from '@/components/views/CommunicationView';
import { CareerView } from '@/components/views/CareerView';
import { PhysicalView } from '@/components/views/PhysicalView';
import { JournalView } from '@/components/views/JournalView';
import { ReviewsView } from '@/components/views/ReviewsView';
import { GoalsView } from '@/components/views/GoalsView';
import { MilestonesView } from '@/components/views/MilestonesView';
import { SettingsView } from '@/components/views/SettingsView';

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'habits', label: 'Habits', icon: CheckSquare },
  { id: 'curiosity', label: 'Curiosity Hub', icon: BookOpen },
  { id: 'communication', label: 'Speaking', icon: Mic },
  { id: 'career', label: 'Career & Tech', icon: Code2 },
  { id: 'physical', label: 'Physical', icon: Activity },
  { id: 'journal', label: 'Journal', icon: NotebookPen },
  { id: 'reviews', label: 'Reviews', icon: BarChart3 },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'milestones', label: 'Milestones', icon: Award },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const MOBILE_LEFT_TABS: NavSection[] = ['dashboard', 'habits'];
const MOBILE_RIGHT_TABS: NavSection[] = ['curiosity'];
const MOBILE_DOCK_TABS: NavSection[] = [...MOBILE_LEFT_TABS, ...MOBILE_RIGHT_TABS];

export function AppShell() {
  const {
    state,
    updateProfile,
    isOnline,
    isAuthenticated,
    isSyncing,
    canInstallPwa,
    triggerInstallPwa,
    toastMessage,
  } = useEgo();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark =
    mounted &&
    (state.profile.theme === 'dark' ||
      (state.profile.theme === 'system' &&
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches));

  const toggleTheme = () => {
    updateProfile({ theme: isDark ? 'light' : 'dark' });
  };

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [habitDimensionFilter, setHabitDimensionFilter] = useState<DimensionId | undefined>(
    undefined
  );
  const [speakingPromptPrefill, setSpeakingPromptPrefill] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [eveningCheckInOpen, setEveningCheckInOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const navigate = (section: NavSection, dim?: DimensionId) => {
    setHabitDimensionFilter(dim);
    setActiveSection(section);
    setMobileMenuOpen(false);
    setQuickAddOpen(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-2.5">
            <img
              src="/icon-192.png"
              alt="EGO"
              className="h-8 w-8 rounded-xl object-cover ring-1 ring-black/10 dark:ring-white/10"
            />
            <div>
              <span className="text-lg font-bold tracking-[0.18em]">EGO</span>
              <p className="text-[10px] tracking-wider text-muted-foreground">
                EVOLVE. GROW. OWN IT.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setEveningCheckInOpen(true)}
              title="60-Second Evening Check-In"
              aria-label="60-Second Evening Check-In"
            >
              <Sparkles className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-border p-3">
          {canInstallPwa && (
            <Button variant="outline" size="sm" className="w-full" onClick={triggerInstallPwa}>
              <Download className="h-3.5 w-3.5" /> Install EGO App
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-xs text-muted-foreground"
            onClick={() => setAuthOpen(true)}
          >
            {!isOnline ? (
              <>
                <WifiOff className="h-3.5 w-3.5 text-amber-500" /> Offline (Queued)
              </>
            ) : isSyncing ? (
              <>
                <Cloud className="h-3.5 w-3.5 animate-pulse text-accent" /> Syncing...
              </>
            ) : isAuthenticated ? (
              <>
                <Cloud className="h-3.5 w-3.5 text-emerald-500" /> Cloud Synced
              </>
            ) : (
              <>
                <Cloud className="h-3.5 w-3.5" /> Connect Cloud Sync
              </>
            )}
          </Button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-[#FAF5EC]/85 pt-[env(safe-area-inset-top)] backdrop-blur-md dark:border-white/[0.06] dark:bg-[#14110F]/85 dark:text-[#F5EFE6] lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <img
              src="/icon-192.png"
              alt="EGO"
              className="h-7 w-7 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/10"
            />
            <span className="text-base font-bold tracking-[0.18em]">EGO</span>
            {!isOnline && <WifiOff className="h-3.5 w-3.5 text-amber-500" />}
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEveningCheckInOpen(true)}
              className="gap-1.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" /> Evening
            </Button>
            {canInstallPwa && (
              <Button variant="outline" size="sm" onClick={triggerInstallPwa}>
                Install
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={() => setAuthOpen(true)} title="Sync">
              <Cloud className={`h-4 w-4 ${isAuthenticated ? 'text-emerald-500' : ''}`} />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-28 pt-5 lg:pb-12 lg:pl-64 lg:pt-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          {activeSection === 'dashboard' && <DashboardView onNavigate={navigate} />}
          {activeSection === 'habits' && (
            <HabitsView key={habitDimensionFilter || 'all'} initialDimension={habitDimensionFilter} />
          )}
          {activeSection === 'curiosity' && (
            <CuriosityView
              onPracticeSpeaking={(prompt) => {
                setSpeakingPromptPrefill(prompt);
                navigate('communication');
              }}
            />
          )}
          {activeSection === 'communication' && (
            <CommunicationView
              initialPrompt={speakingPromptPrefill}
              onClearInitialPrompt={() => setSpeakingPromptPrefill(null)}
            />
          )}
          {activeSection === 'career' && <CareerView />}
          {activeSection === 'physical' && <PhysicalView />}
          {activeSection === 'journal' && <JournalView />}
          {activeSection === 'reviews' && <ReviewsView />}
          {activeSection === 'goals' && <GoalsView />}
          {activeSection === 'milestones' && <MilestonesView />}
          {activeSection === 'settings' && <SettingsView onOpenAuth={() => setAuthOpen(true)} />}
        </div>
      </main>

      {/* Desktop Quick-Add Floating Action Button */}
      <button
        type="button"
        onClick={() => setQuickAddOpen(true)}
        aria-label="Quick Add"
        className="fixed bottom-6 right-6 z-40 hidden h-12 w-12 items-center justify-center rounded-full bg-[#D96B43] text-[#F5EFE6] shadow-lg transition-transform hover:scale-105 active:scale-95 lg:flex"
      >
        <Plus className="h-5 w-5" />
      </button>

      {/* Quick-Add Sheet */}
      {quickAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          onClick={() => setQuickAddOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Quick Action</span>
              <button
                type="button"
                onClick={() => setQuickAddOpen(false)}
                className="rounded-md p-1 text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="justify-start gap-2"
                onClick={() => {
                  setQuickAddOpen(false);
                  setEveningCheckInOpen(true);
                }}
              >
                <Moon className="h-4 w-4 text-accent" /> Evening Check-In
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2"
                onClick={() => navigate('habits')}
              >
                <CheckSquare className="h-4 w-4" /> Log Habit
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2"
                onClick={() => navigate('physical')}
              >
                <Activity className="h-4 w-4 text-emerald-500" /> Log Workout
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2"
                onClick={() => navigate('journal')}
              >
                <NotebookPen className="h-4 w-4" /> Write Reflection
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Floating Pill Dock */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-4 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 mx-auto flex h-16 max-w-md items-center justify-around rounded-full border border-black/[0.08] bg-[#FAF5EC]/90 px-2 shadow-2xl backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#1E1A17]/90 lg:hidden"
      >
        {MOBILE_LEFT_TABS.map((tabId) => {
          const item = NAV_ITEMS.find((n) => n.id === tabId)!;
          const Icon = item.icon;
          const active = activeSection === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => navigate(tabId)}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium transition-transform active:scale-95 ${
                active
                  ? 'bg-[#D96B43]/15 text-[#D96B43]'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setQuickAddOpen(true)}
          aria-label="Quick Add"
          className="-mt-5 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#D96B43] text-[#F5EFE6] shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          <Plus className="h-5 w-5" />
        </button>

        {MOBILE_RIGHT_TABS.map((tabId) => {
          const item = NAV_ITEMS.find((n) => n.id === tabId)!;
          const Icon = item.icon;
          const active = activeSection === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => navigate(tabId)}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium transition-transform active:scale-95 ${
                active
                  ? 'bg-[#D96B43]/15 text-[#D96B43]'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.label === 'Curiosity Hub' ? 'Learn' : item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium transition-transform active:scale-95 ${
            !MOBILE_DOCK_TABS.includes(activeSection)
              ? 'bg-[#D96B43]/15 text-[#D96B43]'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Menu className="h-[18px] w-[18px]" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40 lg:hidden">
          <div className="rounded-t-2xl border-t border-border bg-card p-5 pb-8">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold">All EGO Modules</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md p-1 text-muted-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium ${
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-foreground'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border border-border bg-primary px-4 py-2 text-xs font-medium text-primary-foreground shadow-lg lg:bottom-6">
          {toastMessage}
        </div>
      )}

      <EveningCheckInModal open={eveningCheckInOpen} onOpenChange={setEveningCheckInOpen} />
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  );
}
