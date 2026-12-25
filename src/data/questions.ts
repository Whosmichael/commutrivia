import type { TriviaQuestion } from "@/types/trivia";

/**
 * Curated, fact-checked bilingual trivia bank for commutrivia.
 * 120 questions total: 12 each across General, Music, Science, History, and Movies
 * (4 easy, 4 medium, 4 hard per category) + 60 Pop Culture ID questions
 * (20 easy, 20 medium, 20 hard). Math questions are generated procedurally
 * via `src/lib/math-generator.ts`.
 */
export const CURATED_QUESTIONS: TriviaQuestion[] = [
  // ============================================================================
  // GENERAL (12: 4 easy, 4 medium, 4 hard)
  // ============================================================================
  {
    id: "gen-01",
    category: "general",
    difficulty: "easy",
    prompt: {
      id: "Samudra manakah yang merupakan samudra terluas di Bumi?",
      en: "Which ocean is the largest and deepest on Earth?",
    },
    options: {
      id: ["Samudra Atlantik", "Samudra Hindia", "Samudra Pasifik", "Samudra Arktik"],
      en: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Samudra Pasifik mencakup lebih dari 165 juta km²—lebih luas daripada seluruh daratan Bumi jika digabungkan.",
      en: "The Pacific Ocean covers over 165 million km²—more area than all of Earth's landmass combined.",
    },
  },
  {
    id: "gen-02",
    category: "general",
    difficulty: "easy",
    prompt: {
      id: "Apa ibu kota negara Jepang yang juga memiliki jaringan kereta tersibuk di dunia?",
      en: "What is the capital city of Japan, home to the world's busiest rail network?",
    },
    options: {
      id: ["Osaka", "Tokyo", "Kyoto", "Yokohama"],
      en: ["Osaka", "Tokyo", "Kyoto", "Yokohama"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Stasiun Shinjuku di Tokyo melayani sekitar 3,5 juta penumpang setiap hari—rekor dunia Guinness.",
      en: "Shinjuku Station in Tokyo handles roughly 3.5 million passengers daily, a Guinness World Record.",
    },
  },
  {
    id: "gen-03",
    category: "general",
    difficulty: "easy",
    prompt: {
      id: "Apa mata uang resmi Korea Selatan?",
      en: "What is the official currency of South Korea?",
    },
    options: {
      id: ["Won", "Yen", "Yuan", "Baht"],
      en: ["Won", "Yen", "Yuan", "Baht"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Di Korea Selatan, kartu komuter T-money dalam mata uang Won bisa dipakai di subway, bus, taksi, hingga minimarket.",
      en: "South Korea's T-money transit card stores Won for seamless taps across subways, buses, taxis, and convenience stores.",
    },
  },
  {
    id: "gen-04",
    category: "general",
    difficulty: "easy",
    prompt: {
      id: "Indonesia terbagi ke dalam berapa zona waktu resmi?",
      en: "How many official time zones does Indonesia span?",
    },
    options: {
      id: ["2 zona waktu", "3 zona waktu", "4 zona waktu", "5 zona waktu"],
      en: ["2 time zones", "3 time zones", "4 time zones", "5 time zones"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Membentang lebih dari 5.000 km, Indonesia memakai WIB (UTC+7), WITA (UTC+8), dan WIT (UTC+9).",
      en: "Stretching over 5,000 km from west to east, Indonesia uses WIB (UTC+7), WITA (UTC+8), and WIT (UTC+9).",
    },
  },
  {
    id: "gen-05",
    category: "general",
    difficulty: "medium",
    prompt: {
      id: "Kode bandara IATA 'CGK' melayani wilayah metropolitan kota mana?",
      en: "The airport IATA code 'CGK' serves which metropolitan area?",
    },
    options: {
      id: ["Surabaya", "Singapura", "Kuala Lumpur", "Jakarta"],
      en: ["Surabaya", "Singapore", "Kuala Lumpur", "Jakarta"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Kode CGK berasal dari nama kawasan Cengkareng di sebelah Bandara Internasional Soekarno-Hatta.",
      en: "CGK comes from Cengkareng, the subdistrict bordering Soekarno-Hatta International Airport.",
    },
  },
  {
    id: "gen-06",
    category: "general",
    difficulty: "medium",
    prompt: {
      id: "Kota manakah yang membuka jalur kereta bawah tanah (metro) pertama di dunia pada tahun 1863?",
      en: "Which city opened the world's first underground passenger railway in 1863?",
    },
    options: {
      id: ["London", "Paris", "New York", "Berlin"],
      en: ["London", "Paris", "New York", "Berlin"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Metropolitan Railway di London awalnya menarik gerbong kayu di bawah tanah menggunakan lokomotif uap!",
      en: "London's Metropolitan Railway originally hauled wooden carriages underground using steam locomotives!",
    },
  },
  {
    id: "gen-07",
    category: "general",
    difficulty: "medium",
    prompt: {
      id: "Negara manakah yang menjadi produsen biji kopi terbesar di dunia?",
      en: "Which country produces the largest share of the world's coffee beans?",
    },
    options: {
      id: ["Kolombia", "Vietnam", "Brasil", "Indonesia"],
      en: ["Colombia", "Vietnam", "Brazil", "Indonesia"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Brasil memimpin produksi kopi global selama lebih dari 150 tahun, disusul Vietnam, Kolombia, dan Indonesia.",
      en: "Brazil has led global coffee production for over 150 years, followed by Vietnam, Colombia, and Indonesia.",
    },
  },
  {
    id: "gen-08",
    category: "general",
    difficulty: "medium",
    prompt: {
      id: "Pada papan ketik QWERTY standar, huruf apa yang berada tepat di antara E dan T?",
      en: "On a standard QWERTY keyboard, which letter sits directly between E and T?",
    },
    options: {
      id: ["W", "R", "Y", "F"],
      en: ["W", "R", "Y", "F"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Tata letak QWERTY dirancang oleh Christopher Latham Sholes pada 1870-an agar tuas mesin tik mekanis tidak saling menyangkut.",
      en: "Christopher Latham Sholes arranged QWERTY in the 1870s to prevent neighbouring mechanical typewriter bars from jamming.",
    },
  },
  {
    id: "gen-09",
    category: "general",
    difficulty: "hard",
    prompt: {
      id: "Selat manakah yang memisahkan Pulau Sumatra dan Semenanjung Malaya serta dilalui ~25% perdagangan laut dunia?",
      en: "Which strait separates Sumatra from the Malay Peninsula and carries roughly a quarter of global maritime trade?",
    },
    options: {
      id: ["Selat Malaka", "Selat Sunda", "Selat Makassar", "Selat Karimata"],
      en: ["Strait of Malacca", "Sunda Strait", "Makassar Strait", "Karimata Strait"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Lebih dari 90.000 kapal kargo dan tanker melintasi Selat Malaka sepanjang 800 km setiap tahunnya.",
      en: "More than 90,000 vessels transit the 800 km Strait of Malacca every year, making it one of Earth's busiest shipping lanes.",
    },
  },
  {
    id: "gen-10",
    category: "general",
    difficulty: "hard",
    prompt: {
      id: "Siapakah perancang peta skematik London Underground tahun 1931 yang menginspirasi peta MRT modern di seluruh dunia?",
      en: "Who designed the 1931 schematic London Tube diagram that inspired modern metro maps worldwide?",
    },
    options: {
      id: ["Frank Pick", "Massimo Vignelli", "Harry Beck", "Edward Johnston"],
      en: ["Frank Pick", "Massimo Vignelli", "Harry Beck", "Edward Johnston"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Harry Beck adalah juru gambar teknik listrik; ia menggambar jalur kereta rapi bersudut 45° dan 90° layaknya diagram sirkuit!",
      en: "An electrical draughtsman, Harry Beck drew rail lines at clean 45° and 90° angles just like an electronic circuit diagram!",
    },
  },
  {
    id: "gen-11",
    category: "general",
    difficulty: "hard",
    prompt: {
      id: "Negara kecil tanpa garis pantai manakah yang terletak di Pegunungan Pyrenees tepat di antara Spanyol dan Prancis?",
      en: "Which landlocked microstate sits high in the Pyrenees entirely between Spain and France?",
    },
    options: {
      id: ["Liechtenstein", "San Marino", "Luksemburg", "Andorra"],
      en: ["Liechtenstein", "San Marino", "Luxembourg", "Andorra"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Andorra tidak memiliki bandara komersial maupun stasiun kereta sendiri; semua perjalanan masuk melalui jalan pegunungan.",
      en: "Andorra has neither a commercial airport nor a railway station inside its borders—every commuter arrives by mountain road.",
    },
  },
  {
    id: "gen-12",
    category: "general",
    difficulty: "hard",
    prompt: {
      id: "Terowongan kereta bawah laut Seikan sepanjang 53,85 km di Jepang menghubungkan Pulau Honshu dengan pulau mana?",
      en: "Japan's 53.85 km undersea Seikan Rail Tunnel connects the main island of Honshu to which island?",
    },
    options: {
      id: ["Kyushu", "Hokkaido", "Shikoku", "Okinawa"],
      en: ["Kyushu", "Hokkaido", "Shikoku", "Okinawa"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Terowongan Seikan melintas 240 meter di bawah permukaan laut Selat Tsugaru dan dilalui kereta cepat Shinkansen.",
      en: "Running 240 meters below sea level beneath the Tsugaru Strait, the Seikan Tunnel carries high-speed Hokkaido Shinkansen trains.",
    },
  },

  // ============================================================================
  // MUSIC (12: 4 easy, 4 medium, 4 hard)
  // ============================================================================
  {
    id: "mus-01",
    category: "music",
    difficulty: "easy",
    prompt: {
      id: "Berapa jumlah senar pada gitar akustik atau elektrik standar?",
      en: "How many strings does a standard acoustic or electric guitar have?",
    },
    options: {
      id: ["4 senar", "6 senar", "7 senar", "8 senar"],
      en: ["4 strings", "6 strings", "7 strings", "8 strings"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Setelan nada gitar standar dari senar paling tebal ke paling tipis adalah E–A–D–G–B–E.",
      en: "Standard guitar tuning from lowest to highest string is E–A–D–G–B–E.",
    },
  },
  {
    id: "mus-02",
    category: "music",
    difficulty: "easy",
    prompt: {
      id: "Band rock Inggris manakah yang merilis lagu epik berdurasi enam menit 'Bohemian Rhapsody' pada 1975?",
      en: "Which British rock band released the six-minute 1975 epic 'Bohemian Rhapsody'?",
    },
    options: {
      id: ["Queen", "The Beatles", "Pink Floyd", "Led Zeppelin"],
      en: ["Queen", "The Beatles", "Pink Floyd", "Led Zeppelin"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Freddie Mercury memadukan balada piano, harmoni opera, dan hard rock tanpa bagian refrain (chorus) konvensional.",
      en: "Freddie Mercury fused a piano ballad, operatic harmonies, and hard rock without a single traditional chorus.",
    },
  },
  {
    id: "mus-03",
    category: "music",
    difficulty: "easy",
    prompt: {
      id: "Alat musik tradisional Angklung yang diakui UNESCO dibuat terutama dari bahan apa?",
      en: "Indonesia's UNESCO-listed traditional Angklung instrument is primarily crafted from what material?",
    },
    options: {
      id: ["Kayu jati", "Perunggu", "Bambu", "Rotan"],
      en: ["Teak wood", "Bronze", "Bamboo", "Rattan"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Setiap tabung angklung disetem ke satu nada spesifik, sehingga melodi utuh dimainkan secara gotong royong.",
      en: "Each angklung frame sounds a single pitch when shaken, requiring players to interlock notes collaboratively.",
    },
  },
  {
    id: "mus-04",
    category: "music",
    difficulty: "easy",
    prompt: {
      id: "Siapakah penyanyi yang merilis album terlaris sepanjang masa 'Thriller' pada tahun 1982?",
      en: "Which artist released the record-shattering 1982 album 'Thriller'?",
    },
    options: {
      id: ["Prince", "Stevie Wonder", "Lionel Richie", "Michael Jackson"],
      en: ["Prince", "Stevie Wonder", "Lionel Richie", "Michael Jackson"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Diproduseri Quincy Jones, tujuh dari sembilan lagu di album 'Thriller' berhasil menembus Top 10 tangga lagu AS.",
      en: "Produced by Quincy Jones, seven of the nine tracks on 'Thriller' became Billboard Hot 100 Top 10 singles.",
    },
  },
  {
    id: "mus-05",
    category: "music",
    difficulty: "medium",
    prompt: {
      id: "Dalam notasi musik, apa arti tanda dinamika bahasa Italia 'crescendo'?",
      en: "In musical notation, what does the Italian dynamic marking 'crescendo' instruct musicians to do?",
    },
    options: {
      id: ["Mempercepat tempo", "Semakin lama semakin keras", "Semakin lama semakin lembut", "Berhenti mendadak"],
      en: ["Speed up the tempo", "Gradually play louder", "Gradually play softer", "Stop abruptly"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Kebalikan dari crescendo adalah decrescendo atau diminuendo, yaitu suara yang perlahan melembut.",
      en: "Its opposite is decrescendo (or diminuendo), guiding the ensemble smoothly down to a quieter volume.",
    },
  },
  {
    id: "mus-06",
    category: "music",
    difficulty: "medium",
    prompt: {
      id: "Rapper dan produser kelahiran Jakarta manakah yang melejit lewat 'Dat $tick' dan album 'The Sailor'?",
      en: "Which Jakarta-born rapper and producer broke out globally with 'Dat $tick' and the album 'The Sailor'?",
    },
    options: {
      id: ["Rich Brian", "Warren Hue", "NIKI", "Joji"],
      en: ["Rich Brian", "Warren Hue", "NIKI", "Joji"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Brian Imanuel menjadi musisi Asia pertama yang memuncaki tangga album Hip-Hop iTunes lewat debutnya 'Amen' (2018).",
      en: "Brian Imanuel became the first Asian artist to reach #1 on the iTunes Hip-Hop chart with his 2018 debut 'Amen'.",
    },
  },
  {
    id: "mus-07",
    category: "music",
    difficulty: "medium",
    prompt: {
      id: "Komponis klasik manakah yang menggubah Simfoni ke-9 ('Ode to Joy') saat pendengarannya hampir hilang total?",
      en: "Which classical composer completed his Ninth Symphony ('Ode to Joy') while nearly completely deaf?",
    },
    options: {
      id: ["Wolfgang Amadeus Mozart", "Johann Sebastian Bach", "Ludwig van Beethoven", "Franz Schubert"],
      en: ["Wolfgang Amadeus Mozart", "Johann Sebastian Bach", "Ludwig van Beethoven", "Franz Schubert"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Pada penayangan perdana di Wina tahun 1824, Beethoven harus dibalikkan badannya agar melihat tepuk tangan meriah penonton.",
      en: "At its 1824 Vienna premiere, a soloist gently turned Beethoven toward the hall so he could see the standing ovation.",
    },
  },
  {
    id: "mus-08",
    category: "music",
    difficulty: "medium",
    prompt: {
      id: "Duo elektronik asal Prancis manakah yang mempopulerkan lagu 'Get Lucky' dalam album 'Random Access Memories'?",
      en: "Which French electronic duo released 'Random Access Memories', featuring the hit single 'Get Lucky'?",
    },
    options: {
      id: ["Justice", "Air", "Disclosure", "Daft Punk"],
      en: ["Justice", "Air", "Disclosure", "Daft Punk"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Thomas Bangalter dan Guy-Manuel de Homem-Christo menyapu bersih lima piala Grammy pada tahun 2014.",
      en: "Thomas Bangalter and Guy-Manuel de Homem-Christo swept five Grammy Awards including Album of the Year in 2014.",
    },
  },
  {
    id: "mus-09",
    category: "music",
    difficulty: "hard",
    prompt: {
      id: "Siapakah pembuat biola legendaris abad ke-17/18 yang berkarya di kota Cremona, Italia?",
      en: "Which legendary master luthier crafted prized violins in Cremona, Italy during the late 17th and early 18th centuries?",
    },
    options: {
      id: ["Niccolò Paganini", "Antonio Stradivari", "Antonio Vivaldi", "Bartolomeo Cristofori"],
      en: ["Niccolò Paganini", "Antonio Stradivari", "Antonio Vivaldi", "Bartolomeo Cristofori"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Sekitar 650 instrumen asli Stradivarius masih bertahan hingga kini dan dapat terjual belasan juta dolar di pelelangan.",
      en: "Around 650 authentic Stradivarius instruments survive today, with top violins fetching over $15 million at auction.",
    },
  },
  {
    id: "mus-10",
    category: "music",
    difficulty: "hard",
    prompt: {
      id: "Tanda birama berapakah yang menjadi ciri khas karya jazz klasik 'Take Five' oleh The Dave Brubeck Quartet?",
      en: "What unusual time signature gives The Dave Brubeck Quartet's jazz classic 'Take Five' its name and groove?",
    },
    options: {
      id: ["3/4", "4/4", "5/4", "7/8"],
      en: ["3/4", "4/4", "5/4", "7/8"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Ditulis pemain saksofon Paul Desmond pada 1959, 'Take Five' menjadi singel jazz instrumental terlaris sepanjang sejarah.",
      en: "Composed by alto saxophonist Paul Desmond in 1959, 'Take Five' became the best-selling jazz single in history.",
    },
  },
  {
    id: "mus-11",
    category: "music",
    difficulty: "hard",
    prompt: {
      id: "Maestro keroncong Gesang menggubah lagu legendaris 'Bengawan Solo' pada tahun 1940 di kota mana?",
      en: "Keroncong maestro Gesang composed the timeless 1940 Indonesian song 'Bengawan Solo' in which Javanese city?",
    },
    options: {
      id: ["Surakarta (Solo)", "Yogyakarta", "Semarang", "Madiun"],
      en: ["Surakarta (Solo)", "Yogyakarta", "Semarang", "Madiun"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Gesang menciptakan 'Bengawan Solo' di usia 23 tahun; lagu ini kemudian diterjemahkan ke lebih dari 10 bahasa termasuk Jepang.",
      en: "Written when Gesang was just 23, 'Bengawan Solo' was later translated into over 10 languages and became beloved across Asia.",
    },
  },
  {
    id: "mus-12",
    category: "music",
    difficulty: "hard",
    prompt: {
      id: "Pada piano konser standar yang memiliki total 88 tuts, berapa banyak tuts yang berwarna hitam?",
      en: "On a standard 88-key concert grand piano, how many of the keys are black?",
    },
    options: {
      id: ["32 tuts", "34 tuts", "35 tuts", "36 tuts"],
      en: ["32 keys", "34 keys", "35 keys", "36 keys"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Piano 88 tuts terdiri dari 52 tuts putih dan 36 tuts hitam yang mencakup tujuh oktaf ditambah interval terts minor.",
      en: "An 88-key piano comprises 52 white keys and 36 black keys spanning seven full octaves plus a minor third.",
    },
  },

  // ============================================================================
  // SCIENCE (12: 4 easy, 4 medium, 4 hard)
  // ============================================================================
  {
    id: "sci-01",
    category: "science",
    difficulty: "easy",
    prompt: {
      id: "Gas apakah yang menyusun sekitar 78% dari atmosfer Bumi?",
      en: "Which gas makes up approximately 78% of Earth's atmosphere?",
    },
    options: {
      id: ["Oksigen", "Nitrogen", "Karbon dioksida", "Argon"],
      en: ["Oxygen", "Nitrogen", "Carbon dioxide", "Argon"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Oksigen menyusun sekitar 21% udara yang kita hirup, sedangkan argon dan gas jejak lainnya mengisi sisa ~1%.",
      en: "Oxygen accounts for roughly 21% of the air we breathe, while argon, CO₂, and trace gases make up the remaining 1%.",
    },
  },
  {
    id: "sci-02",
    category: "science",
    difficulty: "easy",
    prompt: {
      id: "Planet manakah di Tata Surya yang paling terkenal karena sistem cincin esnya yang megah?",
      en: "Which planet in our Solar System is renowned for its expansive, bright icy ring system?",
    },
    options: {
      id: ["Jupiter", "Uranus", "Saturnus", "Neptunus"],
      en: ["Jupiter", "Uranus", "Saturn", "Neptune"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Meski membentang selebar lebih dari 280.000 km, ketebalan rata-rata cincin utama Saturnus hanya sekitar 10 meter!",
      en: "Despite spanning over 280,000 km across, Saturn's main rings average only about 10 meters thick!",
    },
  },
  {
    id: "sci-03",
    category: "science",
    difficulty: "easy",
    prompt: {
      id: "Apa lambang unsur kimia untuk emas pada tabel periodik?",
      en: "What is the chemical symbol for gold on the periodic table?",
    },
    options: {
      id: ["Au", "Ag", "Gd", "Fe"],
      en: ["Au", "Ag", "Gd", "Fe"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Au berasal dari kata bahasa Latin 'aurum' yang berarti fajar berkilau, sedangkan Ag (perak) berasal dari 'argentum'.",
      en: "Au derives from the Latin 'aurum' ('shining dawn'), while Ag (silver) comes from 'argentum'.",
    },
  },
  {
    id: "sci-04",
    category: "science",
    difficulty: "easy",
    prompt: {
      id: "Organel sel manakah yang berfungsi sebagai pusat pembangkit energi ATP di dalam sel eukariotik?",
      en: "Which organelle acts as the primary ATP energy powerhouse of eukaryotic cells?",
    },
    options: {
      id: ["Ribosom", "Lisosom", "Badan Golgi", "Mitokondria"],
      en: ["Ribosome", "Lysosome", "Golgi apparatus", "Mitochondrion"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Mitokondria memiliki DNA melingkar sendiri yang pada manusia diwariskan hampir seluruhnya dari garis ibu.",
      en: "Mitochondria carry their own circular DNA, inherited in humans almost exclusively down the maternal line.",
    },
  },
  {
    id: "sci-05",
    category: "science",
    difficulty: "medium",
    prompt: {
      id: "Berapa lama kira-kira waktu yang dibutuhkan cahaya Matahari untuk sampai ke permukaan Bumi?",
      en: "Roughly how long does sunlight take to travel from the Sun to Earth?",
    },
    options: {
      id: ["1 menit 15 detik", "8 menit 20 detik", "24 menit", "1 jam 5 menit"],
      en: ["1 minute 15 seconds", "8 minutes 20 seconds", "24 minutes", "1 hour 5 minutes"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Cahaya melaju ~299.792 km/detik melintasi jarak rata-rata Bumi–Matahari sejauh 149,6 juta km (500 detik cahaya).",
      en: "Light travels at ~299,792 km/s across the 149.6-million-km Earth–Sun distance—almost exactly 500 light-seconds.",
    },
  },
  {
    id: "sci-06",
    category: "science",
    difficulty: "medium",
    prompt: {
      id: "Kereta supercepat Maglev melayang di atas jalurnya tanpa gesekan roda menggunakan gaya fisika apa?",
      en: "High-speed Maglev trains levitate above their guideway without wheel friction using which physical force?",
    },
    options: {
      id: ["Elektromagnetisme", "Tekanan hidrolik", "Bantalan udara jet", "Gaya sentrifugal"],
      en: ["Electromagnetism", "Hydraulic pressure", "Compressed air cushions", "Centrifugal force"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Kereta Maglev L0 Series milik Jepang mencetak rekor dunia kecepatan kereta berawak 603 km/jam pada 2015.",
      en: "Japan's superconducting L0 Series Maglev set the manned rail speed record of 603 km/h near Mount Fuji in 2015.",
    },
  },
  {
    id: "sci-07",
    category: "science",
    difficulty: "medium",
    prompt: {
      id: "Golongan darah manakah yang dikenal sebagai donor universal untuk transfusi sel darah merah?",
      en: "Which blood type is recognized as the universal donor for red blood cell transfusions?",
    },
    options: {
      id: ["AB positif", "O positif", "O negatif", "A negatif"],
      en: ["AB positive", "O positive", "O negative", "A negative"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Sel darah merah O negatif tidak memiliki antigen A, B, maupun RhD di permukaannya sehingga meminimalkan reaksi penolakan.",
      en: "O-negative red cells carry no A, B, or RhD surface antigens, allowing emergency use before cross-matching completes.",
    },
  },
  {
    id: "sci-08",
    category: "science",
    difficulty: "medium",
    prompt: {
      id: "Pada skala pH, larutan dengan pH 5 berapa kali lebih asam dibanding air murni netral (pH 7)?",
      en: "On the pH scale, a solution at pH 5 is how many times more acidic than neutral pure water (pH 7)?",
    },
    options: {
      id: ["2 kali", "10 kali", "20 kali", "100 kali"],
      en: ["2 times", "10 times", "20 times", "100 times"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Skala pH bersifat logaritmik berbasis 10: penurunan 2 angka penuh berarti konsentrasi ion H⁺ naik 10² = 100 kali lipat.",
      en: "Because pH is logarithmic (base 10), a 2-unit drop means a 10² = 100-fold increase in hydrogen ion concentration.",
    },
  },
  {
    id: "sci-09",
    category: "science",
    difficulty: "hard",
    prompt: {
      id: "Fenomena fisika apakah yang membuat klakson kereta terdengar lebih tinggi saat mendekat lalu merendah setelah lewat?",
      en: "What wave phenomenon makes an approaching train horn sound higher-pitched than after it passes your platform?",
    },
    options: {
      id: ["Efek Venturi", "Efek Doppler", "Efek Coriolis", "Efek Fotoelektrik"],
      en: ["Venturi effect", "Doppler effect", "Coriolis effect", "Photoelectric effect"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Dijelaskan Christian Doppler pada 1842, pemampatan puncak gelombang ini juga dipakai astronom mengukur pergeseran merah galaksi.",
      en: "Described by Christian Doppler in 1842, wave-crest compression also lets astronomers measure how fast distant galaxies recede.",
    },
  },
  {
    id: "sci-10",
    category: "science",
    difficulty: "hard",
    prompt: {
      id: "Logam bernomor atom 80 manakah yang berwujud cair pada suhu ruang standar (25 °C)?",
      en: "Which metallic element (atomic number 80) remains liquid at standard room temperature (25 °C)?",
    },
    options: {
      id: ["Raksa (Merkuri)", "Galium", "Sesium", "Timbal"],
      en: ["Mercury", "Gallium", "Cesium", "Lead"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Lambang raksa 'Hg' berasal dari 'hydrargyrum' (perak cair); galium baru meleleh sedikit lebih tinggi di suhu 29,8 °C.",
      en: "Mercury's symbol Hg comes from 'hydrargyrum' (water-silver); gallium stays solid until a warm palm melts it at 29.8 °C.",
    },
  },
  {
    id: "sci-11",
    category: "science",
    difficulty: "hard",
    prompt: {
      id: "Partikel apakah yang ditemukan di akselerator CERN pada 2012 dan menjelaskan asal-usul massa partikel elementer?",
      en: "Which particle discovered at CERN's Large Hadron Collider in 2012 confirmed how elementary particles acquire mass?",
    },
    options: {
      id: ["Graviton", "Muon", "Boson Higgs", "Positron"],
      en: ["Graviton", "Muon", "Higgs boson", "Positron"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Terowongan melingkar LHC sepanjang 27 km di bawah perbatasan Swiss–Prancis lebih panjang daripada banyak jalur MRT kota!",
      en: "CERN's 27 km circular LHC tunnel beneath the Franco-Swiss border is longer than many entire city subway lines!",
    },
  },
  {
    id: "sci-12",
    category: "science",
    difficulty: "hard",
    prompt: {
      id: "Pengereman regeneratif pada KRL dan MRT memulihkan energi kinetik menjadi listrik dengan mengubah fungsi motor traksi menjadi apa?",
      en: "Regenerative braking on electric metro trains recovers kinetic energy by running the traction motors in reverse as what?",
    },
    options: {
      id: ["Kapasitor pasif", "Transformator step-up", "Penyearah dioda", "Generator listrik"],
      en: ["Passive capacitors", "Step-up transformers", "Diode rectifiers", "Electric generators"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Sistem metro modern mampu menghemat 25–40% energi listrik dengan menyalurkan daya pengereman ke kereta lain di jaringan yang sama.",
      en: "Modern metro lines recapture 25–40% of traction power during station braking, feeding electricity directly to nearby accelerating trains.",
    },
  },

  // ============================================================================
  // HISTORY (12: 4 easy, 4 medium, 4 hard)
  // ============================================================================
  {
    id: "his-01",
    category: "history",
    difficulty: "easy",
    prompt: {
      id: "Pada tanggal berapakah Proklamasi Kemerdekaan Republik Indonesia dibacakan di Jakarta?",
      en: "On what date was Indonesia's Proclamation of Independence read in Jakarta?",
    },
    options: {
      id: ["17 Agustus 1945", "1 Juni 1945", "28 Oktober 1928", "10 November 1945"],
      en: ["August 17, 1945", "June 1, 1945", "October 28, 1928", "November 10, 1945"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Soekarno dan Mohammad Hatta membacakan naskah proklamasi pada pukul 10.00 WIB di Jalan Pegangsaan Timur No. 56.",
      en: "Soekarno and Mohammad Hatta proclaimed independence at 10:00 AM at Jalan Pegangsaan Timur No. 56 in Central Jakarta.",
    },
  },
  {
    id: "his-02",
    category: "history",
    difficulty: "easy",
    prompt: {
      id: "Peradaban kuno manakah yang membangun kota batu Machu Picchu di Pegunungan Andes?",
      en: "Which ancient civilization built the mountain citadel of Machu Picchu high in the Andes?",
    },
    options: {
      id: ["Suku Maya", "Kekaisaran Aztek", "Kekaisaran Inka", "Peradaban Olmek"],
      en: ["Maya civilization", "Aztec Empire", "Inca Empire", "Olmec civilization"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Dibangun abad ke-15 di ketinggian 2.430 meter, dinding batu Machu Picchu dipahat sangat presisi tanpa semen perekat.",
      en: "Built in the 15th century at 2,430 m elevation, Machu Picchu's dry-stone walls fit so tightly a knife blade cannot slip between blocks.",
    },
  },
  {
    id: "his-03",
    category: "history",
    difficulty: "easy",
    prompt: {
      id: "Pada tahun berapakah Tembok Berlin runtuh dan membuka kembali perbatasan Berlin Timur dan Barat?",
      en: "In which year did the Berlin Wall fall, reopening passage between East and West Berlin?",
    },
    options: {
      id: ["1985", "1989", "1991", "1993"],
      en: ["1985", "1989", "1991", "1993"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Runtuhnya Tembok Berlin pada 9 November 1989 juga membuka kembali 'stasiun hantu' U-Bahn dan S-Bahn yang tertutup selama 28 tahun!",
      en: "The Wall's fall on November 9, 1989 also reopened Berlin's sealed U-Bahn 'ghost stations' (Geisterbahnhöfe) after 28 years!",
    },
  },
  {
    id: "his-04",
    category: "history",
    difficulty: "easy",
    prompt: {
      id: "Siapakah manusia pertama yang menjejakkan kaki di permukaan Bulan pada misi Apollo 11 tahun 1969?",
      en: "Who became the first human to set foot on the Moon during Apollo 11 in July 1969?",
    },
    options: {
      id: ["Yuri Gagarin", "Buzz Aldrin", "Michael Collins", "Neil Armstrong"],
      en: ["Yuri Gagarin", "Buzz Aldrin", "Michael Collins", "Neil Armstrong"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Neil Armstrong dan Buzz Aldrin mendarat dengan modul Eagle, sementara Michael Collins mengorbit Bulan sendirian di Columbia.",
      en: "Armstrong and Buzz Aldrin descended in the lunar module Eagle while Michael Collins piloted Columbia solo in lunar orbit.",
    },
  },
  {
    id: "his-05",
    category: "history",
    difficulty: "medium",
    prompt: {
      id: "Konferensi bersejarah tahun 1955 yang mempertemukan 29 negara Asia dan Afrika diselenggarakan di kota mana?",
      en: "Which Indonesian city hosted the landmark 1955 Asian–African Conference of 29 newly independent nations?",
    },
    options: {
      id: ["Jakarta", "Bandung", "Bogor", "Yogyakarta"],
      en: ["Jakarta", "Bandung", "Bogor", "Yogyakarta"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Digelar di Gedung Merdeka, Konferensi Asia-Afrika melahirkan Dasasila Bandung yang menjadi cikal bakal Gerakan Non-Blok.",
      en: "Held at Gedung Merdeka, the Bandung Conference produced the Ten Principles that catalyzed the global Non-Aligned Movement.",
    },
  },
  {
    id: "his-06",
    category: "history",
    difficulty: "medium",
    prompt: {
      id: "Monumen abad ke-9 di Jawa Tengah manakah yang merupakan candi Buddha terbesar di dunia?",
      en: "Which 9th-century monument in Central Java stands as the largest Buddhist temple in the world?",
    },
    options: {
      id: ["Candi Borobudur", "Candi Prambanan", "Candi Mendut", "Candi Sewu"],
      en: ["Borobudur", "Prambanan", "Mendut", "Sewu"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Dibangun pada masa Dinasti Syailendra, Borobudur dihiasi 2.672 panel relief naratif dan 504 arca Buddha.",
      en: "Built under the Sailendra dynasty, Borobudur features 2,672 carved narrative relief panels and 504 Buddha statues.",
    },
  },
  {
    id: "his-07",
    category: "history",
    difficulty: "medium",
    prompt: {
      id: "Siapakah penemu Eropa abad ke-15 di kota Mainz yang menyempurnakan mesin cetak huruf lepas berbahan logam?",
      en: "Which 15th-century inventor in Mainz pioneered Europe's mechanical movable-type printing press?",
    },
    options: {
      id: ["Galileo Galilei", "Leonardo da Vinci", "Johannes Gutenberg", "Martin Luther"],
      en: ["Galileo Galilei", "Leonardo da Vinci", "Johannes Gutenberg", "Martin Luther"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Mesin cetak Gutenberg sekitar tahun 1450 memangkas biaya produksi buku secara drastis dan mempercepat penyebaran ilmu pengetahuan.",
      en: "Around 1450, Gutenberg's metal type alloy and oil-based ink slashed book production time, sparking Europe's information revolution.",
    },
  },
  {
    id: "his-08",
    category: "history",
    difficulty: "medium",
    prompt: {
      id: "Kereta peluru Shinkansen pertama di dunia resmi beroperasi pada Oktober 1964 menjelang Olimpiade Musim Panas di kota mana?",
      en: "The world's first high-speed Shinkansen bullet train launched in October 1964 days before the Summer Olympics in which city?",
    },
    options: {
      id: ["Sapporo", "Seoul", "Nagano", "Tokyo"],
      en: ["Sapporo", "Seoul", "Nagano", "Tokyo"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Jalur Tokaido Shinkansen menghubungkan Tokyo–Osaka dengan kecepatan 210 km/jam, memangkas perjalanan dari 6,5 jam menjadi 4 jam.",
      en: "The Tokaido Shinkansen linked Tokyo and Osaka at 210 km/h, cutting rail travel from 6.5 hours down to 4 hours.",
    },
  },
  {
    id: "his-09",
    category: "history",
    difficulty: "hard",
    prompt: {
      id: "Siapakah Mahapatih Kerajaan Majapahit yang mengucapkan Sumpah Palapa untuk menyatukan Nusantara?",
      en: "Which Prime Minister (Mahapatih) of the Majapahit Empire swore the Palapa Oath to unify the Nusantara archipelago?",
    },
    options: {
      id: ["Hayam Wuruk", "Gajah Mada", "Raden Wijaya", "Adityawarman"],
      en: ["Hayam Wuruk", "Gajah Mada", "Raden Wijaya", "Adityawarman"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Tercatat dalam kitab Pararaton (1336 M), Gajah Mada berikrar tidak menikmati palapa sebelum wilayah Nusantara bersatu.",
      en: "Recorded in the Pararaton chronicle (1336 CE), Gajah Mada vowed not to taste palapa spices until the archipelago stood united.",
    },
  },
  {
    id: "his-10",
    category: "history",
    difficulty: "hard",
    prompt: {
      id: "Prasasti batu berukir tiga aksara manakah yang menjadi kunci Jean-François Champollion memecahkan hieroglif Mesir pada 1822?",
      en: "Which tri-script stone stele enabled Jean-François Champollion to decipher Egyptian hieroglyphs in 1822?",
    },
    options: {
      id: ["Batu Rosetta", "Kode Hammurabi", "Silinder Cyrus", "Prasasti Behistun"],
      en: ["Rosetta Stone", "Code of Hammurabi", "Cyrus Cylinder", "Behistun Inscription"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Dipahat pada 196 SM, Batu Rosetta memuat maklumat yang sama dalam hieroglif Mesir, aksara Demotik, dan Yunani Kuno.",
      en: "Carved in 196 BCE, the Rosetta Stone repeats the same royal decree in Egyptian hieroglyphs, Demotic script, and Ancient Greek.",
    },
  },
  {
    id: "his-11",
    category: "history",
    difficulty: "hard",
    prompt: {
      id: "Jalur kereta api pertama di Indonesia (rute Semarang–Tanggung di Jawa Tengah) resmi dibuka pada dekade mana?",
      en: "Indonesia's very first railway line—connecting Semarang and Tanggung in Central Java—opened in which decade?",
    },
    options: {
      id: ["1820-an", "1840-an", "1860-an", "1900-an"],
      en: ["1820s", "1840s", "1860s", "1900s"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Dibuka pada 10 Agustus 1867 sepanjang 25 km, jalur ini menjadikan Indonesia negara kedua di Asia yang memiliki kereta api setelah India!",
      en: "Opened on August 10, 1867 across 25 km, it made the archipelago only the second place in Asia with rail service after India!",
    },
  },
  {
    id: "his-12",
    category: "history",
    difficulty: "hard",
    prompt: {
      id: "Perjanjian tahun 1494 apakah yang membagi wilayah penjelajahan dunia di luar Eropa antara Portugis dan Spanyol?",
      en: "Which 1494 treaty drew a meridian dividing newly charted lands outside Europe between Portugal and Spain?",
    },
    options: {
      id: ["Perjanjian Westphalia", "Perjanjian Utrecht", "Perjanjian Giyanti", "Perjanjian Tordesillas"],
      en: ["Peace of Westphalia", "Treaty of Utrecht", "Treaty of Giyanti", "Treaty of Tordesillas"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Kelanjutannya di belahan timur adalah Perjanjian Zaragoza (1529) yang menarik garis batas di dekat Kepulauan Maluku.",
      en: "Its Pacific counterpart, the 1529 Treaty of Zaragoza, drew the eastern demarcation line right beside Indonesia's Maluku Spice Islands.",
    },
  },

  // ============================================================================
  // MOVIES (12: 4 easy, 4 medium, 4 hard)
  // ============================================================================
  {
    id: "mov-01",
    category: "movies",
    difficulty: "easy",
    prompt: {
      id: "Film Korea Selatan tahun 2019 manakah yang menjadi film berbahasa non-Inggris pertama pemenang Film Terbaik Oscar?",
      en: "Which 2019 South Korean thriller became the first non-English-language film to win the Academy Award for Best Picture?",
    },
    options: {
      id: ["Oldboy", "Parasite", "Burning", "Minari"],
      en: ["Oldboy", "Parasite", "Burning", "Minari"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Disutradarai Bong Joon-ho, 'Parasite' memborong empat piala Oscar termasuk Film Terbaik dan Sutradara Terbaik.",
      en: "Directed by Bong Joon-ho, 'Parasite' won four Oscars in one night including Best Picture, Best Director, and Original Screenplay.",
    },
  },
  {
    id: "mov-02",
    category: "movies",
    difficulty: "easy",
    prompt: {
      id: "Film animasi Studio Ghibli manakah yang mengisahkan petualangan Chihiro di pemandian dunia roh?",
      en: "Which Studio Ghibli animated film follows young Chihiro working inside a spirit-world bathhouse?",
    },
    options: {
      id: ["Spirited Away", "My Neighbor Totoro", "Howl's Moving Castle", "Princess Mononoke"],
      en: ["Spirited Away", "My Neighbor Totoro", "Howl's Moving Castle", "Princess Mononoke"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Salah satu adegan paling ikonik karya Hayao Miyazaki ini adalah perjalanan kereta hening yang melintasi rel di atas hamparan air.",
      en: "One of Hayao Miyazaki's most beloved sequences in 'Spirited Away' is Chihiro's quiet sea-railway ride across submerged tracks.",
    },
  },
  {
    id: "mov-03",
    category: "movies",
    difficulty: "easy",
    prompt: {
      id: "Dalam film 'The Matrix' (1999), pil warna apa yang dipilih Neo untuk terbangun ke dunia nyata?",
      en: "In 'The Matrix' (1999), which color pill does Neo swallow to wake up from the simulated world?",
    },
    options: {
      id: ["Pil biru", "Pil hijau", "Pil merah", "Pil emas"],
      en: ["Blue pill", "Green pill", "Red pill", "Gold pill"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Klimaks pertarungan Neo melawan Agen Smith juga berlangsung seru di peron stasiun kereta bawah tanah!",
      en: "Neo's pivotal showdown against Agent Smith later plays out right on an underground subway station platform!",
    },
  },
  {
    id: "mov-04",
    category: "movies",
    difficulty: "easy",
    prompt: {
      id: "Siapakah sutradara di balik film 'Inception', 'Interstellar', dan 'Oppenheimer'?",
      en: "Which filmmaker directed 'Inception', 'Interstellar', and 'Oppenheimer'?",
    },
    options: {
      id: ["Denis Villeneuve", "Ridley Scott", "David Fincher", "Christopher Nolan"],
      en: ["Denis Villeneuve", "Ridley Scott", "David Fincher", "Christopher Nolan"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Christopher Nolan terkenal mengutamakan efek praktikal di lokasi nyata, pita film seluloid IMAX 70mm, dan struktur waktu berlapis.",
      en: "Christopher Nolan is known for practical in-camera stunts, large-format IMAX 70mm film, and intricate time-bending narratives.",
    },
  },
  {
    id: "mov-05",
    category: "movies",
    difficulty: "medium",
    prompt: {
      id: "Film aksi-horor Korea tahun 2016 manakah yang berlatar penumpang terjebak di kereta cepat KTX saat wabah zombi?",
      en: "Which 2016 South Korean action-horror hit traps commuters aboard a speeding KTX bullet train during a zombie outbreak?",
    },
    options: {
      id: ["Train to Busan", "The Host", "Peninsula", "Alive"],
      en: ["Train to Busan", "The Host", "Peninsula", "Alive"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Disutradarai Yeon Sang-ho, hampir seluruh ketegangan film ini berlangsung di dalam gerbong KTX rute Seoul menuju Busan.",
      en: "Directed by Yeon Sang-ho, almost the entire thriller unfolds inside claustrophobic KTX rail carriages racing from Seoul to Busan.",
    },
  },
  {
    id: "mov-06",
    category: "movies",
    difficulty: "medium",
    prompt: {
      id: "Film aksi bela diri Indonesia tahun 2011 arahan Gareth Evans manakah yang melambungkan Iko Uwais ke panggung dunia?",
      en: "Which 2011 Indonesian martial-arts thriller directed by Gareth Evans launched Iko Uwais onto the international stage?",
    },
    options: {
      id: ["Merantau", "The Night Comes for Us", "The Raid", "Headshot"],
      en: ["Merantau", "The Night Comes for Us", "The Raid", "Headshot"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Tayang perdana di Festival Film Toronto, 'The Raid' mempopulerkan koreografi Pencak Silat ke perfilman aksi Hollywood.",
      en: "Premiering to raves at Toronto's Midnight Madness, 'The Raid' brought lightning-fast Indonesian Pencak Silat choreography to global cinema.",
    },
  },
  {
    id: "mov-07",
    category: "movies",
    difficulty: "medium",
    prompt: {
      id: "Dalam film pemenang Oscar 'Everything Everywhere All at Once' (2022), usaha apa yang dikelola keluarga Evelyn Wang?",
      en: "In 'Everything Everywhere All at Once' (2022), what everyday small business do Evelyn and Waymond Wang run?",
    },
    options: {
      id: ["Toko roti", "Binatu koin (laundromat)", "Bengkel sepeda", "Minimarket stasiun"],
      en: ["A bakery", "A coin laundromat", "A bicycle repair shop", "A station convenience store"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Lewat peran Evelyn, Michelle Yeoh mencetak sejarah sebagai aktris Asia pertama peraih Piala Oscar Pemeran Utama Wanita Terbaik.",
      en: "For playing Evelyn, Michelle Yeoh made history as the first Asian woman to win the Academy Award for Best Actress.",
    },
  },
  {
    id: "mov-08",
    category: "movies",
    difficulty: "medium",
    prompt: {
      id: "Komponis legendaris manakah yang menggubah musik tema ikonik 'Star Wars', 'Jurassic Park', dan 'Indiana Jones'?",
      en: "Which legendary film composer wrote the iconic themes for 'Star Wars', 'Jurassic Park', and 'Indiana Jones'?",
    },
    options: {
      id: ["Hans Zimmer", "Ennio Morricone", "Howard Shore", "John Williams"],
      en: ["Hans Zimmer", "Ennio Morricone", "Howard Shore", "John Williams"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Dengan lebih dari 50 nominasi Academy Award, John Williams adalah tokoh hidup dengan nominasi Oscar terbanyak sepanjang sejarah.",
      en: "With more than 50 Academy Award nominations, John Williams holds more Oscar nods than any other living person.",
    },
  },
  {
    id: "mov-09",
    category: "movies",
    difficulty: "hard",
    prompt: {
      id: "Dalam kisah misteri kereta 'Murder on the Orient Express', detektif Hercule Poirot menaiki kereta malam yang berangkat dari kota mana?",
      en: "In Agatha Christie's 'Murder on the Orient Express', detective Hercule Poirot boards the snowbound luxury train departing which city?",
    },
    options: {
      id: ["Wina", "Istanbul", "Venesia", "Bukares"],
      en: ["Vienna", "Istanbul", "Venice", "Bucharest"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Agatha Christie menulis sebagian novel tahun 1934 itu di Kamar 411 Hotel Pera Palace, Istanbul—tempat menginap penumpang Orient Express.",
      en: "Agatha Christie wrote parts of the 1934 mystery in Room 411 of Istanbul's Pera Palace Hotel, built specifically for Orient Express travelers.",
    },
  },
  {
    id: "mov-10",
    category: "movies",
    difficulty: "hard",
    prompt: {
      id: "Film animasi layar lebar Indonesia tahun 2025 arahan Ryan Adriandhy manakah yang mencetak rekor lebih dari 10 juta penonton?",
      en: "Which 2025 Indonesian animated feature directed by Ryan Adriandhy broke box-office records with over 10 million admissions?",
    },
    options: {
      id: ["Jumbo", "Nussa", "Si Juki The Movie", "Battle of Surabaya"],
      en: ["Jumbo", "Nussa", "Si Juki The Movie", "Battle of Surabaya"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Digarap selama lima tahun oleh lebih dari 400 kreator tanah air, 'Jumbo' menjadi film animasi Asia Tenggara terlaris sepanjang masa.",
      en: "Crafted over five years by 400+ Indonesian artists at Visinema Studios, 'Jumbo' became Southeast Asia's highest-grossing animated film.",
    },
  },
  {
    id: "mov-11",
    category: "movies",
    difficulty: "hard",
    prompt: {
      id: "Dalam film fiksi ilmiah 'Snowpiercer' (2013), bagaimana kelas sosial penumpang terbagi di kereta abadi yang mengelilingi Bumi beku?",
      en: "In Bong Joon-ho's 'Snowpiercer' (2013), how is society stratified aboard the non-stop globe-circling train?",
    },
    options: {
      id: ["Dek atas vs dek bawah tanah", "Gerbong siang vs gerbong malam", "Gerbong ekor belakang vs gerbong depan", "Gerbong ganjil vs gerbong genap"],
      en: ["Upper deck vs. lower deck", "Day carriages vs. night carriages", "Tail section vs. front cars", "Odd cars vs. even cars"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Diadaptasi dari komik Prancis 'Le Transperceneige', penumpang miskin berdesakan di gerbong ekor sementara kaum elit dekat Mesin Abadi di depan.",
      en: "Adapted from the French graphic novel 'Le Transperceneige', tail-section riders revolt forward car-by-car toward the Eternal Engine.",
    },
  },
  {
    id: "mov-12",
    category: "movies",
    difficulty: "hard",
    prompt: {
      id: "Mahakarya tahun 1954 arahan Akira Kurosawa manakah yang diadaptasi menjadi film koboi 'The Magnificent Seven'?",
      en: "Which 1954 Akira Kurosawa epic was directly remade as the Hollywood Western 'The Magnificent Seven'?",
    },
    options: {
      id: ["Rashomon", "Yojimbo", "Ran", "Seven Samurai"],
      en: ["Rashomon", "Yojimbo", "Ran", "Seven Samurai"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Kurosawa memelopori teknik multi-kamera lensa tele dan perakitan tim pahlawan di 'Seven Samurai' yang ditiru sinema modern hingga kini.",
      en: "Kurosawa pioneered multi-camera telephoto action coverage and the 'assembling a team' trope in 'Seven Samurai', reshaping modern blockbusters.",
    },
  },

  // ============================================================================
  // POP CULTURE ID (60: 20 easy, 20 medium, 20 hard — 30 Classic + 30 Gen Z)
  // ============================================================================
  {
    id: "id-pop-01",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Film Indonesia mana yang menjadi film terlaris sepanjang masa per awal 2026 dengan lebih dari 11 juta penonton?",
      en: "Which Indonesian film became the highest-grossing local movie of all time as of early 2026 with over 11 million admissions?",
    },
    options: {
      id: ["KKN di Desa Penari", "Jumbo", "Agak Laen: Menyala Pantiku!", "Agak Laen (2024)"],
      en: ["KKN di Desa Penari", "Jumbo", "Agak Laen: Menyala Pantiku!", "Agak Laen (2024)"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Agak Laen: Menyala Pantiku! (2025) arahan Muhadkly Acho mencatat 11.000.866 penonton (turun layar 8 April 2026), melampaui Jumbo (10.233.002) dan KKN di Desa Penari (10.061.033).",
      en: "Agak Laen: Menyala Pantiku! (2025), directed by Muhadkly Acho, drew 11,000,866 admissions through April 8, 2026, surpassing Jumbo (10,233,002) and KKN di Desa Penari (10,061,033).",
    },
  },
  {
    id: "id-pop-02",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Siapa nama tokoh utama anak laki-laki dalam film animasi Indonesia Jumbo (2025)?",
      en: "What is the name of the main boy protagonist in the 2025 Indonesian animated film Jumbo?",
    },
    options: {
      id: ["Don", "Nurman", "Atta", "Acil"],
      en: ["Don", "Nurman", "Atta", "Acil"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Don disuarakan oleh Prince Poetiray. Film garapan Ryan Adriandhy ini juga menggeser Frozen 2 sebagai film animasi terlaris di Indonesia.",
      en: "Don is voiced by Prince Poetiray. Directed by Ryan Adriandhy, Jumbo also surpassed Frozen 2 as the highest-grossing animated film in Indonesia.",
    },
  },
  {
    id: "id-pop-03",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Dari kota mana grup musik legendaris Sheila on 7 berasal?",
      en: "Which Indonesian city is the legendary rock band Sheila on 7 from?",
    },
    options: {
      id: ["Bandung", "Surabaya", "Semarang", "Yogyakarta"],
      en: ["Bandung", "Surabaya", "Semarang", "Yogyakarta"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Sheila on 7 berdiri pada 6 Mei 1996 di Yogyakarta oleh lima pelajar SMA dan merilis album debut self-titled pada Maret 1999.",
      en: "Sheila on 7 was formed on May 6, 1996 in Yogyakarta by five high school students and released their self-titled debut album in March 1999.",
    },
  },
  {
    id: "id-pop-04",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Grup lawak legendaris Warkop (sebelum populer sebagai Warkop DKI) mengawali kariernya dari stasiun radio mana?",
      en: "From which radio station did the legendary comedy group Warkop (later Warkop DKI) get its start?",
    },
    options: {
      id: ["Radio Mustang", "Radio Prambors", "Radio Elshinta", "Radio Sonora"],
      en: ["Radio Mustang", "Radio Prambors", "Radio Elshinta", "Radio Sonora"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Berawal pada 1973 lewat acara \"Obrolan Santai di Warung Kopi\" di Radio Prambors, cikal bakal Warkop pun lahir bersama Dono, Kasino, dan Indro.",
      en: "Starting in 1973 with the Radio Prambors show \"Obrolan Santai di Warung Kopi,\" Warkop became an enduring icon with Dono, Kasino, and Indro.",
    },
  },
  {
    id: "id-pop-05",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Apa lanjutan slogan iklan ikonik Teh Botol Sosro sejak 2003: \"Apapun makanannya...\"?",
      en: "Complete the iconic Teh Botol Sosro tagline introduced in 2003: \"Apapun makanannya...\" (Whatever the meal...)",
    },
    options: {
      id: ["...segarnya Teh Botol Sosro", "...pilihan utama Teh Botol Sosro", "...minumnya Teh Botol Sosro", "...enaknya Teh Botol Sosro"],
      en: ["...refresh with Teh Botol Sosro", "...choose Teh Botol Sosro", "...drink Teh Botol Sosro", "...enjoy Teh Botol Sosro"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Sebelum slogan \"Apapun makanannya, minumnya Teh Botol Sosro\", produk yang mulai dijual dalam kemasan botol sejak 1969 ini memakai slogan \"Pelepas Dahaga Asli\" (1974–1990).",
      en: "First sold in bottles in 1969, Teh Botol Sosro previously used the slogan \"Pelepas Dahaga Asli\" (1974–1990) before adopting its famous 2003 tagline.",
    },
  },
  {
    id: "id-pop-06",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Dalam sitkom Bajaj Bajuri (2002–2007), siapa nama karakter istri Bajuri yang diperankan Rieke Diah Pitaloka?",
      en: "In the sitcom Bajaj Bajuri (2002–2007), what was the name of Bajuri's wife played by Rieke Diah Pitaloka?",
    },
    options: {
      id: ["Emak Eti", "Oneng", "Mpok Minah", "Debby"],
      en: ["Emak Eti", "Oneng", "Mpok Minah", "Debby"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Bajaj Bajuri tayang perdana 7 Mei 2002 di Trans TV selama 7 musim (679 episode) dengan Mat Solar sebagai Bajuri dan Nani Wijaya sebagai Emak.",
      en: "Bajaj Bajuri premiered on May 7, 2002 on Trans TV and ran for 7 seasons (679 episodes), starring Mat Solar as Bajuri and Nani Wijaya as Emak.",
    },
  },
  {
    id: "id-pop-07",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Julukan apa yang diberikan penggemar lintas generasi kepada mendiang maestro campursari Didi Kempot?",
      en: "What nickname did cross-generational fans give the late campursari maestro Didi Kempot?",
    },
    options: {
      id: ["The King of Campursari", "The Godfather of Broken Heart", "Pangeran Ambyar Nusantara", "Maestro Cinta Solo"],
      en: ["The King of Campursari", "The Godfather of Broken Heart", "Prince of Heartbreak", "Solo Love Maestro"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Penyanyi asal Surakarta (Solo) ini punya komunitas penggemar bernama Sobat Ambyar dan juga dijuluki \"Bapak Patah Hati Nasional\".",
      en: "Hailing from Surakarta (Solo), Didi Kempot built a devoted fanbase known as Sobat Ambyar and was also dubbed \"Bapak Patah Hati Nasional.\"",
    },
  },
  {
    id: "id-pop-08",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Novel karya Andrea Hirata dan film Laskar Pelangi (2008) berlatar di pulau mana?",
      en: "On which Indonesian island are Andrea Hirata's novel and the 2008 film Laskar Pelangi set?",
    },
    options: {
      id: ["Pulau Bangka", "Pulau Lombok", "Pulau Belitung", "Pulau Bintan"],
      en: ["Bangka Island", "Lombok Island", "Belitung Island", "Bintan Island"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Film Laskar Pelangi disutradarai Riri Riza dan diproduksi Miles Films bersama Mizan Productions dan SinemArt, mencatat lebih dari 4,7 juta penonton.",
      en: "Directed by Riri Riza and produced by Miles Films, Mizan Productions, and SinemArt, Laskar Pelangi drew over 4.7 million cinema admissions.",
    },
  },
  {
    id: "id-pop-09",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Kendaraan klasik ikonik apa yang selalu muncul dalam sinetron Si Doel Anak Sekolahan?",
      en: "Which iconic vintage vehicle became a signature symbol of the TV drama Si Doel Anak Sekolahan?",
    },
    options: {
      id: ["Bajaj oranye", "Bemo hijau", "Metromini merah", "Oplet biru"],
      en: ["Orange bajaj", "Green bemo", "Red Metromini", "Blue oplet"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Oplet berbasis Morris Minor 1000 Traveller itu ditemukan Rano Karno di Kramat Jati, Jakarta Timur—sebelumnya sempat dipakai jadi kandang ayam!",
      en: "The Morris Minor 1000 Traveller oplet was bought by Rano Karno in Kramat Jati, East Jakarta—it had previously been used as a chicken coop.",
    },
  },
  {
    id: "id-pop-10",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Varian rasa apa yang pertama kali diluncurkan oleh Indomie ke pasaran Indonesia?",
      en: "Which flavor was the very first Indomie instant noodle released to the Indonesian public?",
    },
    options: {
      id: ["Kaldu Ayam", "Ayam Bawang", "Kari Ayam", "Soto Mie"],
      en: ["Chicken Broth (Kaldu Ayam)", "Onion Chicken (Ayam Bawang)", "Chicken Curry (Kari Ayam)", "Soto Mie"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Rasa Kaldu Ayam jadi varian pembuka Indomie sebelum varian Kari Ayam (1982) dan Mi Goreng kering menyusul. Peracik bumbunya yang legendaris adalah mendiang Nunuk Nuraini.",
      en: "Kaldu Ayam kicked off Indomie before Chicken Curry (1982) and dry Mi Goreng followed. Its beloved seasoning blends were formulated by the late Nunuk Nuraini.",
    },
  },
  {
    id: "id-pop-11",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Pasangan musisi suami-istri siapa yang menggarap album soundtrack ikonik film Ada Apa dengan Cinta? (2002)?",
      en: "Which husband-and-wife music duo composed the iconic soundtrack album for Ada Apa dengan Cinta? (2002)?",
    },
    options: {
      id: ["Erwin Gutawa & Gita Gutawa", "Melly Goeslaw & Anto Hoed", "Addie MS & Memes", "Indra Lesmana & Sophia Latjuba"],
      en: ["Erwin Gutawa & Gita Gutawa", "Melly Goeslaw & Anto Hoed", "Addie MS & Memes", "Indra Lesmana & Sophia Latjuba"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Ini adalah proyek soundtrack film pertama Melly Goeslaw dan Anto Hoed, yang terjual sekitar 700.000 kopi dan melahirkan julukan \"Ratu Soundtrack\" bagi Melly.",
      en: "This was Melly Goeslaw and Anto Hoed's first film soundtrack project; it sold around 700,000 copies and earned Melly the nickname \"Queen of Soundtracks.\"",
    },
  },
  {
    id: "id-pop-12",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Pada tahun berapa mantan personel Peterpan resmi mengumumkan nama baru band mereka, NOAH?",
      en: "In what year did the former members of Peterpan officially announce their new band name, NOAH?",
    },
    options: {
      id: ["2009", "2010", "2012", "2014"],
      en: ["2009", "2010", "2012", "2014"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Nama NOAH diumumkan lewat konferensi pers pada 2 Agustus 2012, lalu esok harinya singel \"Separuh Aku\" diputar serentak di 200 radio.",
      en: "NOAH was unveiled at a press conference on August 2, 2012, followed the next day by \"Separuh Aku\" premiering simultaneously across 200 radio stations.",
    },
  },
  {
    id: "id-pop-13",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Apa makna angka \"19\" pada nama band rock asal Surabaya, Dewa 19?",
      en: "What does the number \"19\" represent in the name of Surabaya rock band Dewa 19?",
    },
    options: {
      id: ["Jumlah lagu di album perdana", "Nomor studio rekaman pertama di Surabaya", "Tanggal berdirinya band", "Rata-rata usia personel saat album debut rilis"],
      en: ["Number of tracks on their debut album", "Their first recording studio number", "The date the band formed", "Average age of members when their debut album dropped"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Album perdana mereka tahun 1992 diberi judul \"19\" karena saat itu rata-rata usia personelnya 19 tahun. Di era Bintang Lima (2000), angka 19 sempat dilepas.",
      en: "Their 1992 debut album was titled \"19\" after the members' average age at the time. During the Bintang Lima (2000) era, they briefly dropped the number.",
    },
  },
  {
    id: "id-pop-14",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Siapa sutradara Pengabdi Setan (2017) yang menciptakan properti ikonik lonceng milik Ibu?",
      en: "Who directed Pengabdi Setan (2017) and introduced the iconic bell prop used by Ibu?",
    },
    options: {
      id: ["Joko Anwar", "Kimo Stamboel", "Awi Suryadi", "Rizal Mantovani"],
      en: ["Joko Anwar", "Kimo Stamboel", "Awi Suryadi", "Rizal Mantovani"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Uniknya, versi asli Pengabdi Setan (1980) arahan Sisworo Gautama Putra sama sekali tidak memakai properti lonceng—Joko terinspirasi dari kenangan masa kecilnya merawat nenek.",
      en: "Surprisingly, the 1980 original directed by Sisworo Gautama Putra had no bell prop at all—Joko Anwar was inspired by caring for his grandmother.",
    },
  },
  {
    id: "id-pop-15",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Lukisan karya Raden Saleh apa yang menjadi sasaran pencurian komplotan anak muda dalam film Mencuri Raden Saleh (2022)?",
      en: "Which Raden Saleh painting is the heist target in the 2022 film Mencuri Raden Saleh?",
    },
    options: {
      id: ["Berburu Banteng", "Penangkapan Pangeran Diponegoro", "Perkelahian dengan Singa", "Letusan Gunung Merapi"],
      en: ["Wild Bull Hunt", "The Arrest of Prince Diponegoro", "A Fight with a Lion", "Eruption of Mount Merapi"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Lukisan asli bergaya romantisisme tersebut diselesaikan Raden Saleh pada 1857 dan dikembalikan Kerajaan Belanda ke Indonesia pada akhir 1970-an.",
      en: "Raden Saleh completed the romanticist masterpiece in 1857, and the Dutch government returned it to Indonesia in the late 1970s.",
    },
  },
  {
    id: "id-pop-16",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Di jalan mana markas legendaris sekaligus studio band Slank berada di Jakarta Selatan?",
      en: "On which street in South Jakarta is the legendary headquarters and studio of rock band Slank located?",
    },
    options: {
      id: ["Jalan Kemang Raya", "Jalan Cikini Raya", "Jalan Potlot", "Jalan Tebet Barat"],
      en: ["Kemang Raya Street", "Cikini Raya Street", "Potlot Street", "Tebet Barat Street"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Markas di Jalan Potlot 3 No. 14, Duren Tiga ini dulunya bekas sekolah milik Bunda Iffet dan berkembang jadi titik kumpul penting banyak musisi rock Indonesia.",
      en: "Located at Jalan Potlot 3 No. 14 in Duren Tiga, the former school building owned by Bunda Iffet became a central hub for Indonesian rock musicians.",
    },
  },
  {
    id: "id-pop-17",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Pada tahun berapa Payung Teduh merilis singel hits \"Akad\"?",
      en: "In what year did Payung Teduh release their breakout wedding-season hit \"Akad\"?",
    },
    options: {
      id: ["2015", "2016", "2017", "2018"],
      en: ["2015", "2016", "2017", "2018"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Dirilis pada Juni 2017 sebagai singel pertama album \"Ruang Tunggu\", lagu \"Akad\" memenangkan AMI Awards 2017 untuk Karya Produksi Alternatif Terbaik.",
      en: "Released in June 2017 as the lead single from \"Ruang Tunggu,\" \"Akad\" won Best Alternative Production Work at the 2017 AMI Awards.",
    },
  },
  {
    id: "id-pop-18",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Apa judul album studio perdana Hindia (Daniel Baskara Putra) yang dirilis pada 2019?",
      en: "What is the title of Hindia's (Daniel Baskara Putra) debut studio album released in 2019?",
    },
    options: {
      id: ["Lagipula Hidup Akan Berakhir", "Menari dengan Bayangan", "Berbahaya", "Secukupnya"],
      en: ["Lagipula Hidup Akan Berakhir", "Menari dengan Bayangan", "Berbahaya", "Secukupnya"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Rilis 29 November 2019 lewat label Sun Eater, album ini memuat 15 trek termasuk \"Evaluasi\", \"Secukupnya\", dan \"Rumah Ke Rumah\".",
      en: "Dropped on November 29, 2019 under Sun Eater, the 15-track album features staples like \"Evaluasi,\" \"Secukupnya,\" and \"Rumah Ke Rumah.\"",
    },
  },
  {
    id: "id-pop-19",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Apa judul lagu kolaborasi ikonik antara Raisa dan Isyana Sarasvati yang dirilis tahun 2017?",
      en: "What is the title of the iconic 2017 collaboration song between Raisa and Isyana Sarasvati?",
    },
    options: {
      id: ["Tetap Dalam Jiwa", "Bahasa Kalbu", "Mimpi", "Anganku Anganmu"],
      en: ["Tetap Dalam Jiwa", "Bahasa Kalbu", "Mimpi", "Anganku Anganmu"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Lagu bertema saling mendukung sesama perempuan ini direkam di Swedia, diproduseri Ollipop, dan menjadi singel pembuka album Paradox milik Isyana.",
      en: "Recorded in Sweden and produced by Ollipop, this empowering anthem was released as the lead single from Isyana's album Paradox.",
    },
  },
  {
    id: "id-pop-20",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Kapan jalur pertama MRT Jakarta (Lebak Bulus–Bundaran HI) resmi dioperasikan?",
      en: "When did the first line of MRT Jakarta (Lebak Bulus–Bundaran HI) officially open for operation?",
    },
    options: {
      id: ["24 Maret 2019", "17 Agustus 2018", "15 Januari 2020", "1 Mei 2017"],
      en: ["March 24, 2019", "August 17, 2018", "January 15, 2020", "May 1, 2017"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Jalur sepanjang 15,7 km dengan 13 stasiun ini (7 layang, 6 bawah tanah) mulai beroperasi komersial bertarif pada 1 April 2019.",
      en: "Spanning 15.7 km with 13 stations (7 elevated, 6 underground), the line began commercial paid service on April 1, 2019.",
    },
  },
  {
    id: "id-pop-21",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Dari kota mana pelopor indie-pop Indonesia era 90-an, Pure Saturday, berasal?",
      en: "From which city did 90s Indonesian indie-pop pioneers Pure Saturday originate?",
    },
    options: {
      id: ["Jakarta", "Bandung", "Yogyakarta", "Malang"],
      en: ["Jakarta", "Bandung", "Yogyakarta", "Malang"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Album debut Pure Saturday (1996) yang memuat \"Kosong\" awalnya hanya diedarkan 5.000 kopi lewat majalah Hai dan masuk daftar 150 Album Indonesia Terbaik Rolling Stone Indonesia.",
      en: "Pure Saturday's 1996 debut featuring \"Kosong\" initially circulated as 5,000 copies via Hai magazine and made Rolling Stone Indonesia's top 150 albums list.",
    },
  },
  {
    id: "id-pop-22",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Label rekaman mana yang merilis album studio perdana band indie rock Jakarta The Adams pada 2005?",
      en: "Which record label released the 2005 self-titled debut album by Jakarta indie rock band The Adams?",
    },
    options: {
      id: ["Demajors", "Sun Eater", "Aksara Records", "Aquarius Musikindo"],
      en: ["Demajors", "Sun Eater", "Aksara Records", "Aquarius Musikindo"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Album tersebut dirilis 12 Juni 2005 dan memuat lagu ikonik \"Konservatif\", yang liriknya ditulis oleh Jimi Multhazam.",
      en: "Released on June 12, 2005, the album features their anthem \"Konservatif,\" with lyrics penned by Jimi Multhazam.",
    },
  },
  {
    id: "id-pop-23",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Label independen mana yang mendistribusikan album debut self-titled Efek Rumah Kaca (2007)?",
      en: "Which independent label distributed Efek Rumah Kaca's self-titled 2007 debut album?",
    },
    options: {
      id: ["Paviliun Records", "Lil'fish Records", "FastForward Records", "Parara Records"],
      en: ["Paviliun Records", "Lil'fish Records", "FastForward Records", "Parara Records"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Dirilis 5 Desember 2007, album ini memuat lagu-lagu seperti \"Jatuh Cinta Itu Biasa Saja\", \"Cinta Melulu\", dan \"Di Udara\".",
      en: "Released on December 5, 2007, the landmark record includes tracks such as \"Jatuh Cinta Itu Biasa Saja,\" \"Cinta Melulu,\" and \"Di Udara.\"",
    },
  },
  {
    id: "id-pop-24",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Siapa komikus pencipta karakter superhero Gundala Putra Petir yang pertama terbit pada 1969?",
      en: "Which comic artist created the Indonesian superhero Gundala Putra Petir in 1969?",
    },
    options: {
      id: ["R.A. Kosasih", "Widodo Nur Slamet (Wid NS)", "Ganes TH", "Harya Suraminata (Hasmi)"],
      en: ["R.A. Kosasih", "Widodo Nur Slamet (Wid NS)", "Ganes TH", "Harya Suraminata (Hasmi)"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Nama Gundala berasal dari kata Jawa \"gundolo\" (petir). Hasmi memadukan legenda Ki Ageng Selo dengan inspirasi superhero klasik saat menciptakan Sancaka.",
      en: "Named after the Javanese word \"gundolo\" (lightning), Gundala blends the legend of Ki Ageng Selo with classic superhero motifs.",
    },
  },
  {
    id: "id-pop-25",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Siapa pencipta serial boneka legendaris Si Unyil yang pertama tayang di TVRI pada 1981?",
      en: "Who created the classic Indonesian puppet series Si Unyil, which premiered on TVRI in 1981?",
    },
    options: {
      id: ["Arswendo Atmowiloto", "Drs. Suyadi (Pak Raden)", "Rano Karno", "Deddy Mizwar"],
      en: ["Arswendo Atmowiloto", "Drs. Suyadi (Pak Raden)", "Rano Karno", "Deddy Mizwar"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Diproduksi PPFN dan tayang perdana 5 April 1981 di TVRI, Drs. Suyadi tidak hanya mencipta tetapi juga mengisi suara tokoh pemarah berkumis tebal Pak Raden.",
      en: "Produced by PPFN and debuting on April 5, 1981 on TVRI, Drs. Suyadi also voiced the famously grumpy, mustachioed character Pak Raden.",
    },
  },
  {
    id: "id-pop-26",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Pada tahun berapa Majalah anak-anak Bobo pertama kali terbit di Indonesia?",
      en: "In what year was the Indonesian edition of children's magazine Bobo first published?",
    },
    options: {
      id: ["1968", "1973", "1979", "1983"],
      en: ["1968", "1973", "1979", "1983"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Majalah Bobo edisi Indonesia terbit perdana 14 April 1973 atas prakarsa P.K. Ojong dan Jakob Oetama, mengadaptasi karakter kelinci biru asal Belanda (terbit sejak 1968).",
      en: "First printed on April 14, 1973 by Kompas Gramedia founders P.K. Ojong and Jakob Oetama, it adapted the blue rabbit character that debuted in the Netherlands in 1968.",
    },
  },
  {
    id: "id-pop-27",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Iklan stasiun TV ikonik \"RCTI Oke\" yang menampilkan ibu pedagang mengacungkan jempol diambil di pasar terapung kota mana?",
      en: "The iconic \"RCTI Oke\" TV ident featuring a woman giving a thumbs-up from a boat was filmed at a floating market in which city?",
    },
    options: {
      id: ["Pontianak", "Palembang", "Banjarmasin", "Samarinda"],
      en: ["Pontianak", "Palembang", "Banjarmasin", "Samarinda"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Sosok tersebut adalah almarhumah Hj. Noor Parida (Acil Ida), pedagang di Pasar Terapung Kuin, Banjarmasin, dalam iklan yang tayang perdana tahun 1995.",
      en: "The beloved figure was the late Hj. Noor Parida (Acil Ida), a vendor at Banjarmasin's Kuin Floating Market, in an ident that premiered in 1995.",
    },
  },
  {
    id: "id-pop-28",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Siapa pencipta lagu \"Lilin-Lilin Kecil\" yang melambungkan nama Chrisye pada LCLR Prambors 1977?",
      en: "Who wrote the timeless song \"Lilin-Lilin Kecil,\" performed by Chrisye for Prambors' 1977 Youth Songwriting Competition?",
    },
    options: {
      id: ["Jockie Soerjoprajogo", "Eros Djarot", "Guruh Soekarnoputra", "James F. Sundah"],
      en: ["Jockie Soerjoprajogo", "Eros Djarot", "Guruh Soekarnoputra", "James F. Sundah"],
    },
    correctIndex: 3,
    stationNote: {
      id: "James F. Sundah menulis melodinya bersama lirik dibantu adiknya Linda, sementara Jockie Soerjoprajogo mengaransemen musiknya. Lagu ini menempati posisi #13 lagu Indonesia terbaik versi Rolling Stone Indonesia.",
      en: "James F. Sundah composed the melody with lyrics assisted by his sister Linda, while Jockie Soerjoprajogo arranged the music. It ranked #13 on Rolling Stone Indonesia's all-time list.",
    },
  },
  {
    id: "id-pop-29",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Tanggal berapa TransJakarta Koridor 1 (Blok M–Kota) resmi mulai beroperasi?",
      en: "On what date did TransJakarta Corridor 1 (Blok M–Kota) officially begin operating?",
    },
    options: {
      id: ["15 Januari 2004", "1 Juni 2006", "20 Mei 2003", "10 November 2005"],
      en: ["January 15, 2004", "June 1, 2006", "May 20, 2003", "November 10, 2005"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Koridor berwarna merah ini awalnya membentang sekitar 12,5 km dan menjadi jalur BRT pertama di Jakarta, lalu mulai beroperasi 24 jam sejak 1 Juni 2014.",
      en: "This red-coded line originally stretched roughly 12.5 km as Jakarta's pioneering BRT corridor and switched to 24-hour service on June 1, 2014.",
    },
  },
  {
    id: "id-pop-30",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Berapa jumlah pengemudi ojek saat Gojek pertama kali berdiri lewat sistem call center telepon pada 2010?",
      en: "How many motorcycle taxi drivers did Gojek start with when it launched as a phone call center in 2010?",
    },
    options: {
      id: ["5 pengemudi", "10 pengemudi", "20 pengemudi", "50 pengemudi"],
      en: ["5 drivers", "10 drivers", "20 drivers", "50 drivers"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Bermodal 1 call center manual dan 20 pengemudi (diresmikan 13 Oktober 2010), Gojek meluncurkan aplikasi Android/iOS pada 7 Januari 2015 sebelum jadi unicorn pertama Indonesia pada 2016.",
      en: "Starting on October 13, 2010 with 1 manual call center and 20 drivers, Gojek launched its Android/iOS app on January 7, 2015 and became Indonesia's first unicorn in 2016.",
    },
  },
  {
    id: "id-pop-31",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Siapa saja tiga personel utama podcast tongkrongan Grind Boys yang identik dengan salam #SEKUT?",
      en: "Who are the three main hosts of the hangout podcast Grind Boys, known for the sign-off #SEKUT?",
    },
    options: {
      id: ["Gofar Hilman, Rico Lubis, dan Wancoy", "Gofar Hilman, Arie Kriting, dan Boris Bokir", "Rico Lubis, Desta, dan Vincent", "Gofar Hilman, Praz Teguh, dan Oza Rangkuti"],
      en: ["Gofar Hilman, Rico Lubis, and Wancoy", "Gofar Hilman, Arie Kriting, and Boris Bokir", "Rico Lubis, Desta, and Vincent", "Gofar Hilman, Praz Teguh, and Oza Rangkuti"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Grind Boys rutin tayang di kanal YouTube Gofar Hilman dan pada 2026 sudah melampaui episode 297.",
      en: "Grind Boys airs regularly on Gofar Hilman's YouTube channel and surpassed episode 297 in 2026.",
    },
  },
  {
    id: "id-pop-32",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Siapa kreator konten sekaligus pendiri dan CEO promotor olahraga tarung Byon Combat?",
      en: "Which content creator founded and serves as CEO of combat sports promotion Byon Combat?",
    },
    options: {
      id: ["Paris Pernandes", "Jekson Karmela (Kkajhe)", "Yoshua Marcellos (Celloszxz)", "Aziz Calim"],
      en: ["Paris Pernandes", "Jekson Karmela (Kkajhe)", "Yoshua Marcellos (Celloszxz)", "Aziz Calim"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Yoshua Marcellos alias Celloszxz meluncurkan Byon Combat Showbiz Vol. 1 pada 14 Juni 2023 dan mengembangkannya hingga ekspansi regional Asia.",
      en: "Yoshua Marcellos, known as Celloszxz, launched Byon Combat Showbiz Vol. 1 on June 14, 2023 and scaled it across Southeast Asia.",
    },
  },
  {
    id: "id-pop-33",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Program live streaming maraton (subathon) viral Marapthon diprakarsai oleh siapa bersama grup AAA Clan?",
      en: "Who spearheaded the viral marathon livestream (subathon) series Marapthon alongside AAA Clan?",
    },
    options: {
      id: ["Windah Basudara", "Reza Arap (YB)", "Aldean Tegar (DEANKT)", "Mister Aloy"],
      en: ["Windah Basudara", "Reza Arap (YB)", "Aldean Tegar (DEANKT)", "Mister Aloy"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Marapthon tayang di kanal YouTube Reza Arap (Reza Oktovian) selama tiga musim dari akhir 2024 hingga Mei 2026.",
      en: "Marapthon streamed on Reza Arap's (Reza Oktovian) YouTube channel across three seasons from late 2024 to May 2026.",
    },
  },
  {
    id: "id-pop-34",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Apa julukan khas penggemar sekaligus penonton setia YouTuber gaming Windah Basudara?",
      en: "What is the signature nickname for gaming YouTuber Windah Basudara's loyal viewers?",
    },
    options: {
      id: ["Pasukan Bar-Bar", "Sobat Mabar", "Geng Adik-Adik", "Bocil Kematian"],
      en: ["Pasukan Bar-Bar", "Sobat Mabar", "Geng Adik-Adik", "Bocil Kematian"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Windah Basudara juga terkenal dengan sapaan pembuka \"Halo Adik-adik\" serta siaran langsung game horor dan kasual.",
      en: "Windah Basudara is also famous for his opening greeting \"Halo Adik-adik\" and chaotic horror/casual livestreams.",
    },
  },
  {
    id: "id-pop-35",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Perpaduan genre musik apa yang dipopulerkan lagu viral \"Garam & Madu (Sakit Dadaku)\" oleh Tenxi, Naykilla, dan Jemsii?",
      en: "Which hybrid music genre was popularized by Tenxi, Naykilla, and Jemsii's viral hit \"Garam & Madu (Sakit Dadaku)\"?",
    },
    options: {
      id: ["Hipdut (Hip-hop dan Dangdut)", "Koplo-Jazz", "City Pop Sunda", "Hyper-Campursari"],
      en: ["Hipdut (Hip-hop and Dangdut)", "Koplo-Jazz", "Sundanese City Pop", "Hyper-Campursari"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Hipdut memadukan ketukan hip-hop/elektronik dengan nuansa dangdut. Lagu rilisan akhir 2024 ini menembus puncak tangga lagu Indonesia dan Malaysia.",
      en: "Hipdut blends hip-hop and electronic beats with dangdut rhythms. Released in late 2024, the track topped charts in both Indonesia and Malaysia.",
    },
  },
  {
    id: "id-pop-36",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Sebelum sukses menjadi film box office, siniar (podcast) Agak Laen digawangi oleh empat komika siapa?",
      en: "Before becoming a box-office film franchise, which four stand-up comedians hosted the Agak Laen podcast?",
    },
    options: {
      id: ["Rigen, Rispo, Hifdzi, dan Mamat", "Pandji, Ernest, Raditya, dan Ryan", "Bene Dion, Oki Rengga, Indra Jegel, dan Boris Bokir", "Surya Insomnia, Imam Darto, Omesh, dan Angga Nggok"],
      en: ["Rigen, Rispo, Hifdzi, and Mamat", "Pandji, Ernest, Raditya, and Ryan", "Bene Dion, Oki Rengga, Indra Jegel, and Boris Bokir", "Surya Insomnia, Imam Darto, Omesh, and Angga Nggok"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Keempatnya juga menulis serta membawakan lagu tema \"Agak Laen\" yang masuk nominasi Piala Citra FFI 2024.",
      en: "The quartet also wrote and performed the theme song \"Agak Laen,\" earning a 2024 Indonesian Film Festival (FFI) nomination.",
    },
  },
  {
    id: "id-pop-37",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Siapa juara Clash of Champions by Ruangguru Season 1 (2024) yang mengalahkan Axel Giovanni Hartanto di final?",
      en: "Who won Ruangguru's Clash of Champions Season 1 (2024), defeating Axel Giovanni Hartanto in the finale?",
    },
    options: {
      id: ["Xaviera Putri (KAIST)", "Shakira Amirah (UI)", "Maxwell Salvador (UNAIR)", "Sandy Kristian (NUS)"],
      en: ["Xaviera Putri (KAIST)", "Shakira Amirah (UI)", "Maxwell Salvador (UNAIR)", "Sandy Kristian (NUS)"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Shakira Amirah adalah mahasiswi Fakultas Kedokteran Universitas Indonesia yang tampil tenang di episode puncak 17 Agustus 2024.",
      en: "Shakira Amirah, a Universitas Indonesia medical student, stayed composed to claim the title in the August 17, 2024 finale.",
    },
  },
  {
    id: "id-pop-38",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Apa judul album studio perdana Bernadya yang dirilis Juni 2024 dan memecahkan rekor harian Spotify Indonesia?",
      en: "What is the title of Bernadya's June 2024 debut studio album that broke daily Spotify Indonesia streaming records?",
    },
    options: {
      id: ["Terlintas", "Untungnya, Hidup Baik-Baik Saja", "Berhenti Berharap", "Sialnya, Hidup Harus Tetap Berjalan"],
      en: ["Terlintas", "Untungnya, Hidup Baik-Baik Saja", "Berhenti Berharap", "Sialnya, Hidup Harus Tetap Berjalan"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Pada 12 Agustus 2024, album ini dan Bernadya sekaligus memecahkan dua rekor Spotify Indonesia untuk jumlah stream terbanyak dalam satu hari.",
      en: "On August 12, 2024, Bernadya and this album broke two Spotify Indonesia records simultaneously for most streams in a single day.",
    },
  },
  {
    id: "id-pop-39",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Pasangan host siapa yang identik dengan program podcast Ramadan \"Login\" di kanal YouTube Close The Door?",
      en: "Which host duo became synonymous with the Ramadan talk show \"Login\" on the Close The Door YouTube channel?",
    },
    options: {
      id: ["Habib Ja'far dan Onadio Leonardo", "Habib Ja'far dan Praz Teguh", "Deddy Corbuzier dan Coki Pardede", "Mamat Alkatiri dan Abdur Arsyad"],
      en: ["Habib Ja'far and Onadio Leonardo", "Habib Ja'far and Praz Teguh", "Deddy Corbuzier and Coki Pardede", "Mamat Alkatiri and Abdur Arsyad"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Diskusi lintas iman bertema santai ini jadi tontonan wajib ngabuburit; Boris Bokir juga turut bergabung pada musim berikutnya.",
      en: "This lighthearted interfaith Ramadan series became a viral favorite, later joined by comedian Boris Bokir in subsequent seasons.",
    },
  },
  {
    id: "id-pop-40",
    category: "pop_culture_id",
    difficulty: "easy",
    prompt: {
      id: "Istilah meme viral apa yang muncul saat Ramadan 2024 untuk menyebut tren warga non-Muslim ikut berburu jajanan buka puasa sejak sore?",
      en: "Which viral meme term from Ramadan 2024 described non-Muslims joining the afternoon rush for iftar snacks?",
    },
    options: {
      id: ["Ngabuburit Hunt", "Bazar 15:00", "War Takjil", "Serbu Kolak"],
      en: ["Ngabuburit Hunt", "Bazar 15:00", "War Takjil", "Serbu Kolak"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Candaan \"nonis sudah berburu jam 3 sore saat yang puasa masih lemas\" bahkan sempat ikut dikomentari figur publik dan pejabat sebagai wujud toleransi hangat.",
      en: "Jokes about non-Muslim neighbors lining up at 3 p.m. while fasting folks were still tired turned into a celebrated symbol of warm coexistence.",
    },
  },
  {
    id: "id-pop-41",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Dari sekolah menengah mana persahabatan Gofar Hilman, Rico \"Spinboy\" Lubis, dan Wancoy (Grind Boys) bermula pada angkatan 2001?",
      en: "Which Jakarta high school did Grind Boys' Gofar Hilman, Rico \"Spinboy\" Lubis, and Wancoy graduate from in 2001?",
    },
    options: {
      id: ["SMAN 70 Jakarta", "SMAN 3 Jakarta", "SMAN 8 Jakarta", "SMAN 6 Jakarta"],
      en: ["SMAN 70 Jakarta", "SMAN 3 Jakarta", "SMAN 8 Jakarta", "SMAN 6 Jakarta"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Persahabatan lebih dari dua dekade itu sering diangkat dalam konten nostalgia alumni SMA 3 Jakarta 2001 bersama teman seangkatan mereka.",
      en: "Their two-decade-plus friendship regularly spawns nostalgic reunion episodes featuring their SMAN 3 Jakarta class of 2001.",
    },
  },
  {
    id: "id-pop-42",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Siapa yang memenangkan duel kickboxing panas melawan Jekson Karmela (Kkajhe) lewat tendangan ke rusuk di ronde pertama Byon Combat Showbiz Vol. 3?",
      en: "Who won the heated kickboxing bout against Jekson Karmela (Kkajhe) via a first-round spinning kick to the ribs at Byon Combat Showbiz Vol. 3?",
    },
    options: {
      id: ["Randy Pangalila", "Jefri Nichol", "Aziz Calim", "Surya Dharma"],
      en: ["Randy Pangalila", "Jefri Nichol", "Aziz Calim", "Surya Dharma"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Pertarungan di Tennis Indoor Senayan pada 22 Juni 2024 itu sempat memperlihatkan Randy terdesak sebelum membalikkan keadaan dalam satu ronde.",
      en: "Held at Tennis Indoor Senayan on June 22, 2024, the bout saw Randy absorb heavy early pressure before ending it with a stunning first-round kick.",
    },
  },
  {
    id: "id-pop-43",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Berapa lama durasi tayang nonstop Marapthon Season 3: The Last Tale yang digelar dari 8 Februari hingga 20 Mei 2026?",
      en: "How many nonstop days did Marapthon Season 3: The Last Tale stream from February 8 to May 20, 2026?",
    },
    options: {
      id: ["69 hari", "90 hari", "101 hari", "120 hari"],
      en: ["69 days", "90 days", "101 days", "120 days"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Sebagai penutup trilogi, AAA Clan juga menggelar acara penutupan bertajuk \"Festivaaal Marapthon: The Last Tale\" di Istora Senayan pada 20 Mei 2026.",
      en: "To cap off the trilogy, AAA Clan staged a closing event titled \"Festivaaal Marapthon: The Last Tale\" at Istora Senayan on May 20, 2026.",
    },
  },
  {
    id: "id-pop-44",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Apa nama julukan rumah studio yang digunakan AAA Clan selama siaran 69 hari Marapthon Season 2 (2025)?",
      en: "What nickname was given to the studio house used by AAA Clan during the 69-day Marapthon Season 2 (2025)?",
    },
    options: {
      id: ["Going Merry", "Grand Line House", "Club House YB", "Thousand Sunny"],
      en: ["Going Merry", "Grand Line House", "Club House YB", "Thousand Sunny"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Sesi siaran Musim 2 bertajuk \"Welcome To Thousand Sunny\" ini bahkan masuk jajaran teratas livestream paling banyak ditonton di kuartal pertama 2025 versi Streams Charts.",
      en: "Season 2's \"Welcome To Thousand Sunny\" run ranked among the world's most-watched YouTube livestreams in Q1 2025 per Streams Charts.",
    },
  },
  {
    id: "id-pop-45",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Siapa model utama dalam video klip lagu \"Gala Bunga Matahari\" karya Sal Priadi yang rilis Agustus 2024?",
      en: "Who starred as the lead model in Sal Priadi's \"Gala Bunga Matahari\" music video released in August 2024?",
    },
    options: {
      id: ["Ameena", "Gempi", "Cipung (Rayyanza)", "Rafathar"],
      en: ["Ameena", "Gempi", "Cipung (Rayyanza)", "Rafathar"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Kehadiran Gempi (putri Gading Marten dan Gisella Anastasia) ikut membuat video klip rilisan 8 Agustus 2024 ini viral hingga menembus 100 juta tayangan.",
      en: "Gempi's heartfelt appearance helped push the August 8, 2024 music video past 100 million views on YouTube.",
    },
  },
  {
    id: "id-pop-46",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Kapan platform edukasi digital Malaka Project yang dipimpin CEO Ferry Irwandi bersama 8 pendiri lain resmi diluncurkan?",
      en: "When did Malaka Project, led by CEO Ferry Irwandi alongside 8 co-founders, officially launch?",
    },
    options: {
      id: ["20 Oktober 2023", "17 Agustus 2022", "10 November 2024", "1 Mei 2023"],
      en: ["October 20, 2023", "August 17, 2022", "November 10, 2024", "May 1, 2023"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Peluncuran digelar di Djakarta Theater bersama 8 co-founder lain termasuk Jerome Polin, Cania Citta, Dea Anugrah, Coki Pardede, dan Fathia Izzati.",
      en: "Launched at Djakarta Theater, its 8 co-founders included Jerome Polin, Cania Citta, Dea Anugrah, Coki Pardede, and Fathia Izzati.",
    },
  },
  {
    id: "id-pop-47",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Apa nama ajang sportstainment Vindes Sport pada 12 November 2022 yang mempertemukan Deddy Mahendra Desta vs Raffi Ahmad?",
      en: "What was the title of the November 12, 2022 Vindes Sport event featuring Deddy Mahendra Desta vs. Raffi Ahmad?",
    },
    options: {
      id: ["Tepok Bulu", "Bahkan Voli", "Takraw Mania", "Tiba-Tiba Tenis"],
      en: ["Tepok Bulu", "Bahkan Voli", "Takraw Mania", "Tiba-Tiba Tenis"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Digelar usai kesuksesan Tepok Bulu 2022, acara ini dibuka partai ganda campuran Wulan/Gading melawan Enzy/Dion.",
      en: "Following the success of Tepok Bulu 2022, the event opened with a mixed-doubles clash between Wulan/Gading and Enzy/Dion.",
    },
  },
  {
    id: "id-pop-48",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Trio komika GJLS yang merambah layar lebar lewat \"GJLS: Ibuku Ibu-Ibu\" (2025) dan \"GJLS: Berapi-Api\" (2026) terdiri dari siapa saja?",
      en: "Which comedy trio forms GJLS, starring in \"GJLS: Ibuku Ibu-Ibu\" (2025) and \"GJLS: Berapi-Api\" (2026)?",
    },
    options: {
      id: ["Abdur, Mamat, dan Arie Kriting", "Praz Teguh, Yono Bakrie, dan Arif Brata", "Rigen Rakelna, Ananta Rispo, dan Hifdzi Khoir", "Bintang Emon, Indra Jegel, dan Marshel"],
      en: ["Abdur, Mamat, and Arie Kriting", "Praz Teguh, Yono Bakrie, and Arif Brata", "Rigen Rakelna, Ananta Rispo, and Hifdzi Khoir", "Bintang Emon, Indra Jegel, and Marshel"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Mereka mulai membentuk GJLS pada 2019 dan merilis episode siniar perdana pada Juli 2020 sebelum naik ke bioskop (GJLS: Berapi-Api rilis 5 November 2026).",
      en: "They formed GJLS in 2019 and launched their first podcast episode in July 2020 before transitioning to theatrical comedies (GJLS: Berapi-Api premiered Nov 5, 2026).",
    },
  },
  {
    id: "id-pop-49",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Di kanal YouTube mana siniar populer PWK (Podcast Warung Kopi) yang ikonik dengan host Praz Teguh tayang?",
      en: "On which YouTube channel did the wildly popular PWK (Podcast Warung Kopi) hosted by Praz Teguh air?",
    },
    options: {
      id: ["Majelis Lucu Indonesia", "HAS Creative", "Tema Indonesia", "Tuah Kreasi"],
      en: ["Majelis Lucu Indonesia", "HAS Creative", "Tema Indonesia", "Tuah Kreasi"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Dengan konsep obrolan warung kopi santai, sejumlah episodenya seperti bersama dr. Tirta dan Praz bercerita masa sekolah menembus belasan juta views.",
      en: "Set in a casual roadside coffee stall, standout episodes—including dr. Tirta's appearance—amassed tens of millions of views.",
    },
  },
  {
    id: "id-pop-50",
    category: "pop_culture_id",
    difficulty: "medium",
    prompt: {
      id: "Apa judul album studio Juicy Luicy yang dirilis Juni 2024 dan memuat hits kolaborasi \"Sialan\" bersama Adrian Khalif?",
      en: "What is the title of Juicy Luicy's June 2024 album featuring the hit collaboration \"Sialan\" with Adrian Khalif?",
    },
    options: {
      id: ["Nonfiksi", "Sentimental", "Malam Minggu", "Lampu Kuning"],
      en: ["Nonfiksi", "Sentimental", "Malam Minggu", "Lampu Kuning"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Dirilis 28 Juni 2024 oleh E-motion Entertainment, versi live \"Sialan\" bersama Mahalini juga melampaui 120 juta tayangan YouTube.",
      en: "Released on June 28, 2024 via E-motion Entertainment, a live rendition of \"Sialan\" featuring Mahalini also topped 120 million YouTube views.",
    },
  },
  {
    id: "id-pop-51",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Pada duel ulang main event Byon Combat Showbiz Vol. 1 (14 Juni 2023), siapa yang keluar sebagai pemenang?",
      en: "In the main-event rematch at Byon Combat Showbiz Vol. 1 (June 14, 2023), who emerged victorious?",
    },
    options: {
      id: ["Paris Pernandes", "Randy Pangalila", "Yunus Sasmita", "Jekson Karmela (Kkajhe)"],
      en: ["Paris Pernandes", "Randy Pangalila", "Yunus Sasmita", "Jekson Karmela (Kkajhe)"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Kemenangan ini menjadi pembalasan Kkajhe setelah sebelumnya kalah dari Paris Pernandes di ajang Holywings Sports Show (HSS) 2022.",
      en: "The win avenged Kkajhe's earlier loss to Paris Pernandes at the 2022 Holywings Sports Show (HSS).",
    },
  },
  {
    id: "id-pop-52",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Badan sanksi olahraga bela diri mana yang menaungi dan menstandardisasi format aturan baru \"Kickstriking\" milik Byon Combat?",
      en: "Which sanctioning body oversees and standardizes Byon Combat's \"Kickstriking\" combat ruleset?",
    },
    options: {
      id: ["Komite Tinju Nusantara (KTN)", "Uni Combat Council (UCC)", "Southeast Asia Striker Guild (SASG)", "Indonesia Combat Federation (ICF)"],
      en: ["Komite Tinju Nusantara (KTN)", "Uni Combat Council (UCC)", "Southeast Asia Striker Guild (SASG)", "Indonesia Combat Federation (ICF)"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Kickstriking memperbolehkan serangan siku dengan batasan tertentu agar tempo duel selalu cepat dan agresif.",
      en: "Kickstriking allows regulated elbow strikes to keep fights fast-paced and aggressive.",
    },
  },
  {
    id: "id-pop-53",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Bagaimana hasil akhir partai puncak Byon Combat Showbiz Vol. 6 (22 November 2025) antara Ronal Siahaan vs Putra Abdullah?",
      en: "What was the official result of the Byon Combat Showbiz Vol. 6 main event (November 22, 2025) between Ronal Siahaan and Putra Abdullah?",
    },
    options: {
      id: ["Ronal Siahaan menang KO ronde 3", "Putra Abdullah menang angka mutlak", "Imbang (draw) setelah 5 ronde", "Dihentikan karena cedera bahu"],
      en: ["Ronal Siahaan won by KO in round 3", "Putra Abdullah won by unanimous decision", "Draw after 5 rounds", "Stopped due to a shoulder injury"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Hasil imbang perdana di Kickstriking itu memicu duel ulang mereka untuk sabuk Byon Kickstriking Asia di Byon Combat Showbiz Vol. 7, WTC Kuala Lumpur (25 April 2026).",
      en: "The first-ever draw in Kickstriking set up a headline rematch for the Byon Kickstriking Asia Title at Byon Combat Showbiz Vol. 7 in Kuala Lumpur (April 25, 2026).",
    },
  },
  {
    id: "id-pop-54",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Sebelum dikenal sebagai streamer AAA Clan di Marapthon, Yukatheo (Yuka) dan Ade Ariyanto (Ibot) adalah mantan pro player esport game apa?",
      en: "Before joining AAA Clan on Marapthon, which esport were Yukatheo (Yuka) and Ade Ariyanto (Ibot) former pro players in?",
    },
    options: {
      id: ["DOTA 2", "VALORANT", "Mobile Legends", "PUBG Mobile"],
      en: ["DOTA 2", "VALORANT", "Mobile Legends", "PUBG Mobile"],
    },
    correctIndex: 0,
    stationNote: {
      id: "Keduanya bagian dari 9 personel inti AAA Clan bersama Reza Arap, Tierison (Jot), Garry Ang, Mister Aloy, Tepe46, Bravyson (Vconk), dan Niko Junius.",
      en: "Both belong to the 9-member core of AAA Clan alongside Reza Arap, Tierison (Jot), Garry Ang, Mister Aloy, Tepe46, Bravyson (Vconk), and Niko Junius.",
    },
  },
  {
    id: "id-pop-55",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Lagu \"Garam & Madu (Sakit Dadaku)\" peraih Karya Produksi Terbaik-Terbaik AMI Awards 2025 masuk dalam album milik Tenxi & Jemsii berjudul apa?",
      en: "AMI Awards 2025 Production Work of the Year winner \"Garam & Madu (Sakit Dadaku)\" appears on which Tenxi & Jemsii album?",
    },
    options: {
      id: ["AntiNRML Vol. 1", "Bintang 5", "Puting Beliung", "Kasih Aba-Aba"],
      en: ["AntiNRML Vol. 1", "Bintang 5", "Puting Beliung", "Kasih Aba-Aba"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Album \"Puting Beliung\" dirilis oleh kolektif AntiNRML pada 18 Agustus 2025.",
      en: "Released by the AntiNRML collective on August 18, 2025, the album is titled \"Puting Beliung.\"",
    },
  },
  {
    id: "id-pop-56",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Siapa pemenang Clash of Champions by Ruangguru Season 2 (2025) yang mengalahkan Keisha Rochelline Simorangkir di babak final?",
      en: "Who won Ruangguru's Clash of Champions Season 2 (2025), defeating Keisha Rochelline Simorangkir in the final?",
    },
    options: {
      id: ["Phillip Maxwell (BINUS)", "Vannes Wijaya (NTU)", "David S (U of T)", "Haikal Maulana (ITB)"],
      en: ["Phillip Maxwell (BINUS)", "Vannes Wijaya (NTU)", "David S (U of T)", "Haikal Maulana (ITB)"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Musim kedua tayang 29 Juni – 23 Agustus 2025 dan mempertemukan 80 peserta dari kampus dalam dan luar negeri.",
      en: "Season 2 ran from June 29 to August 23, 2025 and featured 80 university contestants from Indonesia and abroad.",
    },
  },
  {
    id: "id-pop-57",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Lagu apa yang meraih Piala Citra FFI 2025 untuk Pencipta Lagu Tema Terbaik lewat film \"Sore: Istri dari Masa Depan\"?",
      en: "Which song won the 2025 FFI Citra Award for Best Theme Song through the film \"Sore: Istri dari Masa Depan\"?",
    },
    options: {
      id: ["Selalu Ada di Nadimu — Jumbo", "Berakhir di Aku — Idgitaf", "Sorai — Nadin Amizah", "Terbuang dalam Waktu — Barasuara"],
      en: ["Selalu Ada di Nadimu — Jumbo", "Berakhir di Aku — Idgitaf", "Sorai — Nadin Amizah", "Terbuang dalam Waktu — Barasuara"],
    },
    correctIndex: 3,
    stationNote: {
      id: "Karya Gerald Situmorang, Iga Massardi, dan Asteriska ini sempat memicu diskusi seru warganet karena rilis perdana 8 Agustus 2023 sebelum dipilih Yandy Laurens untuk film Sore.",
      en: "Written by Gerald Situmorang, Iga Massardi, and Asteriska, it sparked debate as it originally debuted August 8, 2023 before Yandy Laurens selected it for Sore.",
    },
  },
  {
    id: "id-pop-58",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Tim esports Indonesia mana yang menjuarai edisi perdana Mobile Legends M1 World Championship 2019 di Kuala Lumpur?",
      en: "Which Indonesian esports team won the inaugural Mobile Legends M1 World Championship in Kuala Lumpur in 2019?",
    },
    options: {
      id: ["EVOS Legends", "RRQ Hoshi", "ONIC Esports", "Alter Ego"],
      en: ["EVOS Legends", "RRQ Hoshi", "ONIC Esports", "Alter Ego"],
    },
    correctIndex: 0,
    stationNote: {
      id: "EVOS Legends menaklukkan sesama wakil Indonesia RRQ 4–3 di grand final (Bo7), dengan Eko \"Oura\" Julianto dinobatkan sebagai Finals MVP.",
      en: "EVOS Legends edged fellow Indonesian finalist RRQ 4–3 in the best-of-seven grand final, with Eko \"Oura\" Julianto named Finals MVP.",
    },
  },
  {
    id: "id-pop-59",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Pada rentang musim berapa ONIC Esports mencetak rekor empat gelar juara MPL Indonesia secara berturut-turut (4-peat)?",
      en: "Across which consecutive seasons did ONIC Esports set a record with four straight MPL Indonesia titles (4-peat)?",
    },
    options: {
      id: ["Season 6–9", "Season 8–11", "Season 10–13", "Season 12–15"],
      en: ["Season 6–9", "Season 8–11", "Season 10–13", "Season 12–15"],
    },
    correctIndex: 2,
    stationNote: {
      id: "Gelar keempat diraih Fnatic ONIC usai mengalahkan EVOS Glory 4–2 pada grand final MPL ID Season 13 (9 Juni 2024).",
      en: "Fnatic ONIC sealed the fourth title by beating EVOS Glory 4–2 in the MPL ID Season 13 grand final on June 9, 2024.",
    },
  },
  {
    id: "id-pop-60",
    category: "pop_culture_id",
    difficulty: "hard",
    prompt: {
      id: "Apa nama acara perpisahan Waseda Boys (Jerome Polin, Tomo, Yusuke, dan Otsuka) yang digelar di Gandaria City pada Maret 2024?",
      en: "What was the title of Waseda Boys' (Jerome Polin, Tomo, Yusuke, and Otsuka) farewell meet-and-greet at Gandaria City in March 2024?",
    },
    options: {
      id: ["Mantappu Day", "Wanderland", "Waseda Finale", "Arigato Jakarta"],
      en: ["Mantappu Day", "Wanderland", "Waseda Finale", "Arigato Jakarta"],
    },
    correctIndex: 1,
    stationNote: {
      id: "Digelar di Piazza Gandaria City, Jakarta Selatan pada Maret 2024, acara ini menutup perjalanan kolaborasi mereka.",
      en: "Held at Piazza, Gandaria City, South Jakarta in March 2024, the event closed out their iconic collaborative run.",
    },
  },
];
