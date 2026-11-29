export type SectionId = 'beranda' | 'misteri' | 'kenali' | 'rancang' | 'kuis' | 'game';

export type ModuleKey = 'misteri' | 'kenali' | 'rancang' | 'kuis';

export interface ModuleMeta {
  id: ModuleKey;
  order: string;
  title: string;
  shortTitle: string;
  stemFocus: string;
  summary: string;
  estimatedMinutes: number;
}

export const MODULES: ModuleMeta[] = [
  {
    id: 'misteri',
    order: '01',
    title: 'Misteri Sampah',
    shortTitle: 'Misteri Sampah',
    stemFocus: 'Sains & Matematika Audit Lingkungan',
    summary:
      'Selidiki temuan sampah di berbagai titik sekolah, identifikasi jenisnya, dan hitung lama waktu terurai secara alami.',
    estimatedMinutes: 8,
  },
  {
    id: 'kenali',
    order: '02',
    title: 'Kenali Limbah Anorganik',
    shortTitle: 'Kenali Limbah',
    stemFocus: 'Sains Material & Teknologi Pengolahan',
    summary:
      'Bandingkan sifat fisik limbah anorganik lunak dan keras, pelajari prinsip 3R, serta tentukan alat dan teknik K3.',
    estimatedMinutes: 10,
  },
  {
    id: 'rancang',
    order: '03',
    title: 'Rancang Kerajinan Limbah Anorganik',
    shortTitle: 'Rancang Kerajinan',
    stemFocus: 'Rekayasa Desain & Estimasi Biaya Murah',
    summary:
      'Rancang produk kerajinan dari sampah sekolah, pilih bahan pendukung hemat biaya, dan uji kelayakan cetak biru STEM.',
    estimatedMinutes: 12,
  },
  {
    id: 'kuis',
    order: '04',
    title: 'Kuis Limbah Anorganik',
    shortTitle: 'Kuis Evaluasi',
    stemFocus: 'Evaluasi Terpadu Prakarya & STEM',
    summary:
      'Uji pemahamanmu mengenai klasifikasi bahan, teknik pembentukan, keselamatan kerja, dan perhitungan ekonomi kerajinan.',
    estimatedMinutes: 7,
  },
];

export const IMAGES = {
  heroSchool: '/src/assets/images/hero_school_waste_mission_1795921973823.jpg',
  craftPlastic: '/src/assets/images/craft_plastic_organizer_1795921974147.jpg',
  craftTin: '/src/assets/images/craft_tin_planter_1795921975030.jpg',
  craftGlass: '/src/assets/images/craft_glass_mosaic_1795921975052.jpg',
  waste3dPlastic: '/src/assets/images/waste_3d_plastic_pet_1795923098019.jpg',
  waste3dSachet: '/src/assets/images/waste_3d_sachet_straw_1795923098767.jpg',
  waste3dAluminum: '/src/assets/images/waste_3d_aluminum_cans_1795923099507.jpg',
  waste3dGlass: '/src/assets/images/waste_3d_glass_ceramic_cd_1795923100357.jpg',
};

export interface WasteMysteryItem {
  id: string;
  location: string;
  itemName: string;
  clue: string;
  weeklyMassGrams: number;
  correctCategory: 'anorganik-lunak' | 'anorganik-keras' | 'organik';
  decompositionYears: string;
  decompositionNumeric: number;
  scienceExplanation: string;
  craftPotential: string;
  wasteImage?: string;
}

