import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ModuleMeta, SectionId } from '../data/stemData';

interface SectionHeaderProps {
  meta: ModuleMeta;
  isCompleted: boolean;
  onBackHome: () => void;
}

export function SectionHeader({ meta, isCompleted, onBackHome }: SectionHeaderProps) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="font-mono-tabular font-semibold text-emerald-700">
            Bagian {meta.order} dari 04
          </span>
          <span aria-hidden="true">·</span>
          <span>{meta.stemFocus}</span>
          {isCompleted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Bagian Selesai</span>
              </span>
            </>
          )}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {meta.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600">{meta.summary}</p>
      </div>

      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Beranda</span>
      </button>
    </div>
  );
}

interface SectionFooterProps {
  isCompleted: boolean;
  onBackHome: () => void;
  onCompleteAndNext?: () => void;
  nextLabel?: string;
  canMarkComplete?: boolean;
  completeHint?: string;
}

export function SectionFooter({
  isCompleted,
  onBackHome,
  onCompleteAndNext,
  nextLabel,
  canMarkComplete = true,
  completeHint,
}: SectionFooterProps) {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Beranda</span>
      </button>

      <div className="flex flex-wrap items-center gap-3">
        {completeHint && !isCompleted && (
          <span className="text-xs text-slate-500">{completeHint}</span>
        )}
        {onCompleteAndNext && (
          <button
            type="button"
            onClick={onCompleteAndNext}
            disabled={!canMarkComplete}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              canMarkComplete
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'cursor-not-allowed bg-slate-200 text-slate-500'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{nextLabel ?? (isCompleted ? 'Sudah Selesai' : 'Tandai Selesai & Lanjut')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

export function getNextSection(current: Exclude<SectionId, 'beranda'>): SectionId {
  switch (current) {
    case 'misteri':
      return 'kenali';
    case 'kenali':
      return 'rancang';
    case 'rancang':
      return 'kuis';
    case 'kuis':
    case 'game':
      return 'beranda';
  }
}
