import { useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  ShieldAlert,
  ShieldCheck,
  Wrench,
  Recycle,
} from 'lucide-react';
import { INORGANIC_MATERIALS, InorganicMaterial, MODULES } from '../data/stemData';
import { ResilientImage } from './ResilientImage';
import { SectionFooter, SectionHeader } from './SectionChrome';
import { WasteViewer3D } from './WasteViewer3D';

interface Part2KenaliLimbahProps {
  isCompleted: boolean;
  onMarkComplete: () => void;
  onBackHome: () => void;
  onGoNext: () => void;
}

type GroupFilter = 'semua' | 'Limbah Lunak Anorganik' | 'Limbah Keras Anorganik';

const LAB_CHECK_QUESTIONS = [
  {
    id: 'q1',
    prompt:
      'Bahan limbah manakah yang memiliki ketahanan air tinggi, sangat lentur, dan paling cocok diolah dengan teknik lipat-anyam tanpa lem?',
    options: ['Botol Kaca Bekas', 'Kemasan Plastik Sachet', 'Pecahan Keramik'],
    answer: 'Kemasan Plastik Sachet',
  },
  {
    id: 'q2',
    prompt:
      'Saat mengolah kaleng minuman bekas (limbah keras anorganik), alat K3 dan persiapan tepi apa yang wajib digunakan?',
    options: [
      'Sarung tangan kain & amplas halus untuk menumpulkan bibir kaleng',
      'Gunting kertas tipis tanpa pelindung tangan',
      'Palu besi untuk memecahkan kaleng di atas kaca',
    ],
    answer: 'Sarung tangan kain & amplas halus untuk menumpulkan bibir kaleng',
  },
];

