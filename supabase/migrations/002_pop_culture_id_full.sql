-- 1) Expand category CHECK constraints to allow 'pop_culture_id'
ALTER TABLE public.questions
  DROP CONSTRAINT IF EXISTS questions_category_check;

ALTER TABLE public.questions
  ADD CONSTRAINT questions_category_check
  CHECK (category IN ('general', 'music', 'science', 'history', 'movies', 'pop_culture_id'));

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_home_line_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_home_line_check
  CHECK (home_line IN ('general', 'music', 'math', 'science', 'history', 'movies', 'pop_culture_id'));

-- 2) Seed 60 bilingual Pop Culture Indonesia questions (20 easy / 20 medium / 20 hard)
INSERT INTO public.questions (
  category, difficulty,
  prompt_id, prompt_en,
  options_id, options_en,
  correct_index,
  station_note_id, station_note_en,
  source, external_id, is_active
) VALUES
-- === EASY: CLASSIC ID POP CULTURE (10) ===
(
  'pop_culture_id', 'easy',
  'Film Indonesia mana yang menjadi film terlaris sepanjang masa per awal 2026 dengan lebih dari 11 juta penonton?',
  'Which Indonesian film became the highest-grossing local movie of all time as of early 2026 with over 11 million admissions?',
  '["KKN di Desa Penari", "Jumbo", "Agak Laen: Menyala Pantiku!", "Agak Laen (2024)"]'::jsonb,
  '["KKN di Desa Penari", "Jumbo", "Agak Laen: Menyala Pantiku!", "Agak Laen (2024)"]'::jsonb,
  2,
  'Agak Laen: Menyala Pantiku! (2025) arahan Muhadkly Acho mencatat 11.000.866 penonton (turun layar 8 April 2026), melampaui Jumbo (10.233.002) dan KKN di Desa Penari (10.061.033).',
  'Agak Laen: Menyala Pantiku! (2025), directed by Muhadkly Acho, drew 11,000,866 admissions through April 8, 2026, surpassing Jumbo (10,233,002) and KKN di Desa Penari (10,061,033).',
  'curated', 'id-pop-01', true
),
(
  'pop_culture_id', 'easy',
  'Siapa nama tokoh utama anak laki-laki dalam film animasi Indonesia Jumbo (2025)?',
  'What is the name of the main boy protagonist in the 2025 Indonesian animated film Jumbo?',
  '["Don", "Nurman", "Atta", "Acil"]'::jsonb,
  '["Don", "Nurman", "Atta", "Acil"]'::jsonb,
  0,
  'Don disuarakan oleh Prince Poetiray. Film garapan Ryan Adriandhy ini juga menggeser Frozen 2 sebagai film animasi terlaris di Indonesia.',
  'Don is voiced by Prince Poetiray. Directed by Ryan Adriandhy, Jumbo also surpassed Frozen 2 as the highest-grossing animated film in Indonesia.',
  'curated', 'id-pop-02', true
),
(
  'pop_culture_id', 'easy',
  'Dari kota mana grup musik legendaris Sheila on 7 berasal?',
  'Which Indonesian city is the legendary rock band Sheila on 7 from?',
  '["Bandung", "Surabaya", "Semarang", "Yogyakarta"]'::jsonb,
  '["Bandung", "Surabaya", "Semarang", "Yogyakarta"]'::jsonb,
  3,
  'Sheila on 7 berdiri pada 6 Mei 1996 di Yogyakarta oleh lima pelajar SMA dan merilis album debut self-titled pada Maret 1999.',
  'Sheila on 7 was formed on May 6, 1996 in Yogyakarta by five high school students and released their self-titled debut album in March 1999.',
  'curated', 'id-pop-03', true
),
(
  'pop_culture_id', 'easy',
  'Grup lawak legendaris Warkop (sebelum populer sebagai Warkop DKI) mengawali kariernya dari stasiun radio mana?',
  'From which radio station did the legendary comedy group Warkop (later Warkop DKI) get its start?',
  '["Radio Mustang", "Radio Prambors", "Radio Elshinta", "Radio Sonora"]'::jsonb,
  '["Radio Mustang", "Radio Prambors", "Radio Elshinta", "Radio Sonora"]'::jsonb,
  1,
  'Berawal pada 1973 lewat acara "Obrolan Santai di Warung Kopi" di Radio Prambors, cikal bakal Warkop pun lahir bersama Dono, Kasino, dan Indro.',
  'Starting in 1973 with the Radio Prambors show "Obrolan Santai di Warung Kopi," Warkop became an enduring icon with Dono, Kasino, and Indro.',
  'curated', 'id-pop-04', true
),
(
  'pop_culture_id', 'easy',
  'Apa lanjutan slogan iklan ikonik Teh Botol Sosro sejak 2003: "Apapun makanannya..."?',
  'Complete the iconic Teh Botol Sosro tagline introduced in 2003: "Apapun makanannya..." (Whatever the meal...)',
  '["...segarnya Teh Botol Sosro", "...pilihan utama Teh Botol Sosro", "...minumnya Teh Botol Sosro", "...enaknya Teh Botol Sosro"]'::jsonb,
  '["...refresh with Teh Botol Sosro", "...choose Teh Botol Sosro", "...drink Teh Botol Sosro", "...enjoy Teh Botol Sosro"]'::jsonb,
  2,
  'Sebelum slogan "Apapun makanannya, minumnya Teh Botol Sosro", produk yang mulai dijual dalam kemasan botol sejak 1969 ini memakai slogan "Pelepas Dahaga Asli" (1974–1990).',
  'First sold in bottles in 1969, Teh Botol Sosro previously used the slogan "Pelepas Dahaga Asli" (1974–1990) before adopting its famous 2003 tagline.',
  'curated', 'id-pop-05', true
),
(
  'pop_culture_id', 'easy',
  'Dalam sitkom Bajaj Bajuri (2002–2007), siapa nama karakter istri Bajuri yang diperankan Rieke Diah Pitaloka?',
  'In the sitcom Bajaj Bajuri (2002–2007), what was the name of Bajuri''s wife played by Rieke Diah Pitaloka?',
  '["Emak Eti", "Oneng", "Mpok Minah", "Debby"]'::jsonb,
  '["Emak Eti", "Oneng", "Mpok Minah", "Debby"]'::jsonb,
  1,
  'Bajaj Bajuri tayang perdana 7 Mei 2002 di Trans TV selama 7 musim (679 episode) dengan Mat Solar sebagai Bajuri dan Nani Wijaya sebagai Emak.',
  'Bajaj Bajuri premiered on May 7, 2002 on Trans TV and ran for 7 seasons (679 episodes), starring Mat Solar as Bajuri and Nani Wijaya as Emak.',
  'curated', 'id-pop-06', true
),
(
  'pop_culture_id', 'easy',
  'Julukan apa yang diberikan penggemar lintas generasi kepada mendiang maestro campursari Didi Kempot?',
  'What nickname did cross-generational fans give the late campursari maestro Didi Kempot?',
  '["The King of Campursari", "The Godfather of Broken Heart", "Pangeran Ambyar Nusantara", "Maestro Cinta Solo"]'::jsonb,
  '["The King of Campursari", "The Godfather of Broken Heart", "Prince of Heartbreak", "Solo Love Maestro"]'::jsonb,
  1,
  'Penyanyi asal Surakarta (Solo) ini punya komunitas penggemar bernama Sobat Ambyar dan juga dijuluki "Bapak Patah Hati Nasional".',
  'Hailing from Surakarta (Solo), Didi Kempot built a devoted fanbase known as Sobat Ambyar and was also dubbed "Bapak Patah Hati Nasional."',
  'curated', 'id-pop-07', true
),
(
  'pop_culture_id', 'easy',
  'Novel karya Andrea Hirata dan film Laskar Pelangi (2008) berlatar di pulau mana?',
  'On which Indonesian island are Andrea Hirata''s novel and the 2008 film Laskar Pelangi set?',
  '["Pulau Bangka", "Pulau Lombok", "Pulau Belitung", "Pulau Bintan"]'::jsonb,
  '["Bangka Island", "Lombok Island", "Belitung Island", "Bintan Island"]'::jsonb,
  2,
  'Film Laskar Pelangi disutradarai Riri Riza dan diproduksi Miles Films bersama Mizan Productions dan SinemArt, mencatat lebih dari 4,7 juta penonton.',
  'Directed by Riri Riza and produced by Miles Films, Mizan Productions, and SinemArt, Laskar Pelangi drew over 4.7 million cinema admissions.',
  'curated', 'id-pop-08', true
),
(
  'pop_culture_id', 'easy',
  'Kendaraan klasik ikonik apa yang selalu muncul dalam sinetron Si Doel Anak Sekolahan?',
  'Which iconic vintage vehicle became a signature symbol of the TV drama Si Doel Anak Sekolahan?',
  '["Bajaj oranye", "Bemo hijau", "Metromini merah", "Oplet biru"]'::jsonb,
  '["Orange bajaj", "Green bemo", "Red Metromini", "Blue oplet"]'::jsonb,
  3,
  'Oplet berbasis Morris Minor 1000 Traveller itu ditemukan Rano Karno di Kramat Jati, Jakarta Timur—sebelumnya sempat dipakai jadi kandang ayam!',
  'The Morris Minor 1000 Traveller oplet was bought by Rano Karno in Kramat Jati, East Jakarta—it had previously been used as a chicken coop.',
  'curated', 'id-pop-09', true
),
(
  'pop_culture_id', 'easy',
  'Varian rasa apa yang pertama kali diluncurkan oleh Indomie ke pasaran Indonesia?',
  'Which flavor was the very first Indomie instant noodle released to the Indonesian public?',
  '["Kaldu Ayam", "Ayam Bawang", "Kari Ayam", "Soto Mie"]'::jsonb,
  '["Chicken Broth (Kaldu Ayam)", "Onion Chicken (Ayam Bawang)", "Chicken Curry (Kari Ayam)", "Soto Mie"]'::jsonb,
  0,
  'Rasa Kaldu Ayam jadi varian pembuka Indomie sebelum varian Kari Ayam (1982) dan Mi Goreng kering menyusul. Peracik bumbunya yang legendaris adalah mendiang Nunuk Nuraini.',
  'Kaldu Ayam kicked off Indomie before Chicken Curry (1982) and dry Mi Goreng followed. Its beloved seasoning blends were formulated by the late Nunuk Nuraini.',
  'curated', 'id-pop-10', true
),