export const WASTE_MYSTERY_ITEMS: WasteMysteryItem[] = [
  {
    id: 'pet-bottle',
    location: 'Dekat Kantin Sekolah',
    itemName: 'Botol Minuman Plastik PET (600 ml)',
    clue: 'Bening, ringan, lentur saat ditekan, dan ditemukan menumpuk setelah jam istirahat.',
    weeklyMassGrams: 1850,
    correctCategory: 'anorganik-lunak',
    decompositionYears: '450 tahun',
    decompositionNumeric: 450,
    scienceExplanation:
      'Polietilena tereftalat (PET) tersusun atas rantai polimer sintetis yang ikatannya sangat sulit diputus oleh mikroorganisme pengurai di tanah.',
    craftPotential: 'Wadah alat tulis meja, pot gantung hidroponik sederhana, atau kap lampu hias.',
    wasteImage: IMAGES.waste3dPlastic,
  },
  {
    id: 'sachet-pack',
    location: 'Selasar Kelas VIII',
    itemName: 'Bungkus Minuman Sachet Multilayer',
    clue: 'Lembaran tipis mengilap di bagian dalam, tidak tembus air, dan sulit sobek dengan tangan basah.',
    weeklyMassGrams: 920,
    correctCategory: 'anorganik-lunak',
    decompositionYears: '200–400 tahun',
    decompositionNumeric: 300,
    scienceExplanation:
      'Kemasan sachet memadukan lapisan plastik (PP/PE) dengan foil aluminium tipis sehingga tahan lembap dan awet di alam terbuka.',
    craftPotential: 'Tas anyaman, tempat pensil lipat, atau dompet koin dengan teknik anyam tanpa lem.',
    wasteImage: IMAGES.waste3dSachet,
  },
  {
    id: 'aluminum-can',
    location: 'Tepi Lapangan Olahraga',
    itemName: 'Kaleng Minuman Aluminium Bekas',
    clue: 'Ringan namun kaku, memantulkan cahaya, berbunyi nyaring saat diketuk, tidak mudah robek.',
    weeklyMassGrams: 1340,
    correctCategory: 'anorganik-keras',
    decompositionYears: '80–200 tahun',
    decompositionNumeric: 150,
    scienceExplanation:
      'Aluminium mengalami oksidasi sangat lambat dan tidak membusuk secara biologis seperti sisa tumbuhan atau makanan.',
    craftPotential: 'Pot sukulen meja belajar, wadah kuas lukis, atau miniatur lampu hias berlubang.',
    wasteImage: IMAGES.waste3dAluminum,
  },
  {
    id: 'glass-jar',
    location: 'Gudang Belakang Koperasi',
    itemName: 'Toples / Botol Kaca Bekas Selai',
    clue: 'Bening, berat, keras, kaku, dan berisiko pecah jika terjatuh di lantai beton.',
    weeklyMassGrams: 1600,
    correctCategory: 'anorganik-keras',
    decompositionYears: '> 1.000.000 tahun',
    decompositionNumeric: 1000000,
    scienceExplanation:
      'Kaca terbuat dari silika (pasir kuarsa) yang dilebur pada suhu tinggi. Strukturnya sangat stabil secara kimiawi sehingga nyaris abadi di tanah.',
    craftPotential: 'Lampu meja hias bermotif mozaik atau vas bunga tahan air.',
    wasteImage: IMAGES.waste3dGlass,
  },
  {
    id: 'banana-leaves',
    location: 'Sudut Taman & Kantin',
    itemName: 'Daun Pisang & Sisa Kulit Buah',
    clue: 'Berubah warna menjadi kecokelatan dalam 2 hari, lembek, dan mulai berbau bila dibiarkan.',
    weeklyMassGrams: 2400,
    correctCategory: 'organik',
    decompositionYears: '2–4 minggu',
    decompositionNumeric: 0.1,
    scienceExplanation:
      'Mengandung serat selulosa dan senyawa karbon alami yang cepat diuraikan bakteri dan jamur menjadi kompos.',
    craftPotential: 'Lebih cocok diolah menjadi pupuk kompos taman sekolah dibanding kerajinan anorganik.',
  },
  {
    id: 'ceramic-cd',
    location: 'Area Perpustakaan & Lab',
    itemName: 'Kepingan CD Rusak & Pecahan Keramik',
    clue: 'Kaku, permukaan mengilap atau memantulkan pelangi, tepi tajam bila patah.',
    weeklyMassGrams: 680,
    correctCategory: 'anorganik-keras',
    decompositionYears: '1.000+ tahun',
    decompositionNumeric: 1000,
    scienceExplanation:
      'Keping CD berbahan polikarbonat berlapis aluminium, sedangkan keramik adalah tanah liat terbakar yang mengeras permanen.',
    craftPotential: 'Keping mozaik penghias bingkai foto, cermin, atau permukaan toples kaca.',
    wasteImage: IMAGES.waste3dGlass,
  },
];

export interface SchoolWasteStat {
  label: string;
  massKg: number;
  category: string;
  decomposeLabel: string;
}

export const SCHOOL_AUDIT_STATS: SchoolWasteStat[] = [
  { label: 'Botol Plastik PET', massKg: 4.8, category: 'Anorganik Lunak', decomposeLabel: '450 thn' },
  { label: 'Bungkus Sachet & Sedotan', massKg: 3.1, category: 'Anorganik Lunak', decomposeLabel: '300 thn' },
  { label: 'Kaleng Minuman', massKg: 2.6, category: 'Anorganik Keras', decomposeLabel: '150 thn' },
  { label: 'Botol Kaca & Keramik', massKg: 1.9, category: 'Anorganik Keras', decomposeLabel: '1 Jt+ thn' },
];

