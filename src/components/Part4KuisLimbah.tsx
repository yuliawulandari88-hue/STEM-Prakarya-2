import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { MODULES, QUIZ_QUESTIONS } from '../data/stemData';
import { SectionFooter, SectionHeader } from './SectionChrome';

interface Part4KuisLimbahProps {
  isCompleted: boolean;
  onCompleteQuiz: (correct: number, total: number) => void;
  onBackHome: () => void;
}

export function Part4KuisLimbah({
  isCompleted,
  onCompleteQuiz,
  onBackHome,
}: Part4KuisLimbahProps) {
  const meta = MODULES[3];
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [showSummary, setShowSummary] = useState<boolean>(false);

  const currentQ = QUIZ_QUESTIONS[currentIndex];
  const chosenOption = selectedAnswers[currentQ.id];
  const hasChosen = chosenOption !== undefined;

  const correctCount = QUIZ_QUESTIONS.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;
  const percentage = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);

  const handleSelectOption = (optionIdx: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentQ.id]: optionIdx }));
    setIsSubmitted(true);
  };

  const handleNextQuestion = () => {
    if (currentIndex < QUIZ_QUESTIONS.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      const nextQ = QUIZ_QUESTIONS[nextIdx];
      setIsSubmitted(selectedAnswers[nextQ.id] !== undefined);
    } else {
      setShowSummary(true);
      onCompleteQuiz(correctCount, QUIZ_QUESTIONS.length);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setShowSummary(false);
  };

  return (
    <div>
      <SectionHeader meta={meta} isCompleted={isCompleted} onBackHome={onBackHome} />

      {!showSummary ? (
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Progress Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="font-mono-tabular font-semibold text-slate-900">
                Soal {currentIndex + 1} dari {QUIZ_QUESTIONS.length}
              </span>
              <span className="font-medium text-sky-800">{currentQ.stemTag}</span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{
                  width: `${((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                }}
              />
            </div>

            {/* Question Prose */}
            <h2 className="mt-6 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
              {currentQ.question}
            </h2>

            {/* Options */}
            <div className="mt-6 space-y-3">
              {currentQ.options.map((option, idx) => {
                const isSelected = chosenOption === idx;
                const isCorrect = idx === currentQ.correctIndex;
                const letter = String.fromCharCode(65 + idx);

                let buttonClass =
                  'border-slate-200 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50';

                if (isSubmitted) {
                  if (isCorrect) {
                    buttonClass = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                  } else if (isSelected && !isCorrect) {
                    buttonClass = 'border-rose-500 bg-rose-50 text-rose-950';
                  } else {
                    buttonClass = 'border-slate-200 bg-slate-50/50 text-slate-500';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex w-full min-h-[52px] items-start gap-3.5 rounded-xl border p-4 text-left text-sm transition-colors ${buttonClass}`}
                  >
                    <span className="font-mono-tabular mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 text-xs font-bold">
                      {letter}
                    </span>
                    <span className="flex-1 leading-relaxed">{option}</span>
                    {isSubmitted && isCorrect && (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                        aria-label="Jawaban Benar"
                      />
                    )}
                    {isSubmitted && isSelected && !isCorrect && (
                      <XCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                        aria-label="Jawaban Salah"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback & Explanation */}
            {isSubmitted && hasChosen && (
              <div
                className={`mt-6 rounded-xl border p-4 ${
                  chosenOption === currentQ.correctIndex
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                    : 'border-amber-200 bg-amber-50/80 text-amber-950'
                }`}
              >
                <p className="flex items-center gap-2 text-sm font-bold">
                  {chosenOption === currentQ.correctIndex ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>Jawaban Benar!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-700" aria-hidden="true" />
                      <span>Belum Tepat</span>
                    </>
                  )}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">{currentQ.explanation}</p>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    <span>
                      {currentIndex < QUIZ_QUESTIONS.length - 1
                        ? 'Soal Berikutnya'
                        : 'Lihat Hasil Kuis'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Result Card */}
          <div className="rounded-2xl border border-emerald-200 bg-white p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                  <Award className="h-7 w-7" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    Hasil Evaluasi Bagian 4 · Kuis Selesai
                  </p>
                  <h2 className="mt-0.5 text-2xl font-bold text-slate-900">
                    {percentage >= 75
                      ? 'Hebat! Misi STEM Limbah Anorganik Tuntas'
                      : 'Cukup Baik! Terus Asah Pemahaman STEM-mu'}
                  </h2>
                </div>
              </div>

              <div className="text-right">
                <p className="font-mono-tabular text-3xl font-extrabold text-emerald-700">
                  {percentage}%
                </p>
                <p className="font-mono-tabular text-xs text-slate-600">
                  {correctCount} dari {QUIZ_QUESTIONS.length} soal benar
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Ringkasan Jawaban</h3>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {QUIZ_QUESTIONS.map((q, idx) => {
                  const ok = selectedAnswers[q.id] === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-xs ${
                        ok
                          ? 'border-emerald-200 bg-emerald-50/40 text-emerald-900'
                          : 'border-rose-200 bg-rose-50/40 text-rose-900'
                      }`}
                    >
                      <span className="font-medium">
                        Soal {idx + 1} · {q.stemTag}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0">
                        {ok ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                            <span>Benar</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                            <span>Salah</span>
                          </>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Ulangi Kuis</span>
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Selesai & Kembali ke Beranda</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <SectionFooter
        isCompleted={isCompleted}
        onBackHome={onBackHome}
        onCompleteAndNext={
          !showSummary
            ? undefined
            : () => {
                onBackHome();
              }
        }
        nextLabel="Selesai & Kembali ke Beranda"
      />
    </div>
  );
}