-- === MEDIUM: CLASSIC ID POP CULTURE (10) ===
(
  'pop_culture_id', 'medium',
  'Pasangan musisi suami-istri siapa yang menggarap album soundtrack ikonik film Ada Apa dengan Cinta? (2002)?',
  'Which husband-and-wife music duo composed the iconic soundtrack album for Ada Apa dengan Cinta? (2002)?',
  '["Erwin Gutawa & Gita Gutawa", "Melly Goeslaw & Anto Hoed", "Addie MS & Memes", "Indra Lesmana & Sophia Latjuba"]'::jsonb,
  '["Erwin Gutawa & Gita Gutawa", "Melly Goeslaw & Anto Hoed", "Addie MS & Memes", "Indra Lesmana & Sophia Latjuba"]'::jsonb,
  1,
  'Ini adalah proyek soundtrack film pertama Melly Goeslaw dan Anto Hoed, yang terjual sekitar 700.000 kopi dan melahirkan julukan "Ratu Soundtrack" bagi Melly.',
  'This was Melly Goeslaw and Anto Hoed''s first film soundtrack project; it sold around 700,000 copies and earned Melly the nickname "Queen of Soundtracks."',
  'curated', 'id-pop-11', true
),
(
  'pop_culture_id', 'medium',
  'Pada tahun berapa mantan personel Peterpan resmi mengumumkan nama baru band mereka, NOAH?',
  'In what year did the former members of Peterpan officially announce their new band name, NOAH?',
  '["2009", "2010", "2012", "2014"]'::jsonb,
  '["2009", "2010", "2012", "2014"]'::jsonb,
  2,
  'Nama NOAH diumumkan lewat konferensi pers pada 2 Agustus 2012, lalu esok harinya singel "Separuh Aku" diputar serentak di 200 radio.',
  'NOAH was unveiled at a press conference on August 2, 2012, followed the next day by "Separuh Aku" premiering simultaneously across 200 radio stations.',
  'curated', 'id-pop-12', true
),
(
  'pop_culture_id', 'medium',
  'Apa makna angka "19" pada nama band rock asal Surabaya, Dewa 19?',
  'What does the number "19" represent in the name of Surabaya rock band Dewa 19?',
  '["Jumlah lagu di album perdana", "Nomor studio rekaman pertama di Surabaya", "Tanggal berdirinya band", "Rata-rata usia personel saat album debut rilis"]'::jsonb,
  '["Number of tracks on their debut album", "Their first recording studio number", "The date the band formed", "Average age of members when their debut album dropped"]'::jsonb,
  3,
  'Album perdana mereka tahun 1992 diberi judul "19" karena saat itu rata-rata usia personelnya 19 tahun. Di era Bintang Lima (2000), angka 19 sempat dilepas.',
  'Their 1992 debut album was titled "19" after the members'' average age at the time. During the Bintang Lima (2000) era, they briefly dropped the number.',
  'curated', 'id-pop-13', true
),
(
  'pop_culture_id', 'medium',
  'Siapa sutradara Pengabdi Setan (2017) yang menciptakan properti ikonik lonceng milik Ibu?',
  'Who directed Pengabdi Setan (2017) and introduced the iconic bell prop used by Ibu?',
  '["Joko Anwar", "Kimo Stamboel", "Awi Suryadi", "Rizal Mantovani"]'::jsonb,
  '["Joko Anwar", "Kimo Stamboel", "Awi Suryadi", "Rizal Mantovani"]'::jsonb,
  0,
  'Uniknya, versi asli Pengabdi Setan (1980) arahan Sisworo Gautama Putra sama sekali tidak memakai properti lonceng—Joko terinspirasi dari kenangan masa kecilnya merawat nenek.',
  'Surprisingly, the 1980 original directed by Sisworo Gautama Putra had no bell prop at all—Joko Anwar was inspired by caring for his grandmother.',
  'curated', 'id-pop-14', true
),
(
  'pop_culture_id', 'medium',
  'Lukisan karya Raden Saleh apa yang menjadi sasaran pencurian komplotan anak muda dalam film Mencuri Raden Saleh (2022)?',
  'Which Raden Saleh painting is the heist target in the 2022 film Mencuri Raden Saleh?',
  '["Berburu Banteng", "Penangkapan Pangeran Diponegoro", "Perkelahian dengan Singa", "Letusan Gunung Merapi"]'::jsonb,
  '["Wild Bull Hunt", "The Arrest of Prince Diponegoro", "A Fight with a Lion", "Eruption of Mount Merapi"]'::jsonb,
  1,
  'Lukisan asli bergaya romantisisme tersebut diselesaikan Raden Saleh pada 1857 dan dikembalikan Kerajaan Belanda ke Indonesia pada akhir 1970-an.',
  'Raden Saleh completed the romanticist masterpiece in 1857, and the Dutch government returned it to Indonesia in the late 1970s.',
  'curated', 'id-pop-15', true
),
(
  'pop_culture_id', 'medium',
  'Di jalan mana markas legendaris sekaligus studio band Slank berada di Jakarta Selatan?',
  'On which street in South Jakarta is the legendary headquarters and studio of rock band Slank located?',
  '["Jalan Kemang Raya", "Jalan Cikini Raya", "Jalan Potlot", "Jalan Tebet Barat"]'::jsonb,
  '["Kemang Raya Street", "Cikini Raya Street", "Potlot Street", "Tebet Barat Street"]'::jsonb,
  2,
  'Markas di Jalan Potlot 3 No. 14, Duren Tiga ini dulunya bekas sekolah milik Bunda Iffet dan berkembang jadi titik kumpul penting banyak musisi rock Indonesia.',
  'Located at Jalan Potlot 3 No. 14 in Duren Tiga, the former school building owned by Bunda Iffet became a central hub for Indonesian rock musicians.',
  'curated', 'id-pop-16', true
),
(
  'pop_culture_id', 'medium',
  'Pada tahun berapa Payung Teduh merilis singel hits "Akad"?',
  'In what year did Payung Teduh release their breakout wedding-season hit "Akad"?',
  '["2015", "2016", "2017", "2018"]'::jsonb,
  '["2015", "2016", "2017", "2018"]'::jsonb,
  2,
  'Dirilis pada Juni 2017 sebagai singel pertama album "Ruang Tunggu", lagu "Akad" memenangkan AMI Awards 2017 untuk Karya Produksi Alternatif Terbaik.',
  'Released in June 2017 as the lead single from "Ruang Tunggu," "Akad" won Best Alternative Production Work at the 2017 AMI Awards.',
  'curated', 'id-pop-17', true
),
(
  'pop_culture_id', 'medium',
  'Apa judul album studio perdana Hindia (Daniel Baskara Putra) yang dirilis pada 2019?',
  'What is the title of Hindia''s (Daniel Baskara Putra) debut studio album released in 2019?',
  '["Lagipula Hidup Akan Berakhir", "Menari dengan Bayangan", "Berbahaya", "Secukupnya"]'::jsonb,
  '["Lagipula Hidup Akan Berakhir", "Menari dengan Bayangan", "Berbahaya", "Secukupnya"]'::jsonb,
  1,
  'Rilis 29 November 2019 lewat label Sun Eater, album ini memuat 15 trek termasuk "Evaluasi", "Secukupnya", dan "Rumah Ke Rumah".',
  'Dropped on November 29, 2019 under Sun Eater, the 15-track album features staples like "Evaluasi," "Secukupnya," and "Rumah Ke Rumah."',
  'curated', 'id-pop-18', true
),
(
  'pop_culture_id', 'medium',
  'Apa judul lagu kolaborasi ikonik antara Raisa dan Isyana Sarasvati yang dirilis tahun 2017?',
  'What is the title of the iconic 2017 collaboration song between Raisa and Isyana Sarasvati?',
  '["Tetap Dalam Jiwa", "Bahasa Kalbu", "Mimpi", "Anganku Anganmu"]'::jsonb,
  '["Tetap Dalam Jiwa", "Bahasa Kalbu", "Mimpi", "Anganku Anganmu"]'::jsonb,
  3,
  'Lagu bertema saling mendukung sesama perempuan ini direkam di Swedia, diproduseri Ollipop, dan menjadi singel pembuka album Paradox milik Isyana.',
  'Recorded in Sweden and produced by Ollipop, this empowering anthem was released as the lead single from Isyana''s album Paradox.',
  'curated', 'id-pop-19', true
),
(
  'pop_culture_id', 'medium',
  'Kapan jalur pertama MRT Jakarta (Lebak Bulus–Bundaran HI) resmi dioperasikan?',
  'When did the first line of MRT Jakarta (Lebak Bulus–Bundaran HI) officially open for operation?',
  '["24 Maret 2019", "17 Agustus 2018", "15 Januari 2020", "1 Mei 2017"]'::jsonb,
  '["March 24, 2019", "August 17, 2018", "January 15, 2020", "May 1, 2017"]'::jsonb,
  0,
  'Jalur sepanjang 15,7 km dengan 13 stasiun ini (7 layang, 6 bawah tanah) mulai beroperasi komersial bertarif pada 1 April 2019.',
  'Spanning 15.7 km with 13 stations (7 elevated, 6 underground), the line began commercial paid service on April 1, 2019.',
  'curated', 'id-pop-20', true
),