export interface InorganicMaterial {
  id: string;
  name: string;
  group: 'Limbah Lunak Anorganik' | 'Limbah Keras Anorganik';
  chemicalBase: string;
  flexibility: number; // 1-100
  waterResistance: number; // 1-100
  cutDifficulty: number; // 1-100
  safetyRisk: 'Rendah' | 'Sedang' | 'Tinggi (Perlu Sarung Tangan)';
  toolsNeeded: string[];
  recommendedTechniques: string[];
  principle3R: string;
  craftExamples: string[];
  image?: string;
  wasteImage: string;
  visual3dKind: 'bottle' | 'sachet' | 'straw' | 'can' | 'glass' | 'ceramic';
}

export const INORGANIC_MATERIALS: InorganicMaterial[] = [
  {
    id: 'pet',
    name: 'Botol Plastik PET',
    group: 'Limbah Lunak Anorganik',
    chemicalBase: 'Polietilena Tereftalat (kode daur ulang #1)',
    flexibility: 78,
    waterResistance: 98,
    cutDifficulty: 25,
    safetyRisk: 'Rendah',
    toolsNeeded: ['Gunting tajam', 'Cutter', 'Penggaris besi', 'Setrika/lilin penghalus tepi'],
    recommendedTechniques: ['Pemotongan pola', 'Lilit tali rami/benang wol', 'Penyambungan lem tembak'],
    principle3R:
      'Reuse & Recycle: Mengubah botol sekali pakai menjadi wadah fungsional memperpanjang umur pakai hingga bertahun-tahun.',
    craftExamples: ['Wadah alat tulis meja belajar', 'Pot gantung self-watering', 'Lentera gantung'],
    image: IMAGES.craftPlastic,
    wasteImage: IMAGES.waste3dPlastic,
    visual3dKind: 'bottle',
  },
  {
    id: 'sachet',
    name: 'Kemasan Plastik Sachet',
    group: 'Limbah Lunak Anorganik',
    chemicalBase: 'Polipropilena & Lapisan Aluminium Foil',
    flexibility: 92,
    waterResistance: 99,
    cutDifficulty: 15,
    safetyRisk: 'Rendah',
    toolsNeeded: ['Gunting kain/kertas', 'Lap bersih', 'Penggaris'],
    recommendedTechniques: ['Lipat & Anyam (tanpa lem)', 'Jahit tangan tepi'],
    principle3R:
      'Reduce & Recycle: Kemasan multilayer sulit didaur ulang pabrik, sehingga anyaman manual menjadi solusi terbaik.',
    craftExamples: ['Dompet koin anyam', 'Tempat pensil lipat', 'Tatakan gelas tahan air'],
    wasteImage: IMAGES.waste3dSachet,
    visual3dKind: 'sachet',
  },
  {
    id: 'kaleng',
    name: 'Kaleng Aluminium / Logam Tipis',
    group: 'Limbah Keras Anorganik',
    chemicalBase: 'Paduan Aluminium (Al) / Baja Lapis Timah',
    flexibility: 22,
    waterResistance: 95,
    cutDifficulty: 72,
    safetyRisk: 'Tinggi (Perlu Sarung Tangan)',
    toolsNeeded: ['Pembuka kaleng aman (safety opener)', 'Tang jepit', 'Amplas halus', 'Kuas & cat akrilik'],
    recommendedTechniques: ['Pengamplasan tepi tajam', 'Pelipatan bibir kaleng', 'Pengecatan pola geometris'],
    principle3R:
      'Reuse & Upcycle: Memanfaatkan bentuk silinder kokoh kaleng agar tidak terbuang sebelum dilebur.',
    craftExamples: ['Pot sukulen geometris', 'Tempat kuas & pensil kokoh', 'Celengan meja'],
    image: IMAGES.craftTin,
    wasteImage: IMAGES.waste3dAluminum,
    visual3dKind: 'can',
  },
  {
    id: 'kaca',
    name: 'Botol & Toples Kaca Bekas',
    group: 'Limbah Keras Anorganik',
    chemicalBase: 'Silikon Dioksida (SiO2 / Silika)',
    flexibility: 5,
    waterResistance: 100,
    cutDifficulty: 90,
    safetyRisk: 'Tinggi (Perlu Sarung Tangan)',
    toolsNeeded: ['Sabun cuci & sikat botol', 'Lem silikon/PVAc putih', 'Nat keramik/spesifikasi perekat'],
    recommendedTechniques: ['Pelapisan mozaik tanpa memotong kaca', 'Lilit tali goni', 'Pengecatan kaca'],
    principle3R:
      'Reuse Kreatif: Menghindari pemotongan kaca berisiko tinggi pada tingkat SMP dengan menempelkan ornamen pada permukaan utuh.',
    craftExamples: ['Lampu tidur mozaik toples', 'Vas bunga meja guru', 'Wadah kapur/penjepit kertas'],
    image: IMAGES.craftGlass,
    wasteImage: IMAGES.waste3dGlass,
    visual3dKind: 'glass',
  },
  {
    id: 'keramik-cd',
    name: 'Pecahan Keramik & CD Bekas',
    group: 'Limbah Keras Anorganik',
    chemicalBase: 'Silikat Terbakar / Polikarbonat + Lapisan Logam',
    flexibility: 10,
    waterResistance: 100,
    cutDifficulty: 80,
    safetyRisk: 'Sedang',
    toolsNeeded: ['Gunting kuat (untuk CD)', 'Kain pembungkus & palu karet (pecahan tumpul)', 'Kacamata pelindung'],
    recommendedTechniques: ['Mozaik (penyusunan keping warna)', 'Pengisian celah dengan dempul/semen putih'],
    principle3R:
      'Recycle Mozaik: Pecahan yang tidak utuh justru bernilai seni tinggi saat disusun menjadi pola berulang.',
    craftExamples: ['Bingkai cermin mozaik', 'Alas panci keramik', 'Pelapis lampu toples'],
    image: IMAGES.craftGlass,
    wasteImage: IMAGES.waste3dGlass,
    visual3dKind: 'ceramic',
  },
  {
    id: 'sedotan-tutup',
    name: 'Sedotan & Tutup Botol HDPE',
    group: 'Limbah Lunak Anorganik',
    chemicalBase: 'Polipropilena (PP) & High-Density Polyethylene (HDPE)',
    flexibility: 65,
    waterResistance: 97,
    cutDifficulty: 30,
    safetyRisk: 'Rendah',
    toolsNeeded: ['Gunting', 'Lem tembak suhu rendah', 'Karton bekas sebagai alas'],
    recommendedTechniques: ['Susun pola mozaik tutup botol', 'Belah & bentuk kelopak (sedotan)'],
    principle3R:
      'Reduce & Reuse: Mengganti kebiasaan sekali pakai sekaligus mengumpulkan warna seragam untuk karya kolase 3D.',
    craftExamples: ['Mural papan kelas dari tutup botol', 'Bunga hias sedotan', 'Gantungan kunci'],
    wasteImage: IMAGES.waste3dSachet,
    visual3dKind: 'straw',
  },
];

