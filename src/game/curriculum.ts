import type { LearningTopic, MissionDefinition, MissionId } from './types';

export const LEARNING_TOPICS: LearningTopic[] = [
  {
    id: 1,
    title: 'Pengertian Phishing',
    summary:
      'Phishing adalah usaha penipuan digital di mana pelaku menyamar menjadi pihak tepercaya (seperti sekolah, bank, aplikasi game, atau teman) untuk mencuri data penting kita.',
    keyPoints: [
      'Kata phishing berasal dari "fishing" (memancing) korban dengan umpan pesan menarik atau menakutkan.',
      'Pelaku bisa mengirim umpan lewat chat, SMS, email, media sosial, atau situs palsu.',
      'Tujuannya adalah mencuri kata sandi, kode OTP, nomor rekening, atau mengambil alih akun.',
    ],
    exampleGood: 'Pengumuman resmi hanya diakses lewat portal sekolah atau aplikasi terpercaya.',
    exampleBad: 'Pesan mendadak yang mengaku panitia lomba dan meminta login lewat tautan asing.',
  },
  {
    id: 2,
    title: 'Ciri-Ciri Pesan Phishing',
    summary:
      'Pesan phishing selalu mencoba membuat kita panik atau terlalu gembira agar kita bertindak terburu-buru tanpa memeriksa kebenarannya.',
    keyPoints: [
      'Mendesak dengan batas waktu singkat, misalnya "Akun diblokir dalam 5 menit!".',
      'Menawarkan hadiah besar atau diamond gratis padahal kita tidak pernah ikut undian.',
      'Pengirim menggunakan nomor atau alamat akun yang tidak resmi dan gaya bahasa janggal.',
    ],
    exampleGood: 'Halo siswa kelas VIII, jadwal piket semester ini tersedia di papan pengumuman resmi sekolah.',
    exampleBad: 'SELAMAT! Kamu menang HP baru! Klik link ini dalam 10 menit sebelum hangus!',
  },
  {
    id: 3,
    title: 'Mengenali Tautan & Situs Mencurigakan',
    summary:
      'Tautan palsu sering meniru nama situs terkenal dengan mengubah satu huruf atau memakai akhiran domain aneh.',
    keyPoints: [
      'Periksa ejaan alamat situs (domain) dengan teliti, contoh: `g00gle.com` atau `sch-hadiah.xyz`.',
      'Waspadai tautan pendek yang menyembunyikan tujuan asli jika pengirim tidak jelas.',
      'Domain resmi sekolah Indonesia biasanya berakhiran `.sch.id` dan instansi pemerintah `.go.id`.',
    ],
    exampleGood: 'https://portal.smpn1-nusantara.sch.id/pengumuman',
    exampleBad: 'http://smpn1-nusantara-hadiah.xyz/klaim-sekarang',
  },
  {
    id: 4,
    title: 'Risiko Membagikan Kata Sandi, OTP & Data Pribadi',
    summary:
      'Kata sandi dan kode OTP (One-Time Password) adalah kunci rahasia akunmu. Tidak ada pihak resmi yang boleh memintanya.',
    keyPoints: [
      'Kode OTP hanya berlaku sekali dan bersifat rahasia; siapa pun yang memilikinya bisa masuk ke akunmu.',
      'Membagikan data pribadi (NIK, tanggal lahir, alamat rumah, foto kartu pelajar) berisiko penyalahgunaan identitas.',
      'Jangan gunakan kata sandi yang sama untuk semua akun.',
    ],
    exampleGood: 'Menolak tegas siapa pun yang meminta kode OTP lewat chat atau telepon.',
    exampleBad: 'Mengirimkan screenshot SMS OTP kepada orang yang mengaku admin aplikasi.',
  },
  {
    id: 5,
    title: 'Tindakan Tepat Saat Menerima Pesan Mencurigakan',
    summary:
      'Jika melihat pesan aneh atau terlalu menggiurkan, berhenti sejenak dan ikuti prinsip: Cek, Jangan Klik, Laporkan.',
    keyPoints: [
      'Jangan mengeklik tautan atau mengunduh file lampiran dari pengirim mencurigakan.',
      'Tutup pesan dan laporkan atau blokir akun pengirim di platform tersebut.',
      'Tanyakan kepada guru, orang tua, atau pihak berwenang jika merasa ragu.',
    ],
    exampleGood: 'Mengabaikan pesan undian mencurigakan lalu melaporkannya sebagai spam.',
    exampleBad: 'Mengeklik tautan sekadar ingin melihat tampilannya karena penasaran.',
  },
  {
    id: 6,
    title: 'Pentingnya Verifikasi Identitas Pengirim',
    summary:
      'Sebelum mempercayai permintaan apa pun—bahkan jika memakai foto profil teman atau guru—selalu pastikan lewat jalur komunikasi resmi lainnya.',
    keyPoints: [
      'Penipu bisa membajak akun teman atau memakai foto profil orang lain untuk meminjam uang/OTP.',
      'Hubungi teman atau guru melalui panggilan telepon langsung atau tatap muka untuk memastikan.',
      'Periksa alamat email lengkap atau domain pengirim, bukan hanya nama tampilannya.',
    ],
    exampleGood: 'Menghubungi wali kelas langsung di sekolah sebelum mengisi formulir online.',
    exampleBad: 'Langsung mengirim pulsa karena foto profil WhatsApp pengirim mirip teman sekelas.',
  },
  {
    id: 7,
    title: 'Langkah Jika Terlanjur Mengeklik atau Membocorkan Data',
    summary:
      'Jika pernah salah langkah mengeklik tautan phishing atau memasukkan kata sandi, jangan panik—segera lakukan pemulihan cepat.',
    keyPoints: [
      'Segera ganti kata sandi akun yang terdampak dengan kata sandi baru yang kuat dan unik.',
      'Aktifkan autentikasi dua faktor (2FA) dan keluarkan semua sesi perangkat asing (Log Out All Devices).',
      'Beri tahu orang tua, guru Informatika, atau admin layanan terkait agar akun segera diamankan.',
    ],
    exampleGood: 'Langsung mengganti kata sandi dari aplikasi resmi dan mengaktifkan verifikasi dua langkah.',
    exampleBad: 'Diam saja karena takut dimarahi hingga akun diambil alih sepenuhnya.',
  },
];

