import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  MODULES,
  SCHOOL_AUDIT_STATS,
  WASTE_MYSTERY_ITEMS,
  WasteMysteryItem,
} from '../data/stemData';
import { ResilientImage } from './ResilientImage';
import { SectionFooter, SectionHeader } from './SectionChrome';

interface Part1MisteriSampahProps {
  isCompleted: boolean;
  onMarkComplete: () => void;
  onBackHome: () => void;
  onGoNext: () => void;
}

type CategoryGuess = WasteMysteryItem['correctCategory'];

const CATEGORY_LABELS: Record<CategoryGuess, string> = {
  'anorganik-lunak': 'Limbah Anorganik Lunak',
  'anorganik-keras': 'Limbah Anorganik Keras',
  organik: 'Limbah Organik',
};

export function Part1MisteriSampah({
  isCompleted,
  onMarkComplete,
  onBackHome,
  onGoNext,
}: Part1MisteriSampahProps) {
  const meta = MODULES[0];
  const [selectedId, setSelectedId] = useState<string>(WASTE_MYSTERY_ITEMS[0].id);
  const [solvedMap, setSolvedMap] = useState<Record<string, boolean>>({});
  const [wrongMessage, setWrongMessage] = useState<string | null>(null);

  const activeItem =
    WASTE_MYSTERY_ITEMS.find((item) => item.id === selectedId) ?? WASTE_MYSTERY_ITEMS[0];

  const solvedCount = WASTE_MYSTERY_ITEMS.filter((item) => solvedMap[item.id]).length;
  const allSolved = solvedCount === WASTE_MYSTERY_ITEMS.length;
  const totalInorganicAuditKg = SCHOOL_AUDIT_STATS.reduce((acc, s) => acc + s.massKg, 0);

  const handleClassify = (guess: CategoryGuess) => {
    if (guess === activeItem.correctCategory) {
      const updated = { ...solvedMap, [activeItem.id]: true };
      setSolvedMap(updated);
      setWrongMessage(null);
      const count = WASTE_MYSTERY_ITEMS.filter((item) => updated[item.id]).length;
      if (count === WASTE_MYSTERY_ITEMS.length) {
        onMarkComplete();
      }
    } else {
      setWrongMessage(
        `Belum tepat. Amati petunjuk fisik "${activeItem.itemName}": apakah berasal dari makhluk hidup yang cepat membusuk, atau bahan sintetis/mineral yang lentur atau keras?`
      );
    }
  };

  return (
    <div>
      <SectionHeader meta={meta} isCompleted={isCompleted} onBackHome={onBackHome} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left/Main Stage: School Waste Mystery Board */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Papan Investigasi Sampah Sekitar Sekolah
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  Pilih setiap temuan lokasi sekolah, lalu tentukan jenis limbahnya untuk memecahkan misteri waktu terurai.
                </p>
              </div>
              <span className="font-mono-tabular text-sm font-semibold text-emerald-700">
                {solvedCount}/6 Terpecahkan
              </span>
            </div>

            {/* Location Tabs Grid */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
              {WASTE_MYSTERY_ITEMS.map((item) => {
                const isSelected = item.id === activeItem.id;
                const isSolved = Boolean(solvedMap[item.id]);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id);
                      setWrongMessage(null);
                    }}
                    className={`flex min-h-[68px] flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70'
                        : isSolved
                          ? 'border-emerald-200 bg-emerald-50/30 hover:border-emerald-300'
                          : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.location}</span>
                      </span>
                      {isSolved && (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-600"
                          aria-label="Terpecahkan"
                        />
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold leading-snug text-slate-900">
                      {item.itemName}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Investigation Case */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-sky-800">
                    Lokasi Temuan: {activeItem.location}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">{activeItem.itemName}</h3>
                </div>
                <div className="font-mono-tabular text-right text-xs text-slate-600">
                  <p>Massa terkumpul/minggu</p>
                  <p className="text-sm font-semibold text-slate-900">
                    {activeItem.weeklyMassGrams.toLocaleString('id-ID')} gram
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-12">
                {activeItem.wasteImage && (
                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:col-span-4">
                    <ResilientImage
                      src={activeItem.wasteImage}
                      alt={`Visual 3D ${activeItem.itemName}`}
                      fallbackTitle={activeItem.itemName}
                      className="h-36 w-full object-cover sm:h-full"
                    />
                  </div>
                )}
                <div className={`flex items-start gap-3 ${activeItem.wasteImage ? 'sm:col-span-8' : 'sm:col-span-12'}`}>
                  <Search className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Petunjuk Pengamatan Fisik</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-800">{activeItem.clue}</p>
                  </div>
                </div>
              </div>

              {/* Classification Action */}
              {!solvedMap[activeItem.id] ? (
                <div className="mt-5 space-y-3">
                  <p className="text-sm font-semibold text-slate-900">
                    Menurut pengamatanmu, temuan ini termasuk kategori limbah apa?
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(
                      ['anorganik-lunak', 'anorganik-keras', 'organik'] as CategoryGuess[]
                    ).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleClassify(cat)}
                        className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-900"
                      >
                        {CATEGORY_LABELS[cat]}
                      </button>
                    ))}
                  </div>
                  {wrongMessage && (
                    <div className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                      <span>{wrongMessage}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 space-y-3 rounded-xl border border-emerald-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      <span>Benar: {CATEGORY_LABELS[activeItem.correctCategory]}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-amber-800">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      <span>Waktu terurai alami: {activeItem.decompositionYears}</span>
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-700">
                    <strong className="text-slate-900">Penjelasan Sains:</strong>{' '}
                    {activeItem.scienceExplanation}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-700">
                    <strong className="text-slate-900">Potensi Pemanfaatan:</strong>{' '}
                    {activeItem.craftPotential}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Deck: Audit Data & STEM Conclusion */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-semibold text-sky-800">Matematika & Data Sekolah</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              Audit Sampah Anorganik (1 Minggu)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Total estimasi sampah anorganik di sekolah mencapai{' '}
              <span className="font-mono-tabular font-semibold text-slate-900">
                {totalInorganicAuditKg.toFixed(1)} kg/minggu
              </span>{' '}
              atau sekitar{' '}
              <span className="font-mono-tabular font-semibold text-slate-900">
                {(totalInorganicAuditKg * 4).toFixed(1)} kg/bulan
              </span>
              .
            </p>

            <div className="mt-5 space-y-4">
              {SCHOOL_AUDIT_STATS.map((stat) => {
                const widthPercent = Math.round((stat.massKg / 5.0) * 100);
                return (
                  <div key={stat.label} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800">{stat.label}</span>
                      <span className="font-mono-tabular text-slate-600">
                        {stat.massKg.toFixed(1)} kg · {stat.decomposeLabel}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">{stat.category}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-emerald-700">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-900">Kesimpulan Misteri</h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Sampah organik cepat membusuk dalam hitungan minggu, tetapi sampah anorganik seperti
              plastik, kaleng, dan kaca bertahan hingga ratusan bahkan jutaan tahun di lingkungan sekolah.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              Karena bahan bakunya tersedia gratis di sekitar sekolah, mengolah limbah anorganik
              menjadi kerajinan fungsional dengan bahan pendukung murah adalah solusi nyata!
            </p>

            {!isCompleted && (
              <button
                type="button"
                onClick={onMarkComplete}
                className="mt-5 w-full min-h-[42px] rounded-lg border border-emerald-600 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
              >
                {allSolved
                  ? 'Semua 6 Temuan Terpecahkan!'
                  : 'Tandai Bagian 1 Selesai Sekarang'}
              </button>
            )}
          </div>
        </aside>
      </div>

      <SectionFooter
        isCompleted={isCompleted}
        onBackHome={onBackHome}
        onCompleteAndNext={() => {
          onMarkComplete();
          onGoNext();
        }}
        nextLabel="Selesai & Lanjut ke Bagian 2"
        completeHint={
          allSolved
            ? undefined
            : `Tip: Pecahkan seluruh 6 temuan (${solvedCount}/6) atau klik lanjut.`
        }
      />
    </div>
  );
}