-- === HARD: CLASSIC ID POP CULTURE (10) ===
(
  'pop_culture_id', 'hard',
  'Dari kota mana pelopor indie-pop Indonesia era 90-an, Pure Saturday, berasal?',
  'From which city did 90s Indonesian indie-pop pioneers Pure Saturday originate?',
  '["Jakarta", "Bandung", "Yogyakarta", "Malang"]'::jsonb,
  '["Jakarta", "Bandung", "Yogyakarta", "Malang"]'::jsonb,
  1,
  'Album debut Pure Saturday (1996) yang memuat "Kosong" awalnya hanya diedarkan 5.000 kopi lewat majalah Hai dan masuk daftar 150 Album Indonesia Terbaik Rolling Stone Indonesia.',
  'Pure Saturday''s 1996 debut featuring "Kosong" initially circulated as 5,000 copies via Hai magazine and made Rolling Stone Indonesia''s top 150 albums list.',
  'curated', 'id-pop-21', true
),
(
  'pop_culture_id', 'hard',
  'Label rekaman mana yang merilis album studio perdana band indie rock Jakarta The Adams pada 2005?',
  'Which record label released the 2005 self-titled debut album by Jakarta indie rock band The Adams?',
  '["Demajors", "Sun Eater", "Aksara Records", "Aquarius Musikindo"]'::jsonb,
  '["Demajors", "Sun Eater", "Aksara Records", "Aquarius Musikindo"]'::jsonb,
  2,
  'Album tersebut dirilis 12 Juni 2005 dan memuat lagu ikonik "Konservatif", yang liriknya ditulis oleh Jimi Multhazam.',
  'Released on June 12, 2005, the album features their anthem "Konservatif," with lyrics penned by Jimi Multhazam.',
  'curated', 'id-pop-22', true
),
(
  'pop_culture_id', 'hard',
  'Label independen mana yang mendistribusikan album debut self-titled Efek Rumah Kaca (2007)?',
  'Which independent label distributed Efek Rumah Kaca''s self-titled 2007 debut album?',
  '["Paviliun Records", "Lil''fish Records", "FastForward Records", "Parara Records"]'::jsonb,
  '["Paviliun Records", "Lil''fish Records", "FastForward Records", "Parara Records"]'::jsonb,
  0,
  'Dirilis 5 Desember 2007, album ini memuat lagu-lagu seperti "Jatuh Cinta Itu Biasa Saja", "Cinta Melulu", dan "Di Udara".',
  'Released on December 5, 2007, the landmark record includes tracks such as "Jatuh Cinta Itu Biasa Saja," "Cinta Melulu," and "Di Udara."',
  'curated', 'id-pop-23', true
),
(
  'pop_culture_id', 'hard',
  'Siapa komikus pencipta karakter superhero Gundala Putra Petir yang pertama terbit pada 1969?',
  'Which comic artist created the Indonesian superhero Gundala Putra Petir in 1969?',
  '["R.A. Kosasih", "Widodo Nur Slamet (Wid NS)", "Ganes TH", "Harya Suraminata (Hasmi)"]'::jsonb,
  '["R.A. Kosasih", "Widodo Nur Slamet (Wid NS)", "Ganes TH", "Harya Suraminata (Hasmi)"]'::jsonb,
  3,
  'Nama Gundala berasal dari kata Jawa "gundolo" (petir). Hasmi memadukan legenda Ki Ageng Selo dengan inspirasi superhero klasik saat menciptakan Sancaka.',
  'Named after the Javanese word "gundolo" (lightning), Gundala blends the legend of Ki Ageng Selo with classic superhero motifs.',
  'curated', 'id-pop-24', true
),
(
  'pop_culture_id', 'hard',
  'Siapa pencipta serial boneka legendaris Si Unyil yang pertama tayang di TVRI pada 1981?',
  'Who created the classic Indonesian puppet series Si Unyil, which premiered on TVRI in 1981?',
  '["Arswendo Atmowiloto", "Drs. Suyadi (Pak Raden)", "Rano Karno", "Deddy Mizwar"]'::jsonb,
  '["Arswendo Atmowiloto", "Drs. Suyadi (Pak Raden)", "Rano Karno", "Deddy Mizwar"]'::jsonb,
  1,
  'Diproduksi PPFN dan tayang perdana 5 April 1981 di TVRI, Drs. Suyadi tidak hanya mencipta tetapi juga mengisi suara tokoh pemarah berkumis tebal Pak Raden.',
  'Produced by PPFN and debuting on April 5, 1981 on TVRI, Drs. Suyadi also voiced the famously grumpy, mustachioed character Pak Raden.',
  'curated', 'id-pop-25', true
),
(
  'pop_culture_id', 'hard',
  'Pada tahun berapa Majalah anak-anak Bobo pertama kali terbit di Indonesia?',
  'In what year was the Indonesian edition of children''s magazine Bobo first published?',
  '["1968", "1973", "1979", "1983"]'::jsonb,
  '["1968", "1973", "1979", "1983"]'::jsonb,
  1,
  'Majalah Bobo edisi Indonesia terbit perdana 14 April 1973 atas prakarsa P.K. Ojong dan Jakob Oetama, mengadaptasi karakter kelinci biru asal Belanda (terbit sejak 1968).',
  'First printed on April 14, 1973 by Kompas Gramedia founders P.K. Ojong and Jakob Oetama, it adapted the blue rabbit character that debuted in the Netherlands in 1968.',
  'curated', 'id-pop-26', true
),
(
  'pop_culture_id', 'hard',
  'Iklan stasiun TV ikonik "RCTI Oke" yang menampilkan ibu pedagang mengacungkan jempol diambil di pasar terapung kota mana?',
  'The iconic "RCTI Oke" TV ident featuring a woman giving a thumbs-up from a boat was filmed at a floating market in which city?',
  '["Pontianak", "Palembang", "Banjarmasin", "Samarinda"]'::jsonb,
  '["Pontianak", "Palembang", "Banjarmasin", "Samarinda"]'::jsonb,
  2,
  'Sosok tersebut adalah almarhumah Hj. Noor Parida (Acil Ida), pedagang di Pasar Terapung Kuin, Banjarmasin, dalam iklan yang tayang perdana tahun 1995.',
  'The beloved figure was the late Hj. Noor Parida (Acil Ida), a vendor at Banjarmasin''s Kuin Floating Market, in an ident that premiered in 1995.',
  'curated', 'id-pop-27', true
),
(
  'pop_culture_id', 'hard',
  'Siapa pencipta lagu "Lilin-Lilin Kecil" yang melambungkan nama Chrisye pada LCLR Prambors 1977?',
  'Who wrote the timeless song "Lilin-Lilin Kecil," performed by Chrisye for Prambors'' 1977 Youth Songwriting Competition?',
  '["Jockie Soerjoprajogo", "Eros Djarot", "Guruh Soekarnoputra", "James F. Sundah"]'::jsonb,
  '["Jockie Soerjoprajogo", "Eros Djarot", "Guruh Soekarnoputra", "James F. Sundah"]'::jsonb,
  3,
  'James F. Sundah menulis melodinya bersama lirik dibantu adiknya Linda, sementara Jockie Soerjoprajogo mengaransemen musiknya. Lagu ini menempati posisi #13 lagu Indonesia terbaik versi Rolling Stone Indonesia.',
  'James F. Sundah composed the melody with lyrics assisted by his sister Linda, while Jockie Soerjoprajogo arranged the music. It ranked #13 on Rolling Stone Indonesia''s all-time list.',
  'curated', 'id-pop-28', true
),
(
  'pop_culture_id', 'hard',
  'Tanggal berapa TransJakarta Koridor 1 (Blok M–Kota) resmi mulai beroperasi?',
  'On what date did TransJakarta Corridor 1 (Blok M–Kota) officially begin operating?',
  '["15 Januari 2004", "1 Juni 2006", "20 Mei 2003", "10 November 2005"]'::jsonb,
  '["January 15, 2004", "June 1, 2006", "May 20, 2003", "November 10, 2005"]'::jsonb,
  0,
  'Koridor berwarna merah ini awalnya membentang sekitar 12,5 km dan menjadi jalur BRT pertama di Jakarta, lalu mulai beroperasi 24 jam sejak 1 Juni 2014.',
  'This red-coded line originally stretched roughly 12.5 km as Jakarta''s pioneering BRT corridor and switched to 24-hour service on June 1, 2014.',
  'curated', 'id-pop-29', true
),
(
  'pop_culture_id', 'hard',
  'Berapa jumlah pengemudi ojek saat Gojek pertama kali berdiri lewat sistem call center telepon pada 2010?',
  'How many motorcycle taxi drivers did Gojek start with when it launched as a phone call center in 2010?',
  '["5 pengemudi", "10 pengemudi", "20 pengemudi", "50 pengemudi"]'::jsonb,
  '["5 drivers", "10 drivers", "20 drivers", "50 drivers"]'::jsonb,
  2,
  'Bermodal 1 call center manual dan 20 pengemudi (diresmikan 13 Oktober 2010), Gojek meluncurkan aplikasi Android/iOS pada 7 Januari 2015 sebelum jadi unicorn pertama Indonesia pada 2016.',
  'Starting on October 13, 2010 with 1 manual call center and 20 drivers, Gojek launched its Android/iOS app on January 7, 2015 and became Indonesia''s first unicorn in 2016.',
  'curated', 'id-pop-30', true
),