export interface CraftTemplate {
  id: string;
  name: string;
  baseWasteId: 'pet' | 'kaleng' | 'kaca' | 'sachet';
  wasteLabel: string;
  wasteMassPerUnitGrams: number;
  targetProblem: string;
  craftCategory: 'Benda Pakai (Fungsional)' | 'Benda Hias & Fungsional';
  toolsRequired: string[];
  safetyNotes: string[];
  steps: string[];
  image?: string;
  stemMapping: {
    science: string;
    technology: string;
    engineering: string;
    mathematics: string;
  };
  recommendedSellingPrice: number;
}

export const CRAFT_TEMPLATES: CraftTemplate[] = [
  {
    id: 'organizer-pet',
    name: 'Organizer Meja Belajar PET & Tali Lilit',
    baseWasteId: 'pet',
    wasteLabel: '3 Botol Plastik PET 600 ml',
    wasteMassPerUnitGrams: 75,
    targetProblem: 'Penumpukan botol minuman plastik di kantin dan meja belajar berantakan.',
    craftCategory: 'Benda Pakai (Fungsional)',
    toolsRequired: ['Gunting / Cutter', 'Penggaris 30 cm', 'Spidol penanda', 'Setrika hangat + kertas HVS (penghalus tepi)'],
    safetyNotes: [
      'Gunakan alas potong saat memakai cutter agar meja tidak tergores.',
      'Haluskan tepi potongan botol dengan menempelkannya sebentar ke setrika beralas kertas agar tidak tajam.',
    ],
    steps: [
      'Cuci bersih 3 botol PET dan keringkan hingga tidak berbau.',
      'Ukur ketinggian berjenjang (10 cm, 13 cm, dan 16 cm) dengan penggaris lalu potong rapi.',
      'Haluskan bagian bibir potongan menggunakan teknik pemanasan ringan agar aman disentuh.',
      'Gabungkan ketiga tabung sejajar di atas alas karton bekas dan balut dengan bahan lilit pilihan.',
    ],
    image: IMAGES.craftPlastic,
    stemMapping: {
      science: 'Memanfaatkan sifat polimer PET yang ringan, kedap air, dan tahan benturan.',
      technology: 'Penggunaan teknik pelunakan termal ringan untuk menumpulkan tepi plastik.',
      engineering: 'Desain struktur 3 silinder bertingkat dengan alas lebar agar titik berat stabil dan tidak mudah terguling.',
      mathematics: 'Pengukuran tinggi bertingkat (10:13:16 cm) serta perhitungan panjang keliling lilitan tali (π × d).',
    },
    recommendedSellingPrice: 15000,
  },
  {
    id: 'pot-kaleng',
    name: 'Pot Sukulen & Wadah Pensil Kaleng Geometris',
    baseWasteId: 'kaleng',
    wasteLabel: '2 Kaleng Minuman Bekas (330 ml)',
    wasteMassPerUnitGrams: 32,
    targetProblem: 'Kaleng minuman di lapangan olahraga berkarat atau mengotori taman sekolah.',
    craftCategory: 'Benda Hias & Fungsional',
    toolsRequired: ['Pembuka kaleng aman', 'Amplas halus ukuran 400', 'Selotip kertas (masking tape)', 'Kuas kecil'],
    safetyNotes: [
      'Wajib memakai sarung tangan kain saat merapikan bibir kaleng.',
      'Amplas seluruh bagian tepi atas hingga benar-benar tumpul sebelum mengecat.',
    ],
    steps: [
      'Bersihkan bagian dalam kaleng dengan air sabun dan keringkan total.',
      'Buka tutup atas menggunakan pembuka kaleng aman lalu amplas bibir kaleng.',
      'Tempelkan selotip kertas membentuk pola segitiga atau garis geometris simetris.',
      'Aplikasikan cat dasar dan warna utama secara merata, tunggu kering, lalu lepaskan selotip.',
    ],
    image: IMAGES.craftTin,
    stemMapping: {
      science: 'Lapisan cat akrilik melindungi logam aluminium/kaleng dari proses oksidasi (korosi).',
      technology: 'Teknik masking tape untuk menghasilkan batas pola geometris presisi tanpa mesin cetak.',
      engineering: 'Konstruksi wadah silinder berdinding kaku yang mampu menopang beban tanah kering dan alat tulis berat.',
      mathematics: 'Pembagian sudut pola geometris simetris pada selimut tabung (keliling = 2πr).',
    },
    recommendedSellingPrice: 18000,
  },
  {
    id: 'lampu-mozaik',
    name: 'Lampu Hias / Vas Mozaik Toples Kaca',
    baseWasteId: 'kaca',
    wasteLabel: '1 Toples Kaca Bekas + Keping CD Rusak',
    wasteMassPerUnitGrams: 260,
    targetProblem: 'Limbah toples kaca koperasi dan CD rusak yang sulit terurai ratusan ribu tahun.',
    craftCategory: 'Benda Hias & Fungsional',
    toolsRequired: ['Gunting kuat (memotong CD)', 'Kain lap & wadah air', 'Stick pengaduk lem', 'Sarung tangan'],
    safetyNotes: [
      'Jangan memecahkan botol kaca utuh; gunakan keping CD/keramik tumpul untuk ditempel di luar.',
      'Pakai sarung tangan dan sapu bersih sisa potongan kecil di meja kerja.',
    ],
    steps: [
      'Rendam toples kaca untuk melepas label kertas, lalu cuci dan keringkan.',
      'Gunting keping CD bekas atau siapkan keping mozaik berwarna ukuran 1–1,5 cm.',
      'Oleskan perekat kuat secara bertahap pada dinding luar toples dan susun keping berjarak 2 mm.',
      'Isi celah antar keping dengan nat/dempul tipis lalu bersihkan permukaan mozaik hingga mengilap.',
    ],
    image: IMAGES.craftGlass,
    stemMapping: {
      science: 'Sifat optik pemantulan cahaya (refleksi & dispersi pelangi) pada keping CD dan kaca transparan.',
      technology: 'Pemilihan perekat resin/silikon yang kompatibel merekatkan permukaan non-pori (kaca dan plastik).',
      engineering: 'Susunan keping mozaik dengan celah seragam agar tidak saling menumpuk dan tahan panas lampu LED.',
      mathematics: 'Estimasi luas selimut tabung (L = 2πrt) untuk menghitung kebutuhan jumlah keping mozaik 1,5 cm².',
    },
    recommendedSellingPrice: 25000,
  },
  {
    id: 'dompet-sachet',
    name: 'Tempat Pensil Anyaman Kemasan Sachet',
    baseWasteId: 'sachet',
    wasteLabel: '24 Bungkus Sachet Minuman Bersih',
    wasteMassPerUnitGrams: 48,
    targetProblem: 'Sampah bungkus sachet kantin yang menyumbat selokan sekolah.',
    craftCategory: 'Benda Pakai (Fungsional)',
    toolsRequired: ['Gunting', 'Penggaris', 'Klip penjepit kertas', 'Jarum tumpul & benang jahit'],
    safetyNotes: [
      'Pastikan seluruh bungkus sachet sudah dicuci dengan sabun dan dijemur kering agar bebas jamur.',
      'Berhati-hati saat menjahit tepi lipatan tebal menggunakan jarum tangan.',
    ],
    steps: [
      'Cuci dan keringkan 24 bungkus sachet, lalu potong bagian atas dan bawahnya menjadi pita selebar 4 cm.',
      'Lipat setiap pita menjadi bilah ganda selebar 1 cm agar kuat dan tidak mudah robek.',
      'Anyam bilah sachet saling mengunci membentuk lembaran pola silang empat hingga ukuran 20 × 12 cm.',
      'Lipat dua lembaran anyaman, jahit sisi kiri-kanan, dan pasang kancing/perekat penutup.',
    ],
    stemMapping: {
      science: 'Struktur anyaman mendistribusikan gaya tarik secara merata ke seluruh lembaran plastik.',
      technology: 'Teknik penguncian mekanis (interlocking fold) meminimalkan ketergantungan pada lem kimia.',
      engineering: 'Pengaturan ketebalan lipatan ganda (4 lapis) menciptakan struktur dinding dompet yang lentur namun kokoh.',
      mathematics: 'Perhitungan rasio modul anyaman (jumlah pita horizontal × vertikal) untuk mencapai ukuran 20 × 12 cm.',
    },
    recommendedSellingPrice: 12000,
  },
];

