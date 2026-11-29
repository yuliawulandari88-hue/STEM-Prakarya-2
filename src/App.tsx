import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { HomeView } from './components/HomeView';
import { Part1MisteriSampah } from './components/Part1MisteriSampah';
import { Part2KenaliLimbah } from './components/Part2KenaliLimbah';
import { Part3RancangKerajinan } from './components/Part3RancangKerajinan';
import { Part4KuisLimbah } from './components/Part4KuisLimbah';
import { GameEdukasi } from './components/GameEdukasi';
import { MODULES, ModuleKey, SectionId } from './data/stemData';

const STORAGE_KEY = 'misi-limbah-anorganik-progress-v1';

interface SavedProgress {
  completed: Record<ModuleKey, boolean>;
  quizScore: { correct: number; total: number } | null;
}

const DEFAULT_PROGRESS: SavedProgress = {
  completed: {
    misteri: false,
    kenali: false,
    rancang: false,
    kuis: false,
  },
  quizScore: null,
};

function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      completed: {
        ...DEFAULT_PROGRESS.completed,
        ...(parsed.completed ?? {}),
      },
      quizScore: parsed.quizScore ?? null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('beranda');
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const navigateTo = (section: SectionId) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const markComplete = (key: ModuleKey) => {
    setProgress((prev) => ({
      ...prev,
      completed: {
        ...prev.completed,
        [key]: true,
      },
    }));
  };

  const handleCompleteQuiz = (correct: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      completed: {
        ...prev.completed,
        kuis: true,
      },
      quizScore: { correct, total },
    }));
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const completedCount = MODULES.filter((m) => progress.completed[m.id]).length;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('beranda')}
            className="font-display text-left text-base font-bold tracking-tight text-slate-900 transition-colors hover:text-emerald-700 whitespace-nowrap shrink-0 sm:text-lg"
          >
            Misi Limbah Anorganik
          </button>

          {/* Zone 2: 4 Concise Single-Line Nav Links */}
          <nav
            aria-label="Navigasi Bagian MPI"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex"
          >
            {MODULES.map((mod) => {
              const isActive = activeSection === mod.id;
              const isDone = progress.completed[mod.id];
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => navigateTo(mod.id)}
                  className={`inline-flex items-center gap-1.5 border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-emerald-700 font-semibold text-slate-900'
                      : 'border-transparent hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <span>
                    {mod.order}. {mod.shortTitle}
                  </span>
                  {isDone && (
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-emerald-600"
                      aria-label="Selesai"
                    />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigateTo('game')}
              className={`inline-flex items-center gap-1.5 border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'game'
                  ? 'border-sky-700 font-semibold text-slate-900'
                  : 'border-transparent hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <span>Game Edukasi</span>
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            {activeSection === 'beranda' ? (
              <button
                type="button"
                onClick={() => navigateTo('misteri')}
                className="inline-flex min-h-[40px] items-center rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
              >
                {completedCount === 4 ? 'Misi Selesai (4/4)' : `Mulai Misi (${completedCount}/4)`}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('beranda')}
                className="inline-flex min-h-[40px] items-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Kembali ke Beranda
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8 sm:py-10">
        {activeSection === 'beranda' && (
          <HomeView
            completed={progress.completed}
            onNavigate={navigateTo}
            onResetProgress={handleResetProgress}
            quizScore={progress.quizScore}
          />
        )}

        {activeSection === 'misteri' && (
          <Part1MisteriSampah
            isCompleted={progress.completed.misteri}
            onMarkComplete={() => markComplete('misteri')}
            onBackHome={() => navigateTo('beranda')}
            onGoNext={() => navigateTo('kenali')}
          />
        )}

        {activeSection === 'kenali' && (
          <Part2KenaliLimbah
            isCompleted={progress.completed.kenali}
            onMarkComplete={() => markComplete('kenali')}
            onBackHome={() => navigateTo('beranda')}
            onGoNext={() => navigateTo('rancang')}
          />
        )}

        {activeSection === 'rancang' && (
          <Part3RancangKerajinan
            isCompleted={progress.completed.rancang}
            onMarkComplete={() => markComplete('rancang')}
            onBackHome={() => navigateTo('beranda')}
            onGoNext={() => navigateTo('kuis')}
          />
        )}

        {activeSection === 'kuis' && (
          <Part4KuisLimbah
            isCompleted={progress.completed.kuis}
            onCompleteQuiz={handleCompleteQuiz}
            onBackHome={() => navigateTo('beranda')}
          />
        )}

        {activeSection === 'game' && (
          <GameEdukasi onBackHome={() => navigateTo('beranda')} />
        )}
      </main>

      {/* Quiet Educational Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-slate-500">
          <p>
            Misi Limbah Anorganik · Media Pembelajaran Interaktif STEM Prakarya SMP Kelas VIII
          </p>
          <p className="font-mono-tabular">
            Progres tersimpan: {completedCount}/4 Bagian
          </p>
        </div>
      </footer>
    </div>
  );
}