-- === EASY: GEN Z ID POP CULTURE (10) ===
(
  'pop_culture_id', 'easy',
  'Siapa saja tiga personel utama podcast tongkrongan Grind Boys yang identik dengan salam #SEKUT?',
  'Who are the three main hosts of the hangout podcast Grind Boys, known for the sign-off #SEKUT?',
  '["Gofar Hilman, Rico Lubis, dan Wancoy", "Gofar Hilman, Arie Kriting, dan Boris Bokir", "Rico Lubis, Desta, dan Vincent", "Gofar Hilman, Praz Teguh, dan Oza Rangkuti"]'::jsonb,
  '["Gofar Hilman, Rico Lubis, and Wancoy", "Gofar Hilman, Arie Kriting, and Boris Bokir", "Rico Lubis, Desta, and Vincent", "Gofar Hilman, Praz Teguh, and Oza Rangkuti"]'::jsonb,
  0,
  'Grind Boys rutin tayang di kanal YouTube Gofar Hilman dan pada 2026 sudah melampaui episode 297.',
  'Grind Boys airs regularly on Gofar Hilman''s YouTube channel and surpassed episode 297 in 2026.',
  'curated', 'id-pop-31', true
),
(
  'pop_culture_id', 'easy',
  'Siapa kreator konten sekaligus pendiri dan CEO promotor olahraga tarung Byon Combat?',
  'Which content creator founded and serves as CEO of combat sports promotion Byon Combat?',
  '["Paris Pernandes", "Jekson Karmela (Kkajhe)", "Yoshua Marcellos (Celloszxz)", "Aziz Calim"]'::jsonb,
  '["Paris Pernandes", "Jekson Karmela (Kkajhe)", "Yoshua Marcellos (Celloszxz)", "Aziz Calim"]'::jsonb,
  2,
  'Yoshua Marcellos alias Celloszxz meluncurkan Byon Combat Showbiz Vol. 1 pada 14 Juni 2023 dan mengembangkannya hingga ekspansi regional Asia.',
  'Yoshua Marcellos, known as Celloszxz, launched Byon Combat Showbiz Vol. 1 on June 14, 2023 and scaled it across Southeast Asia.',
  'curated', 'id-pop-32', true
),
(
  'pop_culture_id', 'easy',
  'Program live streaming maraton (subathon) viral Marapthon diprakarsai oleh siapa bersama grup AAA Clan?',
  'Who spearheaded the viral marathon livestream (subathon) series Marapthon alongside AAA Clan?',
  '["Windah Basudara", "Reza Arap (YB)", "Aldean Tegar (DEANKT)", "Mister Aloy"]'::jsonb,
  '["Windah Basudara", "Reza Arap (YB)", "Aldean Tegar (DEANKT)", "Mister Aloy"]'::jsonb,
  1,
  'Marapthon tayang di kanal YouTube Reza Arap (Reza Oktovian) selama tiga musim dari akhir 2024 hingga Mei 2026.',
  'Marapthon streamed on Reza Arap''s (Reza Oktovian) YouTube channel across three seasons from late 2024 to May 2026.',
  'curated', 'id-pop-33', true
),
(
  'pop_culture_id', 'easy',
  'Apa julukan khas penggemar sekaligus penonton setia YouTuber gaming Windah Basudara?',
  'What is the signature nickname for gaming YouTuber Windah Basudara''s loyal viewers?',
  '["Pasukan Bar-Bar", "Sobat Mabar", "Geng Adik-Adik", "Bocil Kematian"]'::jsonb,
  '["Pasukan Bar-Bar", "Sobat Mabar", "Geng Adik-Adik", "Bocil Kematian"]'::jsonb,
  3,
  'Windah Basudara juga terkenal dengan sapaan pembuka "Halo Adik-adik" serta siaran langsung game horor dan kasual.',
  'Windah Basudara is also famous for his opening greeting "Halo Adik-adik" and chaotic horror/casual livestreams.',
  'curated', 'id-pop-34', true
),
(
  'pop_culture_id', 'easy',
  'Perpaduan genre musik apa yang dipopulerkan lagu viral "Garam & Madu (Sakit Dadaku)" oleh Tenxi, Naykilla, dan Jemsii?',
  'Which hybrid music genre was popularized by Tenxi, Naykilla, and Jemsii''s viral hit "Garam & Madu (Sakit Dadaku)"?',
  '["Hipdut (Hip-hop dan Dangdut)", "Koplo-Jazz", "City Pop Sunda", "Hyper-Campursari"]'::jsonb,
  '["Hipdut (Hip-hop and Dangdut)", "Koplo-Jazz", "Sundanese City Pop", "Hyper-Campursari"]'::jsonb,
  0,
  'Hipdut memadukan ketukan hip-hop/elektronik dengan nuansa dangdut. Lagu rilisan akhir 2024 ini menembus puncak tangga lagu Indonesia dan Malaysia.',
  'Hipdut blends hip-hop and electronic beats with dangdut rhythms. Released in late 2024, the track topped charts in both Indonesia and Malaysia.',
  'curated', 'id-pop-35', true
),
(
  'pop_culture_id', 'easy',
  'Sebelum sukses menjadi film box office, siniar (podcast) Agak Laen digawangi oleh empat komika siapa?',
  'Before becoming a box-office film franchise, which four stand-up comedians hosted the Agak Laen podcast?',
  '["Rigen, Rispo, Hifdzi, dan Mamat", "Pandji, Ernest, Raditya, dan Ryan", "Bene Dion, Oki Rengga, Indra Jegel, dan Boris Bokir", "Surya Insomnia, Imam Darto, Omesh, dan Angga Nggok"]'::jsonb,
  '["Rigen, Rispo, Hifdzi, and Mamat", "Pandji, Ernest, Raditya, and Ryan", "Bene Dion, Oki Rengga, Indra Jegel, and Boris Bokir", "Surya Insomnia, Imam Darto, Omesh, and Angga Nggok"]'::jsonb,
  2,
  'Keempatnya juga menulis serta membawakan lagu tema "Agak Laen" yang masuk nominasi Piala Citra FFI 2024.',
  'The quartet also wrote and performed the theme song "Agak Laen," earning a 2024 Indonesian Film Festival (FFI) nomination.',
  'curated', 'id-pop-36', true
),
(
  'pop_culture_id', 'easy',
  'Siapa juara Clash of Champions by Ruangguru Season 1 (2024) yang mengalahkan Axel Giovanni Hartanto di final?',
  'Who won Ruangguru''s Clash of Champions Season 1 (2024), defeating Axel Giovanni Hartanto in the finale?',
  '["Xaviera Putri (KAIST)", "Shakira Amirah (UI)", "Maxwell Salvador (UNAIR)", "Sandy Kristian (NUS)"]'::jsonb,
  '["Xaviera Putri (KAIST)", "Shakira Amirah (UI)", "Maxwell Salvador (UNAIR)", "Sandy Kristian (NUS)"]'::jsonb,
  1,
  'Shakira Amirah adalah mahasiswi Fakultas Kedokteran Universitas Indonesia yang tampil tenang di episode puncak 17 Agustus 2024.',
  'Shakira Amirah, a Universitas Indonesia medical student, stayed composed to claim the title in the August 17, 2024 finale.',
  'curated', 'id-pop-37', true
),
(
  'pop_culture_id', 'easy',
  'Apa judul album studio perdana Bernadya yang dirilis Juni 2024 dan memecahkan rekor harian Spotify Indonesia?',
  'What is the title of Bernadya''s June 2024 debut studio album that broke daily Spotify Indonesia streaming records?',
  '["Terlintas", "Untungnya, Hidup Baik-Baik Saja", "Berhenti Berharap", "Sialnya, Hidup Harus Tetap Berjalan"]'::jsonb,
  '["Terlintas", "Untungnya, Hidup Baik-Baik Saja", "Berhenti Berharap", "Sialnya, Hidup Harus Tetap Berjalan"]'::jsonb,
  3,
  'Pada 12 Agustus 2024, album ini dan Bernadya sekaligus memecahkan dua rekor Spotify Indonesia untuk jumlah stream terbanyak dalam satu hari.',
  'On August 12, 2024, Bernadya and this album broke two Spotify Indonesia records simultaneously for most streams in a single day.',
  'curated', 'id-pop-38', true
),
(
  'pop_culture_id', 'easy',
  'Pasangan host siapa yang identik dengan program podcast Ramadan "Login" di kanal YouTube Close The Door?',
  'Which host duo became synonymous with the Ramadan talk show "Login" on the Close The Door YouTube channel?',
  '["Habib Ja''far dan Onadio Leonardo", "Habib Ja''far dan Praz Teguh", "Deddy Corbuzier dan Coki Pardede", "Mamat Alkatiri dan Abdur Arsyad"]'::jsonb,
  '["Habib Ja''far and Onadio Leonardo", "Habib Ja''far and Praz Teguh", "Deddy Corbuzier and Coki Pardede", "Mamat Alkatiri and Abdur Arsyad"]'::jsonb,
  0,
  'Diskusi lintas iman bertema santai ini jadi tontonan wajib ngabuburit; Boris Bokir juga turut bergabung pada musim berikutnya.',
  'This lighthearted interfaith Ramadan series became a viral favorite, later joined by comedian Boris Bokir in subsequent seasons.',
  'curated', 'id-pop-39', true
),
(
  'pop_culture_id', 'easy',
  'Istilah meme viral apa yang muncul saat Ramadan 2024 untuk menyebut tren warga non-Muslim ikut berburu jajanan buka puasa sejak sore?',
  'Which viral meme term from Ramadan 2024 described non-Muslims joining the afternoon rush for iftar snacks?',
  '["Ngabuburit Hunt", "Bazar 15:00", "War Takjil", "Serbu Kolak"]'::jsonb,
  '["Ngabuburit Hunt", "Bazar 15:00", "War Takjil", "Serbu Kolak"]'::jsonb,
  2,
  'Candaan "nonis sudah berburu jam 3 sore saat yang puasa masih lemas" bahkan sempat ikut dikomentari figur publik dan pejabat sebagai wujud toleransi hangat.',
  'Jokes about non-Muslim neighbors lining up at 3 p.m. while fasting folks were still tired turned into a celebrated symbol of warm coexistence.',
  'curated', 'id-pop-40', true
),

