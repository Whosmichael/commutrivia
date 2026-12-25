import type { Language, TripDifficulty } from "@/types/trivia";

export interface UiCopy {
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  topBar: {
    soundOn: string;
    soundMuted: string;
    themeDay: string;
    themeNight: string;
    langToggleLabel: string;
    offlinePill: string;
    profileAria: string;
    leaderboardAria: string;
  };
  profile: {
    badge: string;
    title: string;
    description: string;
    callsignLabel: string;
    rollNew: string;
    homeLineLabel: string;
    saveButton: string;
    savedToast: string;
    invalidNameToast: string;
  };
  stats: {
    passLabel: string;
    trips: string;
    accuracy: string;
    bestStreak: string;
    viewLeaderboard: string;
  };
  lobby: {
    selectLines: string;
    allLines: string;
    linesActiveSuffix: string;
    keepOneLineToast: string;
    tripLength: string;
    stops5: string;
    stops10: string;
    eta5: string;
    eta10: string;
    difficultyLabel: string;
    difficulties: Record<TripDifficulty, string>;
    startSolo: string;
    battleCta: string;
    battleBadge: string;
    mutedNotice: string;
  };
  battleLobby: {
    searchingTitle: string;
    searchingSubtitle: string;
    poolBadge: (stops: number) => string;
    foundOpponent: string;
    boardingBot: string;
    cancelSearch: string;
    botTransparencyNote: string;
  };
  battleRoom: {
    youTag: string;
    botBadge: string;
    thinking: string;
    lockedIn: string;
    waitingOpponent: string;
    opponentReconnecting: (sec: number) => string;
    opponentAbandoned: string;
    nextStopSync: string;
    reactionsLabel: string;
    victoryBanner: string;
    defeatBanner: string;
    tieBanner: string;
    victorySub: string;
    defeatSub: string;
    tieSub: string;
    sparklineTitle: string;
    rematchCta: string;
    rematchWaiting: string;
    rematchAccept: string;
    newOpponentCta: string;
    abandonedTag: string;
  };
  game: {
    stopProgress: (current: number, total: number) => string;
    scoreLabel: string;
    streakLabel: string;
    boardingRoute: string;
    difficultyBadge: {
      easy: string;
      medium: string;
      hard: string;
    };
    correctBanner: string;
    wrongBanner: string;
    timeoutBanner: string;
    stationNoteTitle: string;
    autoAdvance: string;
    nextStop: string;
    viewTicket: string;
    keyboardHint: string;
    exitToLobby: string;
    speedBonusLabel: string;
  };
  ticket: {
    headerBadge: string;
    title: string;
    routeCompleted: (stops: number) => string;
    totalScore: string;
    accuracy: string;
    avgSpeed: string;
    xpEarned: string;
    bestStreak: string;
    lineBreakdown: string;
    correctShort: string;
    playAgain: string;
    changeLines: string;
  };
  share: {
    buttonLabel: string;
    generatingLabel: string;
    downloadedToast: string;
    sharedToast: string;
    failedToast: string;
  };
  leaderboard: {
    badge: string;
    title: string;
    subtitle: string;
    tabAllTime: string;
    tabWeekly: string;
    colRider: string;
    colXp: string;
    colWeeklyPts: string;
    tripsShort: string;
    emptyState: string;
    offlineNote: string;
    yourStanding: string;
    unranked: string;
    editPass: string;
  };
}