export interface AddonMaterialOption {
  id: string;
  name: string;
  unitCostRp: number;
  costNote: string;
  isUpcycledBonus?: boolean;
}

export const ADDON_JOINING_OPTIONS: AddonMaterialOption[] = [
  {
    id: 'no-glue-interlock',
    name: 'Kuncian Lipat / Tali Bekas Sekolah',
    unitCostRp: 0,
    costNote: 'Rp 0 (memanfaatkan tali rafia/benang sisa prakarya)',
    isUpcycledBonus: true,
  },
  {
    id: 'lem-tembak',
    name: 'Lem Tembak (1 batang patungan)',
    unitCostRp: 1500,
    costNote: 'Rp 1.500 per unit kerajinan',
  },
  {
    id: 'lem-silikon',
    name: 'Perekat Kuat Kaca/Logam (porsi hemat)',
    unitCostRp: 2500,
    costNote: 'Rp 2.500 per unit kerajinan',
  },
];

export const ADDON_FINISHING_OPTIONS: AddonMaterialOption[] = [
  {
    id: 'kain-perca',
    name: 'Kain Perca / Karton Bekas (Tanpa Beli)',
    unitCostRp: 0,
    costNote: 'Rp 0 (sisa jahitan atau kardus bekas koperasi)',
    isUpcycledBonus: true,
  },
  {
    id: 'tali-rami',
    name: 'Tali Rami & Benang Wol Hias (3 meter)',
    unitCostRp: 2000,
    costNote: 'Rp 2.000 per unit kerajinan',
  },
  {
    id: 'cat-akrilik',
    name: 'Cat Akrilik Patungan Kelompok (2 warna)',
    unitCostRp: 3000,
    costNote: 'Rp 3.000 per unit kerajinan',
  },
  {
    id: 'nat-mozaik',
    name: 'Dempul / Nat Mozaik Putih (porsi kecil)',
    unitCostRp: 2000,
    costNote: 'Rp 2.000 per unit kerajinan',
  },
];