-- === MEDIUM: GEN Z ID POP CULTURE (10) ===
(
  'pop_culture_id', 'medium',
  'Dari sekolah menengah mana persahabatan Gofar Hilman, Rico "Spinboy" Lubis, dan Wancoy (Grind Boys) bermula pada angkatan 2001?',
  'Which Jakarta high school did Grind Boys'' Gofar Hilman, Rico "Spinboy" Lubis, and Wancoy graduate from in 2001?',
  '["SMAN 70 Jakarta", "SMAN 3 Jakarta", "SMAN 8 Jakarta", "SMAN 6 Jakarta"]'::jsonb,
  '["SMAN 70 Jakarta", "SMAN 3 Jakarta", "SMAN 8 Jakarta", "SMAN 6 Jakarta"]'::jsonb,
  1,
  'Persahabatan lebih dari dua dekade itu sering diangkat dalam konten nostalgia alumni SMA 3 Jakarta 2001 bersama teman seangkatan mereka.',
  'Their two-decade-plus friendship regularly spawns nostalgic reunion episodes featuring their SMAN 3 Jakarta class of 2001.',
  'curated', 'id-pop-41', true
),
(
  'pop_culture_id', 'medium',
  'Siapa yang memenangkan duel kickboxing panas melawan Jekson Karmela (Kkajhe) lewat tendangan ke rusuk di ronde pertama Byon Combat Showbiz Vol. 3?',
  'Who won the heated kickboxing bout against Jekson Karmela (Kkajhe) via a first-round spinning kick to the ribs at Byon Combat Showbiz Vol. 3?',
  '["Randy Pangalila", "Jefri Nichol", "Aziz Calim", "Surya Dharma"]'::jsonb,
  '["Randy Pangalila", "Jefri Nichol", "Aziz Calim", "Surya Dharma"]'::jsonb,
  0,
  'Pertarungan di Tennis Indoor Senayan pada 22 Juni 2024 itu sempat memperlihatkan Randy terdesak sebelum membalikkan keadaan dalam satu ronde.',
  'Held at Tennis Indoor Senayan on June 22, 2024, the bout saw Randy absorb heavy early pressure before ending it with a stunning first-round kick.',
  'curated', 'id-pop-42', true
),
(
  'pop_culture_id', 'medium',
  'Berapa lama durasi tayang nonstop Marapthon Season 3: The Last Tale yang digelar dari 8 Februari hingga 20 Mei 2026?',
  'How many nonstop days did Marapthon Season 3: The Last Tale stream from February 8 to May 20, 2026?',
  '["69 hari", "90 hari", "101 hari", "120 hari"]'::jsonb,
  '["69 days", "90 days", "101 days", "120 days"]'::jsonb,
  2,
  'Sebagai penutup trilogi, AAA Clan juga menggelar acara penutupan bertajuk "Festivaaal Marapthon: The Last Tale" di Istora Senayan pada 20 Mei 2026.',
  'To cap off the trilogy, AAA Clan staged a closing event titled "Festivaaal Marapthon: The Last Tale" at Istora Senayan on May 20, 2026.',
  'curated', 'id-pop-43', true
),
(
  'pop_culture_id', 'medium',
  'Apa nama julukan rumah studio yang digunakan AAA Clan selama siaran 69 hari Marapthon Season 2 (2025)?',
  'What nickname was given to the studio house used by AAA Clan during the 69-day Marapthon Season 2 (2025)?',
  '["Going Merry", "Grand Line House", "Club House YB", "Thousand Sunny"]'::jsonb,
  '["Going Merry", "Grand Line House", "Club House YB", "Thousand Sunny"]'::jsonb,
  3,
  'Sesi siaran Musim 2 bertajuk "Welcome To Thousand Sunny" ini bahkan masuk jajaran teratas livestream paling banyak ditonton di kuartal pertama 2025 versi Streams Charts.',
  'Season 2''s "Welcome To Thousand Sunny" run ranked among the world''s most-watched YouTube livestreams in Q1 2025 per Streams Charts.',
  'curated', 'id-pop-44', true
),
(
  'pop_culture_id', 'medium',
  'Siapa model utama dalam video klip lagu "Gala Bunga Matahari" karya Sal Priadi yang rilis Agustus 2024?',
  'Who starred as the lead model in Sal Priadi''s "Gala Bunga Matahari" music video released in August 2024?',
  '["Ameena", "Gempi", "Cipung (Rayyanza)", "Rafathar"]'::jsonb,
  '["Ameena", "Gempi", "Cipung (Rayyanza)", "Rafathar"]'::jsonb,
  1,
  'Kehadiran Gempi (putri Gading Marten dan Gisella Anastasia) ikut membuat video klip rilisan 8 Agustus 2024 ini viral hingga menembus 100 juta tayangan.',
  'Gempi''s heartfelt appearance helped push the August 8, 2024 music video past 100 million views on YouTube.',
  'curated', 'id-pop-45', true
),
(
  'pop_culture_id', 'medium',
  'Kapan platform edukasi digital Malaka Project yang dipimpin CEO Ferry Irwandi bersama 8 pendiri lain resmi diluncurkan?',
  'When did Malaka Project, led by CEO Ferry Irwandi alongside 8 co-founders, officially launch?',
  '["20 Oktober 2023", "17 Agustus 2022", "10 November 2024", "1 Mei 2023"]'::jsonb,
  '["October 20, 2023", "August 17, 2022", "November 10, 2024", "May 1, 2023"]'::jsonb,
  0,
  'Peluncuran digelar di Djakarta Theater bersama 8 co-founder lain termasuk Jerome Polin, Cania Citta, Dea Anugrah, Coki Pardede, dan Fathia Izzati.',
  'Launched at Djakarta Theater, its 8 co-founders included Jerome Polin, Cania Citta, Dea Anugrah, Coki Pardede, and Fathia Izzati.',
  'curated', 'id-pop-46', true
),
(
  'pop_culture_id', 'medium',
  'Apa nama ajang sportstainment Vindes Sport pada 12 November 2022 yang mempertemukan Deddy Mahendra Desta vs Raffi Ahmad?',
  'What was the title of the November 12, 2022 Vindes Sport event featuring Deddy Mahendra Desta vs. Raffi Ahmad?',
  '["Tepok Bulu", "Bahkan Voli", "Takraw Mania", "Tiba-Tiba Tenis"]'::jsonb,
  '["Tepok Bulu", "Bahkan Voli", "Takraw Mania", "Tiba-Tiba Tenis"]'::jsonb,
  3,
  'Digelar usai kesuksesan Tepok Bulu 2022, acara ini dibuka partai ganda campuran Wulan/Gading melawan Enzy/Dion.',
  'Following the success of Tepok Bulu 2022, the event opened with a mixed-doubles clash between Wulan/Gading and Enzy/Dion.',
  'curated', 'id-pop-47', true
),
(
  'pop_culture_id', 'medium',
  'Trio komika GJLS yang merambah layar lebar lewat "GJLS: Ibuku Ibu-Ibu" (2025) dan "GJLS: Berapi-Api" (2026) terdiri dari siapa saja?',
  'Which comedy trio forms GJLS, starring in "GJLS: Ibuku Ibu-Ibu" (2025) and "GJLS: Berapi-Api" (2026)?',
  '["Abdur, Mamat, dan Arie Kriting", "Praz Teguh, Yono Bakrie, dan Arif Brata", "Rigen Rakelna, Ananta Rispo, dan Hifdzi Khoir", "Bintang Emon, Indra Jegel, dan Marshel"]'::jsonb,
  '["Abdur, Mamat, and Arie Kriting", "Praz Teguh, Yono Bakrie, and Arif Brata", "Rigen Rakelna, Ananta Rispo, and Hifdzi Khoir", "Bintang Emon, Indra Jegel, and Marshel"]'::jsonb,
  2,
  'Mereka mulai membentuk GJLS pada 2019 dan merilis episode siniar perdana pada Juli 2020 sebelum naik ke bioskop (GJLS: Berapi-Api rilis 5 November 2026).',
  'They formed GJLS in 2019 and launched their first podcast episode in July 2020 before transitioning to theatrical comedies (GJLS: Berapi-Api premiered Nov 5, 2026).',
  'curated', 'id-pop-48', true
),
(
  'pop_culture_id', 'medium',
  'Di kanal YouTube mana siniar populer PWK (Podcast Warung Kopi) yang ikonik dengan host Praz Teguh tayang?',
  'On which YouTube channel did the wildly popular PWK (Podcast Warung Kopi) hosted by Praz Teguh air?',
  '["Majelis Lucu Indonesia", "HAS Creative", "Tema Indonesia", "Tuah Kreasi"]'::jsonb,
  '["Majelis Lucu Indonesia", "HAS Creative", "Tema Indonesia", "Tuah Kreasi"]'::jsonb,
  1,
  'Dengan konsep obrolan warung kopi santai, sejumlah episodenya seperti bersama dr. Tirta dan Praz bercerita masa sekolah menembus belasan juta views.',
  'Set in a casual roadside coffee stall, standout episodes—including dr. Tirta''s appearance—amassed tens of millions of views.',
  'curated', 'id-pop-49', true
),
(
  'pop_culture_id', 'medium',
  'Apa judul album studio Juicy Luicy yang dirilis Juni 2024 dan memuat hits kolaborasi "Sialan" bersama Adrian Khalif?',
  'What is the title of Juicy Luicy''s June 2024 album featuring the hit collaboration "Sialan" with Adrian Khalif?',
  '["Nonfiksi", "Sentimental", "Malam Minggu", "Lampu Kuning"]'::jsonb,
  '["Nonfiksi", "Sentimental", "Malam Minggu", "Lampu Kuning"]'::jsonb,
  0,
  'Dirilis 28 Juni 2024 oleh E-motion Entertainment, versi live "Sialan" bersama Mahalini juga melampaui 120 juta tayangan YouTube.',
  'Released on June 28, 2024 via E-motion Entertainment, a live rendition of "Sialan" featuring Mahalini also topped 120 million YouTube views.',
  'curated', 'id-pop-50', true
),

