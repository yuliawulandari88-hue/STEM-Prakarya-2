import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Compass,
  FlaskConical,
  Hammer,
  ClipboardCheck,
  Gamepad2,
  RotateCcw,
} from 'lucide-react';
import { IMAGES, MODULES, ModuleKey, SectionId } from '../data/stemData';
import { ResilientImage } from './ResilientImage';

interface HomeViewProps {
  completed: Record<ModuleKey, boolean>;
  onNavigate: (section: SectionId) => void;
  onResetProgress: () => void;
  quizScore: { correct: number; total: number } | null;
}

const MODULE_ICONS: Record<ModuleKey, typeof Compass> = {
  misteri: Compass,
  kenali: FlaskConical,
  rancang: Hammer,
  kuis: ClipboardCheck,
};

export function HomeView({
  completed,
  onNavigate,
  onResetProgress,
  quizScore,
}: HomeViewProps) {
  const completedCount = MODULES.filter((m) => completed[m.id]).length;
  const nextModule = MODULES.find((m) => !completed[m.id]) ?? MODULES[0];

  return (
    <div className="space-y-14">
      {/* Hero Section: 2-Column Balanced Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 lg:col-span-7 lg:p-10">
          <div>
            <p className="text-xs font-medium tracking-wide text-emerald-700">
              Prakarya SMP Kelas VIII · Media Pembelajaran Interaktif STEM
            </p>
            <h1 className="mt-3 max-w-xl text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]">
              Misi Limbah Anorganik
            </h1>

            {/* Core Driving Problem Box */}
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
              <p className="text-xs font-semibold tracking-wide text-emerald-800">
                Masalah Nyata di Sekitar Kita
              </p>
              <p className="mt-2 text-lg font-semibold leading-snug text-slate-900 sm:text-xl">
                “Sampah disekitar sekolahku. Bisakah kita membuat kerajinan limbah anorganik dari bahan murah ?”
              </p>
            </div>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600">
              Ikuti 4 misi beruntun untuk menyelidiki penumpukan sampah di lingkungan sekolah,
              mempelajari sifat fisik limbah anorganik, merancang produk fungsional berbiaya hemat,
              hingga menguji pemahamanmu melalui kuis STEM.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6">
            <button
              type="button"
              onClick={() => onNavigate(nextModule.id)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0"
            >
              <span>
                {completedCount === 0
                  ? 'Mulai Misi: Bagian 1'
                  : completedCount === MODULES.length
                    ? 'Tinjau Ulang Bagian 1'
                    : `Lanjutkan ke Bagian ${nextModule.order}`}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="font-mono-tabular text-sm text-slate-600">
              Progres misi: <strong className="text-slate-900">{completedCount}/4</strong> bagian selesai
            </span>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={onResetProgress}
                className="ml-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Atur Ulang Progres</span>
              </button>
            )}
          </div>
        </div>

        {/* Hero Media */}
        <div className="relative min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:col-span-5">
          <ResilientImage
            src={IMAGES.heroSchool}
            alt="Siswa SMP memilah sampah botol plastik, kaleng minuman, dan botol kaca di halaman sekolah untuk proyek kerajinan daur ulang"
            fallbackTitle="Bank Sampah & Bengkel Prakarya Sekolah"
            className="h-full w-full object-cover lg:h-full"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-6 text-white">
            <p className="text-xs font-medium text-emerald-300">
              Konteks Sekolah · Observasi Lapangan
            </p>
            <p className="mt-1 text-sm font-medium leading-snug text-white">
              Botol PET, bungkus sachet, kaleng bekas, dan toples kaca dapat diubah menjadi karya
              bernilai guna tinggi dengan modal terjangkau.
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column STEM Pillar Strip */}
      <section aria-label="Pendekatan STEM" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-sky-700">S · Sains (Science)</p>
          <p className="mt-1.5 text-sm font-semibold text-slate-900">Sifat & Dekomposisi Bahan</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Menganalisis perbedaan polimer plastik, logam, kaca, dan lama waktu terurai di alam.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-emerald-700">T · Teknologi (Technology)</p>
          <p className="mt-1.5 text-sm font-semibold text-slate-900">Alat & Teknik Pengolahan</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Memilih teknik potong, anyam, mozaik, dan penghalusan tepi sesuai prinsip K3.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-amber-700">E · Rekayasa (Engineering)</p>
          <p className="mt-1.5 text-sm font-semibold text-slate-900">Desain Struktur Fungsional</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Merancang produk kokoh, stabil, aman digunakan, dan menjawab masalah sampah sekolah.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-indigo-700">M · Matematika (Mathematics)</p>
          <p className="mt-1.5 text-sm font-semibold text-slate-900">Dimensi & Biaya Murah</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Menghitung ukuran pola, massa limbah terselamatkan, modal patungan, dan efisiensi biaya.
          </p>
        </div>
      </section>

      {/* Sequential 4-Part Menu */}
      <section aria-labelledby="menu-beruntun-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Alur Belajar Beruntun</p>
            <h2 id="menu-beruntun-heading" className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Menu 4 Bagian Misi Limbah Anorganik
            </h2>
          </div>
          <p className="text-sm text-slate-600">
            Selesaikan setiap bagian secara berurutan untuk menuntaskan misi dan membuka tanda centang selesai.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {MODULES.map((mod) => {
            const Icon = MODULE_ICONS[mod.id];
            const isDone = completed[mod.id];

            return (
              <article
                key={mod.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors ${
                  isDone
                    ? 'border-emerald-300 bg-emerald-50/35'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                          isDone
                            ? 'border-emerald-200 bg-emerald-100 text-emerald-800'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-mono-tabular text-xs font-medium text-slate-500">
                          Bagian {mod.order} · ±{mod.estimatedMinutes} menit
                        </p>
                        <h3 className="mt-0.5 text-lg font-bold text-slate-900">
                          {mod.title}
                        </h3>
                      </div>
                    </div>

                    {/* Completion Checkmark Indicator (Dual-coded: Icon + Text) */}
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                        isDone ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                          <span>Selesai</span>
                        </>
                      ) : (
                        <>
                          <Circle className="h-5 w-5 text-slate-300" aria-hidden="true" />
                          <span>Belum</span>
                        </>
                      )}
                    </div>
                  </div>

                  <p className="mt-4 text-xs font-medium text-sky-800">
                    Fokus STEM: {mod.stemFocus}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{mod.summary}</p>

                  {mod.id === 'kuis' && quizScore && (
                    <p className="mt-3 font-mono-tabular text-xs font-medium text-emerald-800">
                      Skor terakhir: {quizScore.correct}/{quizScore.total} benar (
                      {Math.round((quizScore.correct / quizScore.total) * 100)}%)
                    </p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => onNavigate(mod.id)}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isDone
                        ? 'border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    <span>{isDone ? 'Buka Kembali' : `Buka Bagian ${mod.order}`}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Game Edukasi Interaktif 3D */}
      <section aria-labelledby="game-edukasi-heading" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-700">
              <Gamepad2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-sky-800">
                Latihan Refleks & Keterampilan STEM · Game Edukasi 3D
              </p>
              <h2 id="game-edukasi-heading" className="mt-1 text-xl font-bold text-slate-900">
                Pilah & Rakit 3D
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
                Masuki bengkel daur ulang 3D interaktif! Klik tong sampah 3D langsung di layar
                untuk memilah objek botol PET, kaleng, kaca, dan sampah organik sambil merakit
                karya kerajinan 3D.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('game')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap shrink-0"
          >
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
            <span>Mainkan Game 3D</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Galeri Visual 3D Limbah Anorganik */}
      <section aria-labelledby="galeri-3d-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Visual Bahan Baku Sekitar Sekolah</p>
            <h2 id="galeri-3d-heading" className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Galeri Limbah Anorganik 3D
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('kenali')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <span>Eksplorasi & Putar Model 3D di Bagian 2</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Botol Plastik PET & Tutup',
              group: 'Limbah Lunak Anorganik',
              img: IMAGES.waste3dPlastic,
              alt: 'Render 3D botol plastik PET bening dan tutup botol warna-warni',
            },
            {
              title: 'Kemasan Sachet & Sedotan',
              group: 'Limbah Lunak Anorganik',
              img: IMAGES.waste3dSachet,
              alt: 'Render 3D kemasan minuman sachet berlapis foil dan sedotan plastik',
            },
            {
              title: 'Kaleng Minuman Aluminium',
              group: 'Limbah Keras Anorganik',
              img: IMAGES.waste3dAluminum,
              alt: 'Render 3D kaleng minuman aluminium daur ulang',
            },
            {
              title: 'Toples Kaca, CD & Keramik',
              group: 'Limbah Keras Anorganik',
              img: IMAGES.waste3dGlass,
              alt: 'Render 3D toples kaca, keping CD pelangi, dan pecahan keramik mozaik',
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => onNavigate('kenali')}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-colors hover:border-emerald-400"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <ResilientImage
                  src={card.img}
                  alt={card.alt}
                  fallbackTitle={card.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4">
                <p className="text-[11px] font-medium text-sky-800">{card.group}</p>
                <h3 className="mt-1 text-sm font-bold text-slate-900">{card.title}</h3>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