export interface QuizQuestion {
  id: number;
  stemTag: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    stemTag: 'Sains · Klasifikasi Limbah',
    question:
      'Di sekitar kantin sekolah ditemukan botol minuman plastik PET, kaleng minuman aluminium, dan kulit pisang. Manakah pasangan yang seluruhnya termasuk limbah anorganik?',
    options: [
      'Botol plastik PET dan kulit pisang',
      'Botol plastik PET dan kaleng minuman aluminium',
      'Kulit pisang dan daun pembungkus makanan',
      'Sisa nasi goreng dan potongan karton basah',
    ],
    correctIndex: 1,
    explanation:
      'Limbah anorganik berasal dari bahan non-hayati (buatan pabrik atau mineral) seperti plastik PET dan logam aluminium yang sangat sulit terurai di alam.',
  },
  {
    id: 2,
    stemTag: 'Sains Material · Lunak vs Keras',
    question:
      'Perbedaan utama antara limbah lunak anorganik dan limbah keras anorganik dalam pelajaran Prakarya Kelas VIII adalah...',
    options: [
      'Limbah lunak berasal dari tumbuhan, sedangkan limbah keras dari hewan',
      'Limbah lunak anorganik mudah dibentuk dan lentur (seperti plastik sachet), sedangkan limbah keras bersifat kaku dan pejal (seperti kaca dan kaleng)',
      'Limbah lunak hanya bisa dibakar, sedangkan limbah keras bisa menjadi kompos dalam 2 minggu',
      'Limbah lunak selalu lebih mahal daripada limbah keras',
    ],
    correctIndex: 1,
    explanation:
      'Limbah lunak anorganik memiliki sifat fisik lentur, tipis, dan mudah digunting/dibentuk (plastik kemasan, sedotan), sedangkan limbah keras berwujud kaku dan padat (kaca, kaleng, keramik).',
  },
  {
    id: 3,
    stemTag: 'Prinsip 3R · Ekologi',
    question:
      'Siswa kelas VIII mengumpulkan 24 bungkus kopi/minuman sachet yang bersih lalu menganyamnya menjadi tempat pensil yang kuat. Tindakan ini menerapkan prinsip...',
    options: [
      'Pembuangan langsung (Dispose)',
      'Recycle & Upcycle (mengolah kembali sampah menjadi produk bernilai guna lebih tinggi)',
      'Reduce saja tanpa mengolah barang bekas',
      'Pembakaran terbuka (Incineration)',
    ],
    correctIndex: 1,
    explanation:
      'Mengubah sampah kemasan menjadi produk fungsional baru seperti tempat pensil merupakan penerapan Recycle dan Upcycle karena meningkatkan nilai fungsi serta nilai jualnya.',
  },
  {
    id: 4,
    stemTag: 'Teknologi & K3 · Keselamatan Kerja',
    question:
      'Saat membuat kerajinan pot tanaman dari kaleng minuman bekas, langkah keselamatan kerja (K3) yang paling tepat dilakukan sebelum mengecat adalah...',
    options: [
      'Memotong kaleng menggunakan gunting kertas tipis tanpa sarung tangan',
      'Membakar kaleng di dalam ruang kelas agar cat cepat kering',
      'Memakai sarung tangan kain, merapikan dan mengamplas bibir kaleng yang tajam hingga tumpul',
      'Mengetuk sisi kaleng dengan tangan kosong agar rata',
    ],
    correctIndex: 2,
    explanation:
      'Tepi potongan logam kaleng sangat tajam dan berisiko melukai tangan. Sarung tangan kerja dan pengamplasan tepi tajam wajib dilakukan pada tahap persiapan bahan.',
  },
  {
    id: 5,
    stemTag: 'Rekayasa · Teknik Pengolahan',
    question:
      'Untuk menghias toples kaca bekas tanpa risiko memotong kaca yang berbahaya bagi siswa SMP, teknik kerajinan yang paling aman dan estetis digunakan adalah...',
    options: [
      'Memecahkan toples kaca terlebih dahulu dengan palu',
      'Teknik mozaik menempelkan kepingan CD bekas atau keramik warna pada permukaan luar toples utuh',
      'Melebur kaca menggunakan kompor gas kelas',
      'Melubangi toples kaca dengan paku besi dan palu',
    ],
    correctIndex: 1,
    explanation:
      'Teknik mozaik memanfaatkan toples kaca tetap utuh sebagai wadah dasar, lalu menghias dinding luarnya dengan kepingan warna menggunakan perekat kuat.',
  },
  {
    id: 6,
    stemTag: 'Matematika · Efisiensi Biaya Bahan Murah',
    question:
      'Kelompok Rina membuat 5 buah organizer meja dari botol PET gratis di sekolah. Biaya patungan tali rami Rp 10.000 dan lem tembak Rp 7.500. Berapakah biaya produksi rata-rata per 1 unit organizer?',
    options: ['Rp 2.500', 'Rp 3.500', 'Rp 4.500', 'Rp 5.000'],
    correctIndex: 1,
    explanation:
      'Total biaya bahan pendukung = Rp 10.000 + Rp 7.500 = Rp 17.500 untuk 5 unit. Jadi biaya per unit = Rp 17.500 ÷ 5 = Rp 3.500 (sangat murah dan ekonomis).',
  },
  {
    id: 7,
    stemTag: 'Rekayasa · Stabilitas Struktur',
    question:
      'Mengapa wadah alat tulis dari botol plastik bekas perlu diberi alas karton tebal yang sedikit lebih lebar di bagian bawah?',
    options: [
      'Agar botol plastik berubah menjadi bahan organik',
      'Agar luas bidang tumpu bertambah sehingga pusat massa stabil dan wadah tidak mudah roboh saat diisi gunting atau penggaris',
      'Agar warna botol plastik langsung berubah tanpa perlu dicat',
      'Supaya lem tembak tidak menempel pada plastik',
    ],
    correctIndex: 1,
    explanation:
      'Secara prinsip rekayasa mekanik, memperlebar bidang alas dan menggabungkan tabung menurunkan risiko terguling akibat momen gaya dari benda tinggi seperti penggaris.',
  },
  {
    id: 8,
    stemTag: 'Matematika · Dampak Lingkungan & Keuntungan',
    question:
      'Jika 1 unit organizer menyelamatkan 75 gram plastik PET dan terjual Rp 15.000 dengan biaya produksi Rp 3.500, maka untuk 10 unit yang dibuat satu kelas, berapa total sampah plastik terselamatkan dan total keuntungannya?',
    options: [
      '750 gram sampah terselamatkan & keuntungan Rp 115.000',
      '75 gram sampah terselamatkan & keuntungan Rp 15.000',
      '500 gram sampah terselamatkan & keuntungan Rp 100.000',
      '750 gram sampah terselamatkan & keuntungan Rp 150.000',
    ],
    correctIndex: 0,
    explanation:
      'Massa terselamatkan = 10 × 75 g = 750 gram. Keuntungan per unit = Rp 15.000 - Rp 3.500 = Rp 11.500, sehingga untuk 10 unit keuntungannya Rp 115.000.',
  },
];