-- === HARD: GEN Z ID POP CULTURE (10) ===
(
  'pop_culture_id', 'hard',
  'Pada duel ulang main event Byon Combat Showbiz Vol. 1 (14 Juni 2023), siapa yang keluar sebagai pemenang?',
  'In the main-event rematch at Byon Combat Showbiz Vol. 1 (June 14, 2023), who emerged victorious?',
  '["Paris Pernandes", "Randy Pangalila", "Yunus Sasmita", "Jekson Karmela (Kkajhe)"]'::jsonb,
  '["Paris Pernandes", "Randy Pangalila", "Yunus Sasmita", "Jekson Karmela (Kkajhe)"]'::jsonb,
  3,
  'Kemenangan ini menjadi pembalasan Kkajhe setelah sebelumnya kalah dari Paris Pernandes di ajang Holywings Sports Show (HSS) 2022.',
  'The win avenged Kkajhe''s earlier loss to Paris Pernandes at the 2022 Holywings Sports Show (HSS).',
  'curated', 'id-pop-51', true
),
(
  'pop_culture_id', 'hard',
  'Badan sanksi olahraga bela diri mana yang menaungi dan menstandardisasi format aturan baru "Kickstriking" milik Byon Combat?',
  'Which sanctioning body oversees and standardizes Byon Combat''s "Kickstriking" combat ruleset?',
  '["Komite Tinju Nusantara (KTN)", "Uni Combat Council (UCC)", "Southeast Asia Striker Guild (SASG)", "Indonesia Combat Federation (ICF)"]'::jsonb,
  '["Komite Tinju Nusantara (KTN)", "Uni Combat Council (UCC)", "Southeast Asia Striker Guild (SASG)", "Indonesia Combat Federation (ICF)"]'::jsonb,
  1,
  'Kickstriking memperbolehkan serangan siku dengan batasan tertentu agar tempo duel selalu cepat dan agresif.',
  'Kickstriking allows regulated elbow strikes to keep fights fast-paced and aggressive.',
  'curated', 'id-pop-52', true
),
(
  'pop_culture_id', 'hard',
  'Bagaimana hasil akhir partai puncak Byon Combat Showbiz Vol. 6 (22 November 2025) antara Ronal Siahaan vs Putra Abdullah?',
  'What was the official result of the Byon Combat Showbiz Vol. 6 main event (November 22, 2025) between Ronal Siahaan and Putra Abdullah?',
  '["Ronal Siahaan menang KO ronde 3", "Putra Abdullah menang angka mutlak", "Imbang (draw) setelah 5 ronde", "Dihentikan karena cedera bahu"]'::jsonb,
  '["Ronal Siahaan won by KO in round 3", "Putra Abdullah won by unanimous decision", "Draw after 5 rounds", "Stopped due to a shoulder injury"]'::jsonb,
  2,
  'Hasil imbang perdana di Kickstriking itu memicu duel ulang mereka untuk sabuk Byon Kickstriking Asia di Byon Combat Showbiz Vol. 7, WTC Kuala Lumpur (25 April 2026).',
  'The first-ever draw in Kickstriking set up a headline rematch for the Byon Kickstriking Asia Title at Byon Combat Showbiz Vol. 7 in Kuala Lumpur (April 25, 2026).',
  'curated', 'id-pop-53', true
),
(
  'pop_culture_id', 'hard',
  'Sebelum dikenal sebagai streamer AAA Clan di Marapthon, Yukatheo (Yuka) dan Ade Ariyanto (Ibot) adalah mantan pro player esport game apa?',
  'Before joining AAA Clan on Marapthon, which esport were Yukatheo (Yuka) and Ade Ariyanto (Ibot) former pro players in?',
  '["DOTA 2", "VALORANT", "Mobile Legends", "PUBG Mobile"]'::jsonb,
  '["DOTA 2", "VALORANT", "Mobile Legends", "PUBG Mobile"]'::jsonb,
  0,
  'Keduanya bagian dari 9 personel inti AAA Clan bersama Reza Arap, Tierison (Jot), Garry Ang, Mister Aloy, Tepe46, Bravyson (Vconk), dan Niko Junius.',
  'Both belong to the 9-member core of AAA Clan alongside Reza Arap, Tierison (Jot), Garry Ang, Mister Aloy, Tepe46, Bravyson (Vconk), and Niko Junius.',
  'curated', 'id-pop-54', true
),
(
  'pop_culture_id', 'hard',
  'Lagu "Garam & Madu (Sakit Dadaku)" peraih Karya Produksi Terbaik-Terbaik AMI Awards 2025 masuk dalam album milik Tenxi & Jemsii berjudul apa?',
  'AMI Awards 2025 Production Work of the Year winner "Garam & Madu (Sakit Dadaku)" appears on which Tenxi & Jemsii album?',
  '["AntiNRML Vol. 1", "Bintang 5", "Puting Beliung", "Kasih Aba-Aba"]'::jsonb,
  '["AntiNRML Vol. 1", "Bintang 5", "Puting Beliung", "Kasih Aba-Aba"]'::jsonb,
  2,
  'Album "Puting Beliung" dirilis oleh kolektif AntiNRML pada 18 Agustus 2025.',
  'Released by the AntiNRML collective on August 18, 2025, the album is titled "Puting Beliung."',
  'curated', 'id-pop-55', true
),
(
  'pop_culture_id', 'hard',
  'Siapa pemenang Clash of Champions by Ruangguru Season 2 (2025) yang mengalahkan Keisha Rochelline Simorangkir di babak final?',
  'Who won Ruangguru''s Clash of Champions Season 2 (2025), defeating Keisha Rochelline Simorangkir in the final?',
  '["Phillip Maxwell (BINUS)", "Vannes Wijaya (NTU)", "David S (U of T)", "Haikal Maulana (ITB)"]'::jsonb,
  '["Phillip Maxwell (BINUS)", "Vannes Wijaya (NTU)", "David S (U of T)", "Haikal Maulana (ITB)"]'::jsonb,
  1,
  'Musim kedua tayang 29 Juni – 23 Agustus 2025 dan mempertemukan 80 peserta dari kampus dalam dan luar negeri.',
  'Season 2 ran from June 29 to August 23, 2025 and featured 80 university contestants from Indonesia and abroad.',
  'curated', 'id-pop-56', true
),
(
  'pop_culture_id', 'hard',
  'Lagu apa yang meraih Piala Citra FFI 2025 untuk Pencipta Lagu Tema Terbaik lewat film "Sore: Istri dari Masa Depan"?',
  'Which song won the 2025 FFI Citra Award for Best Theme Song through the film "Sore: Istri dari Masa Depan"?',
  '["Selalu Ada di Nadimu — Jumbo", "Berakhir di Aku — Idgitaf", "Sorai — Nadin Amizah", "Terbuang dalam Waktu — Barasuara"]'::jsonb,
  '["Selalu Ada di Nadimu — Jumbo", "Berakhir di Aku — Idgitaf", "Sorai — Nadin Amizah", "Terbuang dalam Waktu — Barasuara"]'::jsonb,
  3,
  'Karya Gerald Situmorang, Iga Massardi, dan Asteriska ini sempat memicu diskusi seru warganet karena rilis perdana 8 Agustus 2023 sebelum dipilih Yandy Laurens untuk film Sore.',
  'Written by Gerald Situmorang, Iga Massardi, and Asteriska, it sparked debate as it originally debuted August 8, 2023 before Yandy Laurens selected it for Sore.',
  'curated', 'id-pop-57', true
),
(
  'pop_culture_id', 'hard',
  'Tim esports Indonesia mana yang menjuarai edisi perdana Mobile Legends M1 World Championship 2019 di Kuala Lumpur?',
  'Which Indonesian esports team won the inaugural Mobile Legends M1 World Championship in Kuala Lumpur in 2019?',
  '["EVOS Legends", "RRQ Hoshi", "ONIC Esports", "Alter Ego"]'::jsonb,
  '["EVOS Legends", "RRQ Hoshi", "ONIC Esports", "Alter Ego"]'::jsonb,
  0,
  'EVOS Legends menaklukkan sesama wakil Indonesia RRQ 4–3 di grand final (Bo7), dengan Eko "Oura" Julianto dinobatkan sebagai Finals MVP.',
  'EVOS Legends edged fellow Indonesian finalist RRQ 4–3 in the best-of-seven grand final, with Eko "Oura" Julianto named Finals MVP.',
  'curated', 'id-pop-58', true
),
(
  'pop_culture_id', 'hard',
  'Pada rentang musim berapa ONIC Esports mencetak rekor empat gelar juara MPL Indonesia secara berturut-turut (4-peat)?',
  'Across which consecutive seasons did ONIC Esports set a record with four straight MPL Indonesia titles (4-peat)?',
  '["Season 6–9", "Season 8–11", "Season 10–13", "Season 12–15"]'::jsonb,
  '["Season 6–9", "Season 8–11", "Season 10–13", "Season 12–15"]'::jsonb,
  2,
  'Gelar keempat diraih Fnatic ONIC usai mengalahkan EVOS Glory 4–2 pada grand final MPL ID Season 13 (9 Juni 2024).',
  'Fnatic ONIC sealed the fourth title by beating EVOS Glory 4–2 in the MPL ID Season 13 grand final on June 9, 2024.',
  'curated', 'id-pop-59', true
),
(
  'pop_culture_id', 'hard',
  'Apa nama acara perpisahan Waseda Boys (Jerome Polin, Tomo, Yusuke, dan Otsuka) yang digelar di Gandaria City pada Maret 2024?',
  'What was the title of Waseda Boys'' (Jerome Polin, Tomo, Yusuke, and Otsuka) farewell meet-and-greet at Gandaria City in March 2024?',
  '["Mantappu Day", "Wanderland", "Waseda Finale", "Arigato Jakarta"]'::jsonb,
  '["Mantappu Day", "Wanderland", "Waseda Finale", "Arigato Jakarta"]'::jsonb,
  1,
  'Digelar di Piazza Gandaria City, Jakarta Selatan pada Maret 2024, acara ini menutup perjalanan kolaborasi mereka.',
  'Held at Piazza, Gandaria City, South Jakarta in March 2024, the event closed out their iconic collaborative run.',
  'curated', 'id-pop-60', true
)
ON CONFLICT (external_id) DO NOTHING;