function PropertyBar({ label, value, colorClass }: { label: string; value: number; colorClass: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono-tabular font-semibold text-slate-900">{value}/100</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function MaterialDiagramSVG({ material }: { material: InorganicMaterial }) {
  return (
    <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
      <svg
        viewBox="0 0 180 120"
        className="h-28 w-44 text-emerald-700"
        aria-hidden="true"
      >
        {material.id === 'sachet' ? (
          <>
            <rect x="25" y="18" width="130" height="84" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="2.5" />
            <path d="M25 38 H155 M25 60 H155 M25 82 H155" stroke="#10b981" strokeWidth="1.5" strokeDasharray="5 4" />
            <path d="M55 18 V102 M90 18 V102 M125 18 V102" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="5 4" />
            <rect x="65" y="42" width="50" height="36" rx="4" fill="#059669" fillOpacity="0.16" stroke="#047857" strokeWidth="1.5" />
          </>
        ) : (
          <>
            <circle cx="52" cy="60" r="24" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
            <circle cx="52" cy="60" r="10" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
            <circle cx="110" cy="44" r="14" fill="#ecfdf5" stroke="#059669" strokeWidth="2.5" />
            <circle cx="110" cy="78" r="14" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
            <line x1="136" y1="22" x2="152" y2="98" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <line x1="146" y1="22" x2="162" y2="98" stroke="#059669" strokeWidth="5" strokeLinecap="round" />
          </>
        )}
      </svg>
      <p className="mt-2 text-xs font-semibold text-slate-700">{material.name}</p>
      <p className="mt-0.5 text-[11px] text-slate-500">{material.chemicalBase}</p>
    </div>
  );
}

export function Part2KenaliLimbah({
  isCompleted,
  onMarkComplete,
  onBackHome,
  onGoNext,
}: Part2KenaliLimbahProps) {
  const meta = MODULES[1];
  const [filter, setFilter] = useState<GroupFilter>('semua');
  const [selectedId, setSelectedId] = useState<string>(INORGANIC_MATERIALS[0].id);
  const [inspectedIds, setInspectedIds] = useState<Record<string, boolean>>({
    [INORGANIC_MATERIALS[0].id]: true,
  });
  const [visualMode, setVisualMode] = useState<'waste3d' | 'interactive3d' | 'craft'>('waste3d');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  const visibleMaterials =
    filter === 'semua'
      ? INORGANIC_MATERIALS
      : INORGANIC_MATERIALS.filter((m) => m.group === filter);

  const activeMaterial =
    visibleMaterials.find((m) => m.id === selectedId) ?? visibleMaterials[0];

  const handleSelectMaterial = (id: string) => {
    setSelectedId(id);
    setInspectedIds((prev) => ({ ...prev, [id]: true }));
  };

  const correctLabChecks = LAB_CHECK_QUESTIONS.filter(
    (q) => quizAnswers[q.id] === q.answer
  ).length;
  const inspectedCount = Object.keys(inspectedIds).length;

  return (
    <div>
      <SectionHeader meta={meta} isCompleted={isCompleted} onBackHome={onBackHome} />

      {/* Interactive Filter Tabs */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter kelompok limbah anorganik"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1"
        >
          {(['semua', 'Limbah Lunak Anorganik', 'Limbah Keras Anorganik'] as GroupFilter[]).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={filter === tab}
                onClick={() => {
                  setFilter(tab);
                  const firstMatch =
                    tab === 'semua'
                      ? INORGANIC_MATERIALS[0]
                      : INORGANIC_MATERIALS.find((m) => m.group === tab);
                  if (firstMatch) {
                    handleSelectMaterial(firstMatch.id);
                  }
                }}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'semua' ? 'Semua Bahan (6)' : tab}
              </button>
            )
          )}
        </div>

        <p className="font-mono-tabular text-xs text-slate-600">
          Bahan dieksplorasi: <strong className="text-slate-900">{inspectedCount}/6</strong>
        </p>
      </div>

      {/* Main Two-Zone Material Lab */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Material Selector List */}
        <div className="space-y-2.5 lg:col-span-4">
          {visibleMaterials.map((mat) => {
            const isSelected = mat.id === activeMaterial.id;
            const wasInspected = Boolean(inspectedIds[mat.id]);
            return (
              <button
                key={mat.id}
                type="button"
                onClick={() => handleSelectMaterial(mat.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/70'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <p className="text-[11px] font-medium text-slate-500">{mat.group}</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">{mat.name}</p>
                </div>
                {wasInspected && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-label="Sudah dilihat" />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Material STEM Lab Card */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="flex flex-col gap-2.5 md:col-span-5">
                <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setVisualMode('waste3d')}
                    className={`rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                      visualMode === 'waste3d'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Gambar 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualMode('interactive3d')}
                    className={`rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                      visualMode === 'interactive3d'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Putar 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualMode('craft')}
                    className={`rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                      visualMode === 'craft'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Kerajinan
                  </button>
                </div>

                {visualMode === 'interactive3d' ? (
                  <WasteViewer3D
                    kind={activeMaterial.visual3dKind}
                    label={activeMaterial.name}
                  />
                ) : visualMode === 'craft' ? (
                  activeMaterial.image ? (
                    <div className="h-full min-h-[240px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                      <ResilientImage
                        src={activeMaterial.image}
                        alt={`Contoh hasil kerajinan berbahan ${activeMaterial.name}`}
                        fallbackTitle={activeMaterial.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <MaterialDiagramSVG material={activeMaterial} />
                  )
                ) : (
                  <div className="h-full min-h-[240px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <ResilientImage
                      src={activeMaterial.wasteImage}
                      alt={`Ilustrasi 3D bahan limbah anorganik ${activeMaterial.name}`}
                      fallbackTitle={activeMaterial.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between space-y-4 md:col-span-7">
                <div>
                  <p className="text-xs font-semibold text-sky-800">{activeMaterial.group}</p>
                  <h2 className="mt-1 text-2xl font-bold text-slate-900">{activeMaterial.name}</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Komposisi: {activeMaterial.chemicalBase}
                  </p>
                </div>

                {/* Physical Property Meters */}
                <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <PropertyBar
                    label="Kelenturan Bahan"
                    value={activeMaterial.flexibility}
                    colorClass="bg-emerald-600"
                  />
                  <PropertyBar
                    label="Ketahanan Terhadap Air"
                    value={activeMaterial.waterResistance}
                    colorClass="bg-sky-600"
                  />
                  <PropertyBar
                    label="Tingkat Kesulitan Pemotongan"
                    value={activeMaterial.cutDifficulty}
                    colorClass="bg-amber-600"
                  />
                </div>

                {/* K3 Safety Rating */}
                <div className="flex items-center gap-2 text-xs font-semibold">
                  {activeMaterial.safetyRisk === 'Rendah' ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Risiko K3: {activeMaterial.safetyRisk}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-amber-800">
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                      <span>Risiko K3: {activeMaterial.safetyRisk}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 3R Principle & Tools Grid */}
            <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-100 pt-6 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Wrench className="h-4 w-4 text-slate-600" aria-hidden="true" />
                  <span>Alat & Teknik Pengolahan</span>
                </div>
                <p className="text-xs text-slate-500">Alat yang dibutuhkan:</p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                  {activeMaterial.toolsNeeded.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
                <p className="pt-2 text-xs text-slate-500">Teknik yang dianjurkan:</p>
                <p className="text-sm font-medium text-slate-800">
                  {activeMaterial.recommendedTechniques.join(' · ')}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Recycle className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span>Penerapan Prinsip 3R</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">
                  {activeMaterial.principle3R}
                </p>
                <div className="pt-1">
                  <p className="text-xs font-semibold text-slate-500">Contoh Produk Kerajinan:</p>
                  <p className="mt-1 text-sm font-medium text-slate-900">
                    {activeMaterial.craftExamples.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Material Lab Verification */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-sky-700" aria-hidden="true" />
                <h3 className="text-base font-bold text-slate-900">
                  Uji Cepat Pemahaman Bahan & K3
                </h3>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-emerald-700">
                {correctLabChecks}/2 Benar
              </span>
            </div>

            <div className="mt-4 space-y-5">
              {LAB_CHECK_QUESTIONS.map((q, idx) => {
                const chosen = quizAnswers[q.id];
                const isCorrect = chosen === q.answer;
                return (
                  <div key={q.id} className="space-y-2.5">
                    <p className="text-sm font-semibold text-slate-900">
                      {idx + 1}. {q.prompt}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {q.options.map((opt) => {
                        const selected = chosen === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              const next = { ...quizAnswers, [q.id]: opt };
                              setQuizAnswers(next);
                              const allCorrect = LAB_CHECK_QUESTIONS.every(
                                (item) => next[item.id] === item.answer
                              );
                              if (allCorrect) {
                                onMarkComplete();
                              }
                            }}
                            className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                              selected
                                ? opt === q.answer
                                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                                  : 'border-amber-500 bg-amber-50 text-amber-900'
                                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {chosen && (
                      <p
                        className={`text-xs font-semibold ${
                          isCorrect ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isCorrect
                          ? 'Tepat! Analisis bahan dan keselamatan kerja sudah sesuai.'
                          : 'Belum tepat, silakan periksa kembali sifat bahan pada panel laboratorium di atas.'}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <SectionFooter
        isCompleted={isCompleted}
        onBackHome={onBackHome}
        onCompleteAndNext={() => {
          onMarkComplete();
          onGoNext();
        }}
        nextLabel="Selesai & Lanjut ke Bagian 3"
      />
    </div>
  );
}