export const MISSIONS: Record<MissionId, MissionDefinition> = {
  1: {
    id: 1,
    codeName: 'Misi 1',
    title: 'Gerbang Pesan Misterius',
    environmentName: 'Gua Kristal Digital',
    learningFocus: 'Pengertian dan ciri-ciri pesan phishing',
    briefing:
      'Di depan Gerbang Gua Phishing melayang tiga pesan digital. Periksa setiap tablet pesan dengan berjalan mendekat lalu tekan E atau tombol Periksa. Kumpulkan 3 kristal dari jawaban yang tepat untuk membuka gerbang menuju lorong berikutnya!',
    accentColor: '#38bdf8',
    fogColor: '#0e1733',
    spawnPosition: { x: 0, z: 12 },
    portalPosition: { x: 0, z: -15 },
    walkableZones: [
      { minX: -11, maxX: 11, minZ: -17, maxZ: 15 },
    ],
    challenges: [
      {
        id: 'm1-msg-1',
        missionId: 1,
        title: 'Tablet Pesan #1 — Undian Mendadak',
        category: 'message',
        sender: 'Nomor Tidak Dikenal (+62 819-XXXX-901)',
        previewText: '"Selamat! Kamu memenangkan hadiah smartphone terbaru & 10.000 diamond. Klaim sekarang juga sebelum hangus!"',
        question: 'Apakah pesan ini termasuk phishing, dan apa ciri utamanya?',
        position: { x: -6.5, z: 4 },
        crystalReward: 1,
        hint: 'Perhatikan janji hadiah besar tanpa pernah ikut lomba serta desakan klaim sekarang.',
        options: [
          {
            id: 'a',
            label: 'Phishing — Menawarkan hadiah mendadak dan mendesak korban terburu-buru',
            isCorrect: true,
            feedback:
              'Tepat sekali! Janji hadiah besar tanpa pernah mengikuti undian adalah umpan klasik phishing untuk memancing korban mengeklik tautan palsu.',
          },
          {
            id: 'b',
            label: 'Aman — Bisa langsung diklaim asal tidak memberi tahu teman',
            isCorrect: false,
            feedback:
              'Hati-hati! Phishing justru memanfaatkan rasa senang agar kita langsung mengklik dan menyerahkan data pribadi di situs palsu.',
          },
          {
            id: 'c',
            label: 'Aman — Semua pesan ucapan selamat pasti berasal dari panitia resmi',
            isCorrect: false,
            feedback:
              'Belum tentu aman. Penipu sangat mudah menyamar sebagai panitia menggunakan nomor acak.',
          },
        ],
      },
      {
        id: 'm1-msg-2',
        missionId: 1,
        title: 'Tablet Pesan #2 — Ancaman Blokir Akun',
        category: 'message',
        sender: 'CS-Keamanan-Akun99',
        previewText: '"PERINGATAN! Akun kamu akan diblokir permanen dalam 5 menit. Klik tautan ini untuk konfirmasi sekarang!"',
        question: 'Mengapa pesan ini sangat mencurigakan sebagai upaya phishing?',
        position: { x: 6.5, z: -1 },
        crystalReward: 1,
        hint: 'Amati bagaimana pengirim menciptakan rasa takut dan batas waktu 5 menit.',
        options: [
          {
            id: 'a',
            label: 'Bukan phishing karena memakai kata PERINGATAN dengan huruf kapital',
            isCorrect: false,
            feedback:
              'Huruf kapital dan tanda seru sering dipakai pelaku phishing untuk memicu kepanikan.',
          },
          {
            id: 'b',
            label: 'Phishing — Memakai ancaman & batas waktu singkat agar korban panik lalu mengeklik tautan',
            isCorrect: true,
            feedback:
              'Benar! Layanan resmi tidak akan memblokir akun hanya dalam hitungan 5 menit lewat tautan pesan acak.',
          },
          {
            id: 'c',
            label: 'Aman — Sebaiknya segera klik supaya akun tidak terhapus',
            isCorrect: false,
            feedback:
              'Jangan panik! Mengeklik tautan dari pesan ancaman justru membuka jalan bagi pencuri akun.',
          },
        ],
      },
      {
        id: 'm1-msg-3',
        missionId: 1,
        title: 'Tablet Pesan #3 — Info Kegiatan Sekolah',
        category: 'message',
        sender: 'Wali Kelas VIII-B (Grup Resmi Sekolah)',
        previewText: '"Halo anak-anak, berikut informasi kegiatan kerja bakti sekolah besok pagi. Silakan cek detail jadwal melalui aplikasi resmi sekolah."',
        question: 'Bagaimana penilaianmu terhadap pesan ketiga ini?',
        position: { x: -2, z: -8 },
        crystalReward: 1,
        hint: 'Apakah pesan ini meminta data sensitif, memberi tautan asing, atau mengarahkan ke aplikasi resmi?',
        options: [
          {
            id: 'a',
            label: 'Phishing karena menyebut kegiatan besok pagi',
            isCorrect: false,
            feedback:
              'Pesan ini wajar karena tidak ada tautan mencurigakan, tidak meminta kata sandi/OTP, dan mengarahkan ke aplikasi resmi sekolah.',
          },
          {
            id: 'b',
            label: 'Pesan wajar/aman — Tidak meminta data rahasia, tidak mendesak klik tautan asing, dan mengarah ke aplikasi resmi',
            isCorrect: true,
            feedback:
              'Hebat! Kamu bisa membedakan pesan informasi resmi yang sehat dengan pesan phishing yang memancing kepanikan atau keserakahan.',
          },
          {
            id: 'c',
            label: 'Berbahaya karena berasal dari aplikasi sekolah',
            isCorrect: false,
            feedback:
              'Mengakses informasi lewat aplikasi resmi sekolah justru langkah yang aman dibandingkan mengeklik tautan acak di chat.',
          },
        ],
      },
    ],
    bonusCrystals: [
      { id: 'm1-bc-1', position: { x: 0, z: 5 } },
      { id: 'm1-bc-2', position: { x: 7, z: 8 } },
    ],
    traps: [
      {
        id: 'm1-trap-1',
        position: { x: 1.5, z: -3.5 },
        radius: 1.5,
        label: 'Jebakan Umpan Hadiah',
      },
    ],
  },

  2: {
    id: 2,
    codeName: 'Misi 2',
    title: 'Lorong Tautan Palsu',
    environmentName: 'Lorong Batu Simbol Keamanan',
    learningFocus: 'Mengenali tautan dan situs web mencurigakan',
    briefing:
      'Kamu memasuki Lorong Tautan Palsu. Di lorong ini terdapat 3 Terminal Tautan dan perangkap korup yang bergerak. Periksa setiap alamat situs (URL) di terminal dan hindari jebakan oranye untuk menyalakan portal!',
    accentColor: '#22d3ee',
    fogColor: '#111636',
    spawnPosition: { x: 0, z: 16 },
    portalPosition: { x: 0, z: -18 },
    walkableZones: [
      { minX: -7.5, maxX: 7.5, minZ: -20, maxZ: 18 },
    ],
    challenges: [
      {
        id: 'm2-link-1',
        missionId: 2,
        title: 'Terminal URL #1 — Portal Belajar Sekolah',
        category: 'link',
        sender: 'Halaman Login Nilai Rapor',
        previewText: 'Bandingkan dua tautan:\n[1] https://portal.smpn2-merdeka.sch.id/nilai\n[2] http://smpn2-merdeka-gratis.xyz/login',
        question: 'Tautan manakah yang merupakan situs palsu / phishing?',
        position: { x: -4.2, z: 8 },
        crystalReward: 1,
        hint: 'Situs sekolah resmi Indonesia selalu menggunakan domain .sch.id dan protokol aman https.',
        options: [
          {
            id: 'a',
            label: 'Tautan [2] palsu — Memakai akhiran .xyz, tambahan kata aneh, dan tanpa HTTPS',
            isCorrect: true,
            feedback:
              'Benar! Domain tiruan sering menambahkan kata tambahan dan memakai ekstensi murah seperti .xyz serta tanpa enkripsi HTTPS.',
          },
          {
            id: 'b',
            label: 'Tautan [1] palsu karena terlalu panjang',
            isCorrect: false,
            feedback:
              'Tautan [1] justru memakai domain resmi sekolah `.sch.id` dan koneksi terenkripsi `https://`.',
          },
          {
            id: 'c',
            label: 'Keduanya aman untuk memasukkan NISN dan kata sandi',
            isCorrect: false,
            feedback:
              'Jangan pernah memasukkan data login pada situs HTTP atau domain yang bukan milik resmi sekolah.',
          },
        ],
      },
      {
        id: 'm2-link-2',
        missionId: 2,
        title: 'Terminal URL #2 — Tipuan Huruf Mirip',
        category: 'link',
        sender: 'Halaman Reset Akun Belajar',
        previewText: 'Tautan diterima:\nhttps://akun-be1ajar-kemdikbud.com/reset-sandi',
        question: 'Perhatikan ejaan tautan di atas! Mengapa tautan itu berbahaya?',
        position: { x: 4.2, z: -1 },
        crystalReward: 1,
        hint: 'Lihat huruf "l" pada kata belajar dan akhiran domainnya (.com vs .go.id).',
        options: [
          {
            id: 'a',
            label: 'Aman karena memakai gembok HTTPS',
            isCorrect: false,
            feedback:
              'Waspada! Situs phishing modern juga bisa memasang HTTPS. Tetap periksa nama domainnya dengan teliti.',
          },
          {
            id: 'b',
            label: 'Phishing (Typosquatting) — Mengganti huruf "l" dengan angka "1" dan memakai domain .com bukan .go.id',
            isCorrect: true,
            feedback:
              'Cerdas! Teknik mengganti huruf mirip seperti `l` menjadi `1` (be1ajar) disebut typosquatting untuk mengelabui mata.',
          },
          {
            id: 'c',
            label: 'Aman selama dibuka lewat browser ponsel',
            isCorrect: false,
            feedback:
              'Situs palsu tetap berbahaya baik dibuka dari ponsel maupun laptop.',
          },
        ],
      },
      {
        id: 'm2-link-3',
        missionId: 2,
        title: 'Terminal URL #3 — Tautan Pendek Misterius',
        category: 'link',
        sender: 'Akun Promo Game Tidak Resmi',
        previewText: '"Buruan klaim skin gratis di sini: bit.ly/3xFakeSkin99 (hanya untuk 10 orang tercepat!)"',
        question: 'Apa risiko mengeklik tautan pendek (shortlink) dari pengirim yang tidak dikenal?',
        position: { x: -3.8, z: -10 },
        crystalReward: 1,
        hint: 'Shortlink menyembunyikan alamat situs tujuan yang sebenarnya.',
        options: [
          {
            id: 'a',
            label: 'Tautan pendek selalu aman karena lebih singkat diketik',
            isCorrect: false,
            feedback:
              'Justru karena singkat, alamat asli di baliknya disembunyikan dari pembaca.',
          },
          {
            id: 'b',
            label: 'Bisa mengarahkan ke halaman login palsu atau file berbahaya karena alamat aslinya tersembunyi',
            isCorrect: true,
            feedback:
              'Tepat! Selalu curigai tautan pendek dari orang asing yang menjanjikan hadiah game secara terburu-buru.',
          },
          {
            id: 'c',
            label: 'Tidak berisiko selama tidak mengunduh gambar',
            isCorrect: false,
            feedback:
              'Halaman web tujuan bisa langsung meniru tampilan login game untuk mencuri akunmu.',
          },
        ],
      },
    ],
    bonusCrystals: [
      { id: 'm2-bc-1', position: { x: 0, z: 3 } },
      { id: 'm2-bc-2', position: { x: 0, z: -13 } },
    ],
    traps: [
      {
        id: 'm2-trap-1',
        position: { x: 0, z: 4 },
        radius: 1.35,
        patrolAxis: 'x',
        patrolRange: 4.5,
        speed: 1.8,
        label: 'Gelombang Tautan Korup',
      },
      {
        id: 'm2-trap-2',
        position: { x: 0, z: -5.5 },
        radius: 1.35,
        patrolAxis: 'x',
        patrolRange: 4.5,
        speed: 2.2,
        label: 'Pemindai URL Palsu',
      },
    ],
  },

  3: {
    id: 3,
    codeName: 'Misi 3',
    title: 'Jembatan Informasi Rahasia',
    environmentName: 'Jembatan di Atas Jurang Digital',
    learningFocus: 'Risiko membagikan kata sandi, OTP, dan informasi pribadi',
    briefing:
      'Di hadapanmu terbentang Jembatan Kristal di atas Jurang Digital! Hati-hati agar tidak jatuh ke tepi jurang dan hindari pulsa jebakan. Selesaikan 3 penjaga segel data untuk membuktikan pemahamanmu tentang kerahasiaan kata sandi dan OTP.',
    accentColor: '#a855f7',
    fogColor: '#13112e',
    spawnPosition: { x: 0, z: 18 },
    portalPosition: { x: 0, z: -19 },
    walkableZones: [
      { minX: -6, maxX: 6, minZ: 10, maxZ: 20 },
      { minX: -3.2, maxX: 3.2, minZ: -12, maxZ: 11 },
      { minX: -6.5, maxX: 6.5, minZ: -21, maxZ: -11 },
    ],
    challenges: [
      {
        id: 'm3-sec-1',
        missionId: 3,
        title: 'Segel Data #1 — Permintaan Kode OTP',
        category: 'secret',
        sender: 'Seseorang mengaku Admin Dompet Digital',
        previewText: '"Kak, kami sedang memperbarui sistem. Tolong sebutkan 6 digit kode OTP yang baru masuk ke SMS kakak ya agar saldo tidak hangus."',
        question: 'Apa yang terjadi jika kamu memberikan kode OTP tersebut?',
        position: { x: 0, z: 6 },
        crystalReward: 1,
        hint: 'OTP adalah kode kunci sekali pakai untuk masuk ke akun.',
        options: [
          {
            id: 'a',
            label: 'Penipu dapat langsung masuk dan mengambil alih akun serta isi saldo kita',
            isCorrect: true,
            feedback:
              'Benar sekali! Kode OTP bersifat sangat rahasia. Petugas resmi mana pun tidak pernah meminta kode OTP pelanggan.',
          },
          {
            id: 'b',
            label: 'Akun menjadi lebih aman karena dibantu admin',
            isCorrect: false,
            feedback:
              'Salah! Tidak ada pembaruan sistem yang membutuhkan kamu menyebutkan OTP kepada orang lain.',
          },
          {
            id: 'c',
            label: 'Tidak apa-apa karena OTP hanya angka acak',
            isCorrect: false,
            feedback:
              'Angka OTP justru berfungsi sebagai kunci masuk langsung ke akunmu!',
          },
        ],
      },
      {
        id: 'm3-sec-2',
        missionId: 3,
        title: 'Segel Data #2 — Kebiasaan Kata Sandi',
        category: 'secret',
        sender: 'Catatan Keamanan Pribadi',
        previewText: 'Raka memakai kata sandi "raka1234" untuk akun belajar, media sosial, game, dan email sekaligus, lalu menuliskannya di bio akun.',
        question: 'Apa bahaya terbesar dari kebiasaan Raka tersebut?',
        position: { x: 0, z: -2 },
        crystalReward: 1,
        hint: 'Bayangkan jika satu akun saja bocor akibat phishing.',
        options: [
          {
            id: 'a',
            label: 'Tidak berbahaya karena mudah diingat',
            isCorrect: false,
            feedback:
              'Sandi yang lemah dan sama di semua tempat sangat mudah ditebak maupun dibobol.',
          },
          {
            id: 'b',
            label: 'Jika satu akun terkena phishing, semua akun lain ikut terbobol karena kata sandinya sama dan lemah',
            isCorrect: true,
            feedback:
              'Tepat! Gunakan kata sandi yang unik, kuat (kombinasi huruf besar, kecil, angka, simbol), dan jangan pernah membagikannya.',
          },
          {
            id: 'c',
            label: 'Hanya akun game yang berisiko, email tetap aman',
            isCorrect: false,
            feedback:
              'Penyerang selalu mencoba kata sandi yang sama di email dan aplikasi lain (credential stuffing).',
          },
        ],
      },
      {
        id: 'm3-sec-3',
        missionId: 3,
        title: 'Segel Data #3 — Formulir Data Pribadi',
        category: 'secret',
        sender: 'Kuis Viral Media Sosial',
        previewText: '"Isi formulir ini untuk cek karakter animemu: Nama Lengkap, Tanggal Lahir, Nama Ibu Kandung, Nomor HP, dan Foto Kartu Pelajar!"',
        question: 'Mengapa kita tidak boleh sembarangan mengisi data pribadi seperti itu?',
        position: { x: 0, z: -13 },
        crystalReward: 1,
        hint: 'Data tanggal lahir dan nama ibu kandung sering dipakai untuk verifikasi reset akun.',
        options: [
          {
            id: 'a',
            label: 'Aman karena hanya untuk hiburan kuis online',
            isCorrect: false,
            feedback:
              'Banyak kuis palsu dibuat khusus untuk memanen data pribadi (data harvesting).',
          },
          {
            id: 'b',
            label: 'Data pribadi dapat disalahgunakan untuk meretas pertanyaan keamanan akun dan penipuan identitas',
            isCorrect: true,
            feedback:
              'Hebat! Informasi pribadi seperti tanggal lahir, foto kartu pelajar, dan nama orang tua harus dijaga ketat.',
          },
          {
            id: 'c',
            label: 'Foto kartu pelajar tidak masalah disebar ke publik',
            isCorrect: false,
            feedback:
              'Foto kartu identitas bisa dimanfaatkan penipu untuk menyamar sebagai dirimu!',
          },
        ],
      },
    ],
    bonusCrystals: [
      { id: 'm3-bc-1', position: { x: -3.5, z: 14 } },
      { id: 'm3-bc-2', position: { x: 3.5, z: -15 } },
    ],
    traps: [
      {
        id: 'm3-trap-1',
        position: { x: 0, z: 2 },
        radius: 1.15,
        patrolAxis: 'x',
        patrolRange: 2.1,
        speed: 1.9,
        label: 'Pulsa Pencuri OTP',
      },
      {
        id: 'm3-trap-2',
        position: { x: 0, z: -6.5 },
        radius: 1.15,
        patrolAxis: 'x',
        patrolRange: 2.1,
        speed: 2.1,
        label: 'Badai Kebocoran Data',
      },
    ],
  },

  4: {
    id: 4,
    codeName: 'Misi 4',
    title: 'Ruang Verifikasi Digital',
    environmentName: 'Ruang Teka-Teki & Gerbang Keamanan',
    learningFocus: 'Verifikasi identitas, tindakan tepat, dan pemulihan jika terlanjur klik',
    briefing:
      'Selamat datang di Ruang Verifikasi Digital! Sebelum gerbang menuju Sarang Raja Phishing terbuka, selesaikan 3 kasus di ruang teka-teki ini tentang cara memverifikasi pengirim dan menyelamatkan akun bila terlanjur mengeklik phishing.',
    accentColor: '#10b981',
    fogColor: '#0b1c2c',
    spawnPosition: { x: 0, z: 15 },
    portalPosition: { x: 0, z: -17 },
    walkableZones: [
      { minX: -12, maxX: 12, minZ: -19, maxZ: 17 },
    ],
    challenges: [
      {
        id: 'm4-ver-1',
        missionId: 4,
        title: 'Kasus #1 — Akun Teman Meminjam Uang',
        category: 'verify',
        sender: 'Chat dengan Foto Profil "Bima (Ketua Kelas)"',
        previewText: '"Eh, HP-ku lagi error nih, tolong transfer pulsa 50 ribu dulu ke nomor baru ini ya. Nanti di sekolah kuganti!"',
        question: 'Apa tindakan verifikasi paling tepat sebelum kamu percaya?',
        position: { x: -7, z: 5 },
        crystalReward: 1,
        hint: 'Pastikan langsung identitas pengirim lewat jalur komunikasi lain yang terpercaya.',
        options: [
          {
            id: 'a',
            label: 'Langsung kirim karena foto profilnya sama persis dengan Bima',
            isCorrect: false,
            feedback:
              'Foto profil sangat mudah dicuri atau akun Bima mungkin sedang dibajak!',
          },
          {
            id: 'b',
            label: 'Hubungi Bima langsung lewat telepon suara/tatap muka atau konfirmasi ke nomor lama sebelum mengirim apa pun',
            isCorrect: true,
            feedback:
              'Tepat sekali! Verifikasi melalui saluran kedua (telepon langsung atau bertemu) adalah cara ampuh menggagalkan penyamaran akun.',
          },
          {
            id: 'c',
            label: 'Minta dia mengirim kata sandinya sebagai bukti',
            isCorrect: false,
            feedback:
              'Meminta kata sandi orang lain bukan cara verifikasi yang benar dan melanggar privasi.',
          },
        ],
      },
      {
        id: 'm4-ver-2',
        missionId: 4,
        title: 'Kasus #2 — Terlanjur Mengeklik & Memasukkan Sandi',
        category: 'verify',
        sender: 'Situasi Darurat Keamanan',
        previewText: 'Dina baru sadar halaman login yang barusan diisinya ternyata situs palsu mirip portal sekolah. Ia sudah terlanjur menekan "Login".',
        question: 'Langkah pertama apa yang HARUS segera dilakukan Dina?',
        position: { x: 7, z: 2 },
        crystalReward: 1,
        hint: 'Tutup akses penipu dengan mengganti kunci akun secepat mungkin melalui situs resmi.',
        options: [
          {
            id: 'a',
            label: 'Diam saja dan menghapus riwayat browser agar tidak ketahuan',
            isCorrect: false,
            feedback:
              'Menghapus riwayat browser tidak menghapus data kata sandi yang sudah terlanjur terkirim ke server penipu!',
          },
          {
            id: 'b',
            label: 'Segera ganti kata sandi lewat situs resmi, aktifkan 2FA, keluarkan sesi perangkat lain, dan lapor ke guru/orang tua',
            isCorrect: true,
            feedback:
              'Brilian! Mengganti sandi dari jalur resmi, mengaktifkan verifikasi dua langkah (2FA), dan melapor akan menghentikan pengambilalihan akun.',
          },
          {
            id: 'c',
            label: 'Kembali ke tautan palsu itu untuk memasukkan sandi yang salah',
            isCorrect: false,
            feedback:
              'Jangan pernah mengunjungi ulang situs phishing tersebut; langsung amankan akun melalui aplikasi atau situs resmi.',
          },
        ],
      },
      {
        id: 'm4-ver-3',
        missionId: 4,
        title: 'Kasus #3 — Lampiran File Mencurigakan',
        category: 'verify',
        sender: 'Email "Kurir Paket Express"',
        previewText: '"Paket Anda tertahan! Unduh dan buka file Resi_Paket.apk untuk melihat lokasi kurir."',
        question: 'Tindakan paling aman menghadapi pesan dengan file `.apk` asing ini adalah...',
        position: { x: 0, z: -7 },
        crystalReward: 1,
        hint: 'File `.apk` adalah pemasang aplikasi Android yang bisa berisi malware pencuri OTP.',
        options: [
          {
            id: 'a',
            label: 'Jangan unduh atau buka file tersebut, blokir pengirim, dan laporkan sebagai penipuan',
            isCorrect: true,
            feedback:
              'Tepat! File `.apk` palsu sering digunakan untuk menyadap SMS berisi kode OTP di ponsel. Jangan pernah menginstal aplikasi dari chat mencurigakan.',
          },
          {
            id: 'b',
            label: 'Instal sebentar hanya untuk mengecek nomor resi lalu hapus lagi',
            isCorrect: false,
            feedback:
              'Begitu terpasang, aplikasi jahat bisa langsung mencuri data dan SMS OTP dalam hitungan detik!',
          },
          {
            id: 'c',
            label: 'Teruskan file tersebut ke grup kelas untuk menanyakan isinya',
            isCorrect: false,
            feedback:
              'Meneruskan file berbahaya ke teman justru berisiko membuat teman ikut menjadi korban.',
          },
        ],
      },
    ],
    bonusCrystals: [
      { id: 'm4-bc-1', position: { x: -6, z: -10 } },
      { id: 'm4-bc-2', position: { x: 6, z: -10 } },
    ],
    traps: [
      {
        id: 'm4-trap-1',
        position: { x: 0, z: 3 },
        radius: 1.5,
        patrolAxis: 'x',
        patrolRange: 5,
        speed: 2.0,
        label: 'Perangkap File .APK Palsu',
      },
      {
        id: 'm4-trap-2',
        position: { x: 0, z: -12 },
        radius: 1.4,
        patrolAxis: 'x',
        patrolRange: 4.5,
        speed: 2.3,
        label: 'Sinyal Penyamar Identitas',
      },
    ],
  },

  5: {
    id: 5,
    codeName: 'Misi 5',
    title: 'Sarang Raja Phishing',
    environmentName: 'Ruang Takhta Raja Phishing',
    learningFocus: 'Ujian akhir: mengalahkan Raja Phishing dengan seluruh pengetahuan keamanan digital',
    briefing:
      'Inilah ruang terakhir! Raja Phishing bersembunyi di balik 3 topeng penyamaran. Hindari gelombang serangannya, dekati 3 Altar Penyingkap Topeng di sekitar arena, dan hancurkan seluruh perisai tipuan Raja Phishing untuk menyelamatkan Dunia Digital!',
    accentColor: '#f97316',
    fogColor: '#1a0f26',
    spawnPosition: { x: 0, z: 16 },
    portalPosition: { x: 0, z: -18 },
    walkableZones: [
      { minX: -13, maxX: 13, minZ: -20, maxZ: 18 },
    ],
    hasBoss: true,
    bossPosition: { x: 0, z: -7 },
    challenges: [
      {
        id: 'm5-boss-1',
        missionId: 5,
        title: 'Serangan Fase 1 — Topeng Hadiah & Kepanikan',
        category: 'boss',
        sender: 'Raja Phishing (Menyamar sebagai Admin Resmi)',
        previewText: '"Haha! Aku menyebar pesan: \'Akun siswa diblokir dalam 3 menit! Klik bit.ly/bebas-blokir atau kehilangan nilai rapormu!\' Pasti semua panik!"',
        question: 'Bagaimana kamu mematahkan sihir penyamaran pertama Raja Phishing?',
        position: { x: -8, z: 3 },
        crystalReward: 1,
        hint: 'Gabungkan pengetahuan tentang rasa panik + tautan pendek mencurigakan.',
        options: [
          {
            id: 'a',
            label: 'Kenali ciri ancaman mendesak & shortlink palsu, lalu abaikan tautan dan cek info di portal resmi sekolah',
            isCorrect: true,
            feedback:
              'Perisai Pertama Raja Phishing retak! Kepanikan dan tautan pendek tidak mempan bagi penjelajah yang selalu memeriksa sumber resmi.',
          },
          {
            id: 'b',
            label: 'Segera klik tautannya untuk memeriksa apakah benar nilai rapor hilang',
            isCorrect: false,
            feedback:
              'Raja Phishing tertawa! Rasa panik membuatmu terjebak mengeklik tautan umpan miliknya.',
          },
          {
            id: 'c',
            label: 'Bagikan tautan itu ke teman agar mereka juga waspada dengan mengkliknya',
            isCorrect: false,
            feedback:
              'Jangan pernah menyebarkan tautan phishing; cukup beri peringatan tanpa meneruskan link berbahayanya.',
          },
        ],
      },
      {
        id: 'm5-boss-2',
        missionId: 5,
        title: 'Serangan Fase 2 — Topeng Domain Tiruan & Pencuri OTP',
        category: 'boss',
        sender: 'Raja Phishing (Menyamar sebagai Situs Login)',
        previewText: '"Lihat situs buatanku: https://portal-seko1ah-resmi.com — cukup minta mereka ketik password dan 6 digit OTP SMS!"',
        question: 'Senjata pengetahuan apa yang menghancurkan topeng kedua ini?',
        position: { x: 8, z: 3 },
        crystalReward: 1,
        hint: 'Perhatikan angka "1" pada seko1ah, domain .com, dan permintaan OTP.',
        options: [
          {
            id: 'a',
            label: 'Percaya karena ada HTTPS dan kata "resmi" pada namanya',
            isCorrect: false,
            feedback:
              'Kata "resmi" pada URL bisa ditulis siapa saja, dan huruf `l` diganti angka `1`!',
          },
          {
            id: 'b',
            label: 'Deteksi typosquatting (`seko1ah`, domain `.com` bukan `.sch.id`) serta tolak keras permintaan kode OTP rahasia',
            isCorrect: true,
            feedback:
              'Perisai Kedua hancur berkeping-keping! Kamu membongkar domain tiruan sekaligus menjaga kerahasiaan OTP!',
          },
          {
            id: 'c',
            label: 'Masukkan OTP tapi jangan masukkan kata sandi',
            isCorrect: false,
            feedback:
              'OTP tetap merupakan kunci masuk rahasia yang tidak boleh diberikan kepada situs palsu.',
          },
        ],
      },
      {
        id: 'm5-boss-3',
        missionId: 5,
        title: 'Serangan Terakhir — Jurus Pemulihan & Verifikasi',
        category: 'boss',
        sender: 'Raja Phishing (Bentuk Asli Terungkap!)',
        previewText: '"Mustahil! Bagaimana kalau salah satu temanmu sudah terlanjur mengeklik link palsuku dan mengisi kata sandinya?!"',
        question: 'Serangan pamungkas! Apa langkah penyelamatan lengkap untuk mengalahkan Raja Phishing selamanya?',
        position: { x: 0, z: -1 },
        crystalReward: 2,
        hint: 'Ingat langkah pemulihan cepat: ganti sandi di situs resmi, aktifkan 2FA, keluarkan sesi lain, dan lapor.',
        options: [
          {
            id: 'a',
            label: 'Pasrah membuat akun baru dan membiarkan akun lama dikuasai penipu',
            isCorrect: false,
            feedback:
              'Jangan menyerah! Akun masih bisa diselamatkan jika kita bertindak cepat.',
          },
          {
            id: 'b',
            label: 'Ganti kata sandi lewat situs/aplikasi resmi, aktifkan 2FA, logout semua sesi perangkat, dan laporkan ke guru/orang tua',
            isCorrect: true,
            feedback:
              'TEPAT SEKALI! Cahaya Kristal Keamanan menghancurkan Raja Phishing! Dunia Digital kini aman berkat ketelitian dan pengetahuanmu!',
          },
          {
            id: 'c',
            label: 'Balas chat penipu dan minta mereka menghapus data kita',
            isCorrect: false,
            feedback:
              'Penipu tidak akan jujur menghapus datamu. Pengamanan teknis langsung pada akun adalah kuncinya.',
          },
        ],
      },
    ],
    bonusCrystals: [
      { id: 'm5-bc-1', position: { x: -9, z: -8 } },
      { id: 'm5-bc-2', position: { x: 9, z: -8 } },
    ],
    traps: [
      {
        id: 'm5-trap-1',
        position: { x: 0, z: 6.5 },
        radius: 1.5,
        patrolAxis: 'x',
        patrolRange: 7.5,
        speed: 2.5,
        label: 'Gelombang Bayangan Phishing',
      },
      {
        id: 'm5-trap-2',
        position: { x: -4.5, z: -3.5 },
        radius: 1.35,
        patrolAxis: 'z',
        patrolRange: 4.5,
        speed: 2.2,
        label: 'Pusaran Tautan Palsu',
      },
      {
        id: 'm5-trap-3',
        position: { x: 4.5, z: -3.5 },
        radius: 1.35,
        patrolAxis: 'z',
        patrolRange: 4.5,
        speed: 2.2,
        label: 'Pusaran Pencuri Sandi',
      },
    ],
  },
};

export const MISSION_ORDER: MissionId[] = [1, 2, 3, 4, 5];