export const UI_COPY: Record<Language, UiCopy> = {
  en: {
    tagline: "EXPRESS TRIVIA FOR YOUR RIDE",
    heroTitle: "Board a quick trivia sprint.",
    heroSubtitle:
      "Pick your transit lines, ride 5 or 10 stops, and beat the 12-second station clock—no sign-up needed.",
    topBar: {
      soundOn: "Sound On",
      soundMuted: "Muted",
      themeDay: "Daylight mode",
      themeNight: "Night commute mode",
      langToggleLabel: "Switch language",
      offlinePill: "Offline Mode",
      profileAria: "Edit commuter profile",
      leaderboardAria: "Open commuter leaderboard",
    },
    profile: {
      badge: "GUEST COMMUTER PASS",
      title: "Commuter Callsign",
      description:
        "Your anonymous rider tag syncs your XP and best streak without requiring an account.",
      callsignLabel: "Display Name (2–24 chars)",
      rollNew: "Roll",
      homeLineLabel: "Home Transit Line",
      saveButton: "Save Pass",
      savedToast: "Commuter pass updated.",
      invalidNameToast: "Callsign must be between 2 and 24 characters.",
    },
    stats: {
      passLabel: "COMMUTER PASS • LOCAL STATS",
      trips: "Trips",
      accuracy: "Accuracy",
      bestStreak: "Best Streak",
      viewLeaderboard: "Rankings",
    },
    lobby: {
      selectLines: "Transit Lines",
      allLines: "All Lines",
      linesActiveSuffix: "active",
      keepOneLineToast: "Keep at least one transit line active.",
      tripLength: "Trip Length",
      stops5: "5 Stops",
      stops10: "10 Stops",
      eta5: "~1 min sprint",
      eta10: "~2 min ride",
      difficultyLabel: "Service Level",
      difficulties: {
        easy: "Easy",
        mixed: "Mixed",
        hard: "Hard",
      },
      startSolo: "Start Solo Sprint",
      battleCta: "Random 1v1 Battle",
      battleBadge: "LIVE",
      mutedNotice: "Audio is muted by default for quiet-car etiquette.",
    },
    battleLobby: {
      searchingTitle: "Searching next train...",
      searchingSubtitle:
        "Scanning live commuters on your stop pool. Auto-pairs with an Express BOT if the platform is quiet.",
      poolBadge: (stops) => `${stops}-Stop Random Pool`,
      foundOpponent: "Commuter paired! Boarding carriage...",
      boardingBot: "Platform quiet — boarding vs Express BOT...",
      cancelSearch: "Leave Platform",
      botTransparencyNote:
        "If no live commuter joins within 4.5s, you'll race a clearly badged BOT.",
    },
    battleRoom: {
      youTag: "YOU",
      botBadge: "BOT",
      thinking: "Thinking...",
      lockedIn: "Locked in",
      waitingOpponent: "Answer locked — waiting for opponent...",
      opponentReconnecting: (sec) =>
        `Opponent signal lost — ${sec}s grace window...`,
      opponentAbandoned:
        "Opponent left the train — finish your remaining stops!",
      nextStopSync: "Next stop in 2.0s...",
      reactionsLabel: "Quick Reaction",
      victoryBanner: "EXPRESS VICTORY",
      defeatBanner: "OUTPACED AT TERMINAL",
      tieBanner: "PHOTO FINISH — TIE",
      victorySub: "You pulled into the terminal ahead of your rival!",
      defeatSub: "Close sprint! Your rival edged ahead on the track.",
      tieSub: "Dead heat across the finish line!",
      sparklineTitle: "Cumulative Score Per Stop",
      rematchCta: "Rematch",
      rematchWaiting: "Rematch Sent...",
      rematchAccept: "Accept Rematch!",
      newOpponentCta: "New Opponent",
      abandonedTag: "LEFT",
    },
    game: {
      stopProgress: (current, total) => `Stop ${current} of ${total}`,
      scoreLabel: "Score",
      streakLabel: "Streak",
      boardingRoute: "Dispatching next train...",
      difficultyBadge: {
        easy: "Easy",
        medium: "Medium",
        hard: "Hard",
      },
      correctBanner: "On Track!",
      wrongBanner: "Wrong Platform",
      timeoutBanner: "Doors Closed — Time's Up",
      stationNoteTitle: "Station Note",
      autoAdvance: "Auto-advance (1.8s)",
      nextStop: "Next Stop",
      viewTicket: "View Trip Ticket",
      keyboardHint: "Shortcuts: 1–4 or A–D to answer • Enter for next stop",
      exitToLobby: "Exit",
      speedBonusLabel: "speed",
    },
    ticket: {
      headerBadge: "COMMUTER TRIP TICKET",
      title: "Terminal Reached",
      routeCompleted: (stops) => `${stops}-Stop Solo Sprint Validated`,
      totalScore: "Total Score",
      accuracy: "Accuracy",
      avgSpeed: "Avg Speed",
      xpEarned: "XP Earned",
      bestStreak: "Peak Streak",
      lineBreakdown: "Line Performance Breakdown",
      correctShort: "correct",
      playAgain: "Play Again",
      changeLines: "Change Lines",
    },
    share: {
      buttonLabel: "Share Score",
      generatingLabel: "Stamping Ticket...",
      downloadedToast: "Commuter ticket saved as PNG!",
      sharedToast: "Commuter ticket shared!",
      failedToast: "Could not export ticket image.",
    },
    leaderboard: {
      badge: "METRO STANDINGS • HUMAN RIDERS ONLY",
      title: "Commuter Leaderboard",
      subtitle:
        "Top 20 active commuters across Solo & 1v1 sprints. Bots are excluded from all rankings.",
      tabAllTime: "All-Time XP",
      tabWeekly: "Weekly Sprint",
      colRider: "Commuter",
      colXp: "Total XP",
      colWeeklyPts: "7d Score",
      tripsShort: "trips",
      emptyState:
        "No validated trips recorded in this window yet. Finish a sprint to claim #1!",
      offlineNote:
        "Live standings unavailable while offline. Showing your local Commuter Pass below.",
      yourStanding: "YOUR STANDING",
      unranked: "Unranked — finish 1 online sprint",
      editPass: "Edit Pass",
    },
  },
  id: {
    tagline: "TRIVIA CEPAT TEMAN KOMUTER",
    heroTitle: "Mulai sprint trivia di perjalananmu.",
    heroSubtitle:
      "Pilih jalur favorit, tempuh 5 atau 10 stasiun, dan jawab sebelum waktu 12 detik habis—tanpa perlu login.",
    topBar: {
      soundOn: "Suara Aktif",
      soundMuted: "Senyap",
      themeDay: "Mode siang",
      themeNight: "Mode komuter malam",
      langToggleLabel: "Ganti bahasa",
      offlinePill: "Mode Luring",
      profileAria: "Ubah profil komuter",
      leaderboardAria: "Buka papan peringkat komuter",
    },
    profile: {
      badge: "KARTU KOMUTER TAMU",
      title: "Nama Panggilan Komuter",
      description:
        "Identitas tamu anonim ini menyimpan XP dan rekor beruntunmu secara otomatis tanpa registrasi.",
      callsignLabel: "Nama Tampilan (2–24 karakter)",
      rollNew: "Acak",
      homeLineLabel: "Jalur Utama Favorit",
      saveButton: "Simpan Kartu",
      savedToast: "Kartu komuter diperbarui.",
      invalidNameToast: "Nama harus terdiri dari 2 hingga 24 karakter.",
    },
    stats: {
      passLabel: "KARTU KOMUTER • STATISTIK LOKAL",
      trips: "Perjalanan",
      accuracy: "Akurasi",
      bestStreak: "Beruntun",
      viewLeaderboard: "Peringkat",
    },
    lobby: {
      selectLines: "Jalur Kategori",
      allLines: "Semua Jalur",
      linesActiveSuffix: "aktif",
      keepOneLineToast: "Minimal satu jalur harus tetap aktif.",
      tripLength: "Panjang Rute",
      stops5: "5 Stasiun",
      stops10: "10 Stasiun",
      eta5: "~1 mnt cepat",
      eta10: "~2 mnt perjalanan",
      difficultyLabel: "Tingkat Kesulitan",
      difficulties: {
        easy: "Mudah",
        mixed: "Campuran",
        hard: "Sulit",
      },
      startSolo: "Mulai Sprint Solo",
      battleCta: "Tanding Acak 1v1",
      battleBadge: "LIVE",
      mutedNotice: "Suara disenyapkan secara bawaan demi etika di kereta.",
    },
    battleLobby: {
      searchingTitle: "Mencari kereta berikutnya...",
      searchingSubtitle:
        "Memindai komuter aktif di rute yang sama. Otomatis tanding lawan BOT Ekspres jika peron sedang lengang.",
      poolBadge: (stops) => `Antrean Acak ${stops} Stasiun`,
      foundOpponent: "Lawan ditemukan! Masuk ke gerbong...",
      boardingBot: "Peron lengang — mulai tanding lawan BOT...",
      cancelSearch: "Tinggalkan Peron",
      botTransparencyNote:
        "Jika belum ada lawan dalam 4,5 detik, kamu akan bertanding melawan BOT berlabel jelas.",
    },
    battleRoom: {
      youTag: "KAMU",
      botBadge: "BOT",
      thinking: "Berpikir...",
      lockedIn: "Terkunci",
      waitingOpponent: "Jawaban terkunci — menunggu lawan...",
      opponentReconnecting: (sec) =>
        `Sinyal lawan terputus — tenggang ${sec} dtk...`,
      opponentAbandoned:
        "Lawan turun dari kereta — selesaikan sisa stasiunmu!",
      nextStopSync: "Stasiun berikutnya dalam 2,0 dtk...",
      reactionsLabel: "Reaksi Cepat",
      victoryBanner: "MENANG EKSPRES",
      defeatBanner: "TERTINGGAL DI STASIUN AKHIR",
      tieBanner: "FOTO FINIS — SERI",
      victorySub: "Kamu tiba di stasiun akhir lebih unggul dari lawan!",
      defeatSub: "Selisih tipis! Lawan unggul lebih dulu di lintasan.",
      tieSub: "Skor imbang tepat di garis akhir!",
      sparklineTitle: "Akumulasi Skor per Stasiun",
      rematchCta: "Tanding Ulang",
      rematchWaiting: "Menunggu Lawan...",
      rematchAccept: "Terima Tanding Ulang!",
      newOpponentCta: "Lawan Baru",
      abandonedTag: "KELUAR",
    },
    game: {
      stopProgress: (current, total) => `Stasiun ${current} dari ${total}`,
      scoreLabel: "Skor",
      streakLabel: "Beruntun",
      boardingRoute: "Menyiapkan rangkaian kereta...",
      difficultyBadge: {
        easy: "Mudah",
        medium: "Sedang",
        hard: "Sulit",
      },
      correctBanner: "Tepat Sasaran!",
      wrongBanner: "Salah Peron",
      timeoutBanner: "Pintu Ditutup — Waktu Habis",
      stationNoteTitle: "Catatan Stasiun",
      autoAdvance: "Lanjut otomatis (1,8 dtk)",
      nextStop: "Stasiun Berikutnya",
      viewTicket: "Lihat Tiket Perjalanan",
      keyboardHint: "Pintasan: 1–4 atau A–D untuk menjawab • Enter untuk lanjut",
      exitToLobby: "Keluar",
      speedBonusLabel: "cepat",
    },
    ticket: {
      headerBadge: "TIKET PERJALANAN KOMUTER",
      title: "Tiba di Stasiun Akhir",
      routeCompleted: (stops) => `Sprint Solo ${stops} Stasiun Tervalidasi`,
      totalScore: "Total Skor",
      accuracy: "Akurasi",
      avgSpeed: "Rata-rata Jawab",
      xpEarned: "XP Diperoleh",
      bestStreak: "Beruntun Tertinggi",
      lineBreakdown: "Rincian Performa per Jalur",
      correctShort: "benar",
      playAgain: "Main Lagi",
      changeLines: "Ganti Jalur",
    },
    share: {
      buttonLabel: "Bagikan Skor",
      generatingLabel: "Mencetak Tiket...",
      downloadedToast: "Tiket komuter tersimpan sebagai PNG!",
      sharedToast: "Tiket komuter berhasil dibagikan!",
      failedToast: "Gagal mengekspor gambar tiket.",
    },
    leaderboard: {
      badge: "KLASEMEN METRO • KHUSUS KOMUTER MANUSIA",
      title: "Papan Peringkat Komuter",
      subtitle:
        "20 komuter teratas dari Sprint Solo & Tanding 1v1. Lawan BOT tidak dihitung dalam klasemen.",
      tabAllTime: "XP Sepanjang Masa",
      tabWeekly: "Sprint Mingguan",
      colRider: "Komuter",
      colXp: "Total XP",
      colWeeklyPts: "Skor 7 Hari",
      tripsShort: "rute",
      emptyState:
        "Belum ada perjalanan tervalidasi pada periode ini. Selesaikan 1 sprint untuk merebut peringkat #1!",
      offlineNote:
        "Klasemen langsung tidak tersedia saat luring. Menampilkan Kartu Komuter lokalmu di bawah.",
      yourStanding: "PERINGKATMU",
      unranked: "Belum masuk peringkat — selesaikan 1 sprint daring",
      editPass: "Ubah Kartu",
    },
  },
};
