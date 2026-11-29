import { useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  ClipboardList,
  Hammer,
  ShieldAlert,
} from 'lucide-react';
import {
  ADDON_FINISHING_OPTIONS,
  ADDON_JOINING_OPTIONS,
  CRAFT_TEMPLATES,
  MODULES,
} from '../data/stemData';
import { ResilientImage } from './ResilientImage';
import { SectionFooter, SectionHeader } from './SectionChrome';

interface Part3RancangKerajinanProps {
  isCompleted: boolean;
  onMarkComplete: () => void;
  onBackHome: () => void;
  onGoNext: () => void;
}

function formatRupiah(amount: number) {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

function SachetCraftDiagram() {
  return (
    <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
      <svg viewBox="0 0 220 140" className="h-32 w-52" aria-hidden="true">
        <rect x="30" y="25" width="160" height="90" rx="8" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
        {/* Woven pattern */}
        {[0, 1, 2, 3, 4, 5].map((col) =>
          [0, 1, 2].map((row) => (
            <rect
              key={`${col}-${row}`}
              x={42 + col * 23}
              y={36 + row * 24}
              width="19"
              height="19"
              rx="2"
              fill={(col + row) % 2 === 0 ? '#10b981' : '#0284c7'}
              fillOpacity={(col + row) % 2 === 0 ? 0.28 : 0.22}
              stroke="#0f172a"
              strokeWidth="1"
            />
          ))
        )}
        <circle cx="110" cy="30" r="4" fill="#d97706" />
      </svg>
      <p className="mt-2 text-xs font-semibold text-slate-800">
        Sketsa Pola Anyam Silang Empat (20 × 12 cm)
      </p>
      <p className="mt-0.5 text-[11px] text-slate-500">
        24 lembar pita kemasan sachet saling mengunci tanpa lem berlebih
      </p>
    </div>
  );
}

export function Part3RancangKerajinan({
  isCompleted,
  onMarkComplete,
  onBackHome,
  onGoNext,
}: Part3RancangKerajinanProps) {
  const meta = MODULES[2];
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(CRAFT_TEMPLATES[0].id);
  const [joiningId, setJoiningId] = useState<string>(ADDON_JOINING_OPTIONS[1].id);
  const [finishingId, setFinishingId] = useState<string>(ADDON_FINISHING_OPTIONS[1].id);
  const [quantity, setQuantity] = useState<number>(5);
  const [blueprintSaved, setBlueprintSaved] = useState<boolean>(false);

  const template =
    CRAFT_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? CRAFT_TEMPLATES[0];
  const joining =
    ADDON_JOINING_OPTIONS.find((j) => j.id === joiningId) ?? ADDON_JOINING_OPTIONS[0];
  const finishing =
    ADDON_FINISHING_OPTIONS.find((f) => f.id === finishingId) ?? ADDON_FINISHING_OPTIONS[0];

  const unitCostRp = joining.unitCostRp + finishing.unitCostRp;
  const totalCostRp = unitCostRp * quantity;
  const totalRevenueRp = template.recommendedSellingPrice * quantity;
  const totalProfitRp = totalRevenueRp - totalCostRp;
  const totalSavedGrams = template.wasteMassPerUnitGrams * quantity;
  const isVeryCheap = unitCostRp <= 5000;

  const handleSaveBlueprint = () => {
    setBlueprintSaved(true);
    onMarkComplete();
  };

  return (
    <div>
      <SectionHeader meta={meta} isCompleted={isCompleted} onBackHome={onBackHome} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Control Deck: Engineering Design Choices */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
            <div>
              <p className="text-xs font-semibold text-emerald-700">Langkah 1 · Masalah & Produk</p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">
                Pilih Bahan Limbah Sekolah
              </h2>
              <div className="mt-3 space-y-2.5">
                {CRAFT_TEMPLATES.map((item) => {
                  const active = item.id === template.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedTemplateId(item.id);
                        setBlueprintSaved(false);
                      }}
                      className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-emerald-600 bg-emerald-50/70'
                          : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{item.name}</span>
                        <span className="font-mono-tabular text-xs font-semibold text-emerald-700 whitespace-nowrap">
                          {item.wasteMassPerUnitGrams} g
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Limbah utama: {item.wasteLabel} (Rp 0)
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Joining */}
            <div className="border-t border-slate-100 pt-5">
              <p className="text-xs font-semibold text-emerald-700">Langkah 2 · Teknik Sambung</p>
              <label className="mt-1 block text-sm font-bold text-slate-900">
                Pilih Bahan Penyambung Hemat
              </label>
              <div className="mt-2.5 space-y-2">
                {ADDON_JOINING_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setJoiningId(opt.id);
                      setBlueprintSaved(false);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${
                      joiningId === opt.id
                        ? 'border-emerald-600 bg-emerald-50 font-semibold text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span>{opt.name}</span>
                    <span className="font-mono-tabular shrink-0 text-slate-900">
                      {formatRupiah(opt.unitCostRp)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Finishing */}
            <div className="border-t border-slate-100 pt-5">
              <p className="text-xs font-semibold text-emerald-700">Langkah 3 · Finishing Murah</p>
              <label className="mt-1 block text-sm font-bold text-slate-900">
                Pilih Bahan Hias & Pelapis
              </label>
              <div className="mt-2.5 space-y-2">
                {ADDON_FINISHING_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFinishingId(opt.id);
                      setBlueprintSaved(false);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${
                      finishingId === opt.id
                        ? 'border-emerald-600 bg-emerald-50 font-semibold text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span>{opt.name}</span>
                    <span className="font-mono-tabular shrink-0 text-slate-900">
                      {formatRupiah(opt.unitCostRp)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Production Scale Slider */}
            <div className="border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="qty-slider" className="text-sm font-bold text-slate-900">
                  Skala Produksi Kelompok
                </label>
                <span className="font-mono-tabular text-sm font-bold text-emerald-700">
                  {quantity} unit
                </span>
              </div>
              <input
                id="qty-slider"
                type="range"
                min={1}
                max={20}
                value={quantity}
                onChange={(e) => {
                  setQuantity(Number(e.target.value));
                  setBlueprintSaved(false);
                }}
                className="mt-3 w-full accent-emerald-700"
              />
              <div className="mt-1 flex justify-between font-mono-tabular text-[11px] text-slate-500">
                <span>1 unit (Mandiri)</span>
                <span>10 unit (Kelompok)</span>
                <span>20 unit (Kelas)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Stage: Live Craft Blueprint & Math Budget Simulator */}
        <div className="space-y-6 lg:col-span-7">
          {/* Preview + Cost Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                {template.image ? (
                  <div className="h-full min-h-[210px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <ResilientImage
                      src={template.image}
                      alt={`Referensi produk ${template.name}`}
                      fallbackTitle={template.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <SachetCraftDiagram />
                )}
              </div>

              <div className="flex flex-col justify-between md:col-span-7">
                <div>
                  <p className="text-xs font-semibold text-sky-800">{template.craftCategory}</p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">{template.name}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    <strong className="text-slate-900">Masalah yang dijawab:</strong>{' '}
                    {template.targetProblem}
                  </p>
                </div>

                {/* Live Cost & Waste Impact Table */}
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Calculator className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>Simulasi Anggaran Bahan Murah</span>
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        isVeryCheap ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isVeryCheap ? 'Sangat Murah' : 'Ekonomis'}</span>
                    </span>
                  </div>

                  <dl className="mt-3 space-y-2 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-600">Limbah utama ({template.wasteLabel})</dt>
                      <dd className="font-mono-tabular font-semibold text-emerald-700">Rp 0</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-600">Modal bahan tambahan / 1 unit</dt>
                      <dd className="font-mono-tabular font-semibold text-slate-900">
                        {formatRupiah(unitCostRp)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-600">Total modal untuk {quantity} unit</dt>
                      <dd className="font-mono-tabular font-semibold text-slate-900">
                        {formatRupiah(totalCostRp)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-slate-200 pt-2">
                      <dt className="font-semibold text-slate-800">
                        Estimasi nilai jual ({formatRupiah(template.recommendedSellingPrice)}/unit)
                      </dt>
                      <dd className="font-mono-tabular font-bold text-slate-900">
                        {formatRupiah(totalRevenueRp)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-semibold text-emerald-800">Potensi keuntungan kelompok</dt>
                      <dd className="font-mono-tabular font-bold text-emerald-700">
                        {formatRupiah(totalProfitRp)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-semibold text-sky-800">Sampah anorganik terselamatkan</dt>
                      <dd className="font-mono-tabular font-bold text-sky-800">
                        {totalSavedGrams >= 1000
                          ? `${(totalSavedGrams / 1000).toFixed(2)} kg`
                          : `${totalSavedGrams} gram`}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          {/* STEM Blueprint & Work Steps */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Analisis 4 Pilar STEM pada Rancangan Ini
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-xs font-bold text-sky-800">S · Sains</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {template.stemMapping.science}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-xs font-bold text-emerald-800">T · Teknologi</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {template.stemMapping.technology}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-xs font-bold text-amber-800">E · Rekayasa</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {template.stemMapping.engineering}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-xs font-bold text-indigo-800">M · Matematika</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {template.stemMapping.mathematics}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 border-t border-slate-100 pt-5 md:grid-cols-2">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ClipboardList className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span>Langkah Pembuatan</span>
                </div>
                <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-700">
                  {template.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Hammer className="h-4 w-4 text-slate-600" aria-hidden="true" />
                    <span>Alat & Prosedur K3</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">
                    Alat: {template.toolsRequired.join(', ')}.
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Keselamatan Kerja (K3)</span>
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-amber-900">
                    {template.safetyNotes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleSaveBlueprint}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Simpan Cetak Biru Rancangan</span>
              </button>

              {blueprintSaved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Rancangan "{template.name}" tersimpan ({formatRupiah(unitCostRp)}/unit). Bagian 3 selesai!
                  </span>
                </span>
              )}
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
        nextLabel="Selesai & Lanjut ke Bagian 4 (Kuis)"
      />
    </div>
  );
}