export type WasteBinType = 'organik' | 'anorganik-lunak' | 'anorganik-keras';

export interface GameWasteItem {
  id: string;
  name: string;
  bin: WasteBinType;
  massGrams: number;
  craftIdea: string;
  lessonTip: string;
  visualKind: 'bottle' | 'sachet' | 'straw' | 'can' | 'glass' | 'ceramic' | 'banana' | 'leaf';
}

export const GAME_WASTE_ITEMS: GameWasteItem[] = [
  {
    id: 'g-pet',
    name: 'Botol Plastik PET',
    bin: 'anorganik-lunak',
    massGrams: 25,
    craftIdea: 'Organizer Meja PET',
    lessonTip: 'Botol PET lentur dan tipis sehingga masuk Limbah Anorganik Lunak.',
    visualKind: 'bottle',
  },
  {
    id: 'g-sachet',
    name: 'Bungkus Sachet',
    bin: 'anorganik-lunak',
    massGrams: 12,
    craftIdea: 'Dompet Anyam Sachet',
    lessonTip: 'Kemasan sachet terbuat dari lapisan plastik lentur (Anorganik Lunak).',
    visualKind: 'sachet',
  },
  {
    id: 'g-straw',
    name: 'Sedotan Plastik PP',
    bin: 'anorganik-lunak',
    massGrams: 8,
    craftIdea: 'Bunga Hias Sedotan',
    lessonTip: 'Sedotan plastik mudah digunting dan dibentuk (Anorganik Lunak).',
    visualKind: 'straw',
  },
  {
    id: 'g-can',
    name: 'Kaleng Minuman',
    bin: 'anorganik-keras',
    massGrams: 16,
    craftIdea: 'Pot Sukulen Kaleng',
    lessonTip: 'Kaleng logam bersifat kaku dan pejal sehingga masuk Limbah Anorganik Keras.',
    visualKind: 'can',
  },
  {
    id: 'g-glass',
    name: 'Toples Kaca Bekas',
    bin: 'anorganik-keras',
    massGrams: 220,
    craftIdea: 'Lampu Mozaik Kaca',
    lessonTip: 'Kaca berbahan silika kaku dan keras (Limbah Anorganik Keras).',
    visualKind: 'glass',
  },
  {
    id: 'g-ceramic',
    name: 'Keping CD & Keramik',
    bin: 'anorganik-keras',
    massGrams: 35,
    craftIdea: 'Mozaik Bingkai Cermin',
    lessonTip: 'Pecahan keramik dan keping CD bersifat kaku (Limbah Anorganik Keras).',
    visualKind: 'ceramic',
  },
  {
    id: 'g-banana',
    name: 'Kulit Pisang Kantin',
    bin: 'organik',
    massGrams: 40,
    craftIdea: 'Pupuk Kompos Taman',
    lessonTip: 'Kulit pisang berasal dari tumbuhan dan cepat membusuk (Limbah Organik).',
    visualKind: 'banana',
  },
  {
    id: 'g-leaf',
    name: 'Daun Kering Halaman',
    bin: 'organik',
    massGrams: 30,
    craftIdea: 'Pupuk Kompos Sekolah',
    lessonTip: 'Daun kering terurai alami menjadi kompos dalam hitungan minggu (Organik).',
    visualKind: 'leaf',
  },
];

