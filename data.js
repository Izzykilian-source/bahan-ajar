// Isi 39 halaman. Koordinat memakai ruang 2000 x 1125, sama dengan ukuran halaman PDF.
// Bentuk: ['r',x,y,lebar,tinggi,radius] | ['c',cx,cy,r] | ['p',[x,y],...] | ['m',bentuk,bentuk]
const SENSES = ['Mata', 'Telinga', 'Hidung', 'Lidah', 'Kulit'];
const START_OF = [9, 13, 17, 21, 25];
const CHAPTERS = [
  { n: 'Pembuka', a: 1, b: 8 }, { n: 'Mata', a: 9, b: 12, i: 'mata' }, { n: 'Telinga', a: 13, b: 16, i: 'telinga' },
  { n: 'Hidung', a: 17, b: 20, i: 'hidung' }, { n: 'Lidah', a: 21, b: 24, i: 'lidah' }, { n: 'Kulit', a: 25, b: 28, i: 'kulit' },
  { n: 'Kesimpulan', a: 29, b: 30 }, { n: 'Kuis', a: 31, b: 39 },
];

const SIGNS = [
  [[1331, 318], [1778, 294], [1863, 357], [1788, 428], [1335, 441]],
  [[1331, 453], [1790, 440], [1868, 497], [1790, 570], [1335, 576]],
  [[1329, 588], [1788, 582], [1868, 642], [1790, 708], [1333, 708]],
  [[1328, 720], [1785, 717], [1860, 777], [1788, 847], [1332, 838]],
  [[1330, 853], [1783, 850], [1860, 912], [1783, 986], [1333, 972]],
];
// Papan petunjuk: `turn` = indra yang giliran dijelajahi (5 = semua selesai)
const hub = (turn, dx, t) => ({
  amb: 'leaf', t,
  hs: SIGNS.map((pts, i) => ({ l: SENSES[i], s: ['p', ...pts.map(([x, y]) => [x + dx, y])], a: 'sign', i, turn })),
});
const circles = (...cs) => cs.map((c, i) => ({ l: SENSES[i], s: ['c', ...c], a: 'name' }));
// Halaman "Harus Dirawat dan Dijaga"
const care = (h, good, g, bad, b, ys, hh) => ({
  h, lists: [[good, g], ['Jangan Dilakukan', b]],
  hs: [...g.map((l, i) => ({ l, s: ['r', bad[0], ys[i] - hh / 2, bad[1], hh, hh / 2], a: 'row' })),
       ...b.map((l, i) => ({ l, s: ['r', bad[2], ys[i] - hh / 2, bad[3], hh, hh / 2], a: 'row', no: 1 }))],
});

const PAGES = [null,
/* 1 */ { h: 'Bahan Ajar Pancaindra', t: ['Mari Menjelajah Bersama Owi'], amb: 'leaf', hs: [
  { l: 'START', s: ['r', 733, 943, 541, 160, 66], a: 'next', main: 1 },
  ...[[[1525, 432], [1860, 410], [1913, 462], [1868, 520], [1528, 535]], [[1525, 545], [1862, 533], [1914, 580], [1868, 638], [1528, 647]],
     [[1525, 655], [1865, 650], [1914, 700], [1868, 752], [1528, 757]], [[1525, 768], [1862, 770], [1912, 815], [1865, 868], [1530, 868]],
     [[1535, 880], [1858, 880], [1913, 930], [1858, 990], [1535, 980]]].map((p, i) => ({ l: SENSES[i], s: ['p', ...p], a: 'reveal', i, y: [472, 588, 702, 818, 933][i] }))] },
/* 2 */ { h: 'Capaian & Tujuan Pembelajaran', hs: [
  { l: 'Capaian Pembelajaran (CP)', d: 'Peserta didik menganalisis hubungan antara bentuk serta fungsi bagian tubuh pada manusia (pancaindra).', s: ['r', 141, 279, 825, 646, 66], a: 'row' },
  { l: 'Tujuan Pembelajaran (TP)', d: 'Menganalisis jenis-jenis serta fungsi pancaindra pada manusia', s: ['r', 1036, 279, 826, 646, 66], a: 'row' },
  ...[[112, 112, 48], [1898, 114, 48], [112, 1014, 48], [1887, 1018, 48], [996, 1042, 52]].map((c, i) => ({ l: SENSES[i], s: ['c', ...c], a: 'name', q: 1 }))] },
/* 3 */ { h: 'Halo!', t: ['Namaku Owi. Aku akan menjadi pemandumu menjelajah pancaindra bersama Made.', 'Ayo ikut aku!'], amb: 'leaf', hs: [
  { l: 'AYO MULAI', s: ['r', 1301, 797, 451, 134, 52], a: 'next', main: 1 }] },
/* 4 */ { h: 'Menurutmu, apa yang dirasakan Made?', amb: 'smoke', hs: [
  { l: 'Kendaraan', s: ['r', 0, 500, 920, 460, 60], a: 'fx', f: 'horn', q: 1, bare: 1 },
  { l: 'Hidung Made', s: ['c', 1205, 590, 62], a: 'fx', f: 'smokeNose', at: [1205, 590], q: 1, bare: 1 },
  { l: 'Telinga Made', s: ['c', 1352, 520, 62], a: 'fx', f: 'earWaves', at: [1352, 515], q: 1, bare: 1 }] },
/* 5 */ { h: 'Ayo Kita Cari Tahu!', amb: 'leaf', hs: [
  { l: 'Panca Indra', s: ['p', [1116, 404], [1306, 412], [1500, 432], [1588, 492], [1508, 567], [1121, 550]], a: 'next', main: 1 }] },
/* 6 */ { h: 'Apa yang dirasakan Made tadi berkaitan dengan pancaindra kita, lho!', hs:
  circles([1016, 477, 70], [1173, 477, 70], [1328, 446, 72], [1489, 474, 72], [1649, 519, 76]) },
/* 7 */ { h: 'Panca itu lima.', t: ['Pancaindra adalah lima alat tubuh kita untuk mengenal dunia.'], hs:
  circles([484, 194, 88], [708, 242, 90], [995, 130, 90], [1277, 186, 91], [1522, 278, 96]) },
/* 8 */ hub(0, 0, ['Ayo menjelajah pancaindra berurutan! Pencet papan Mata terlebih dahulu ya!']),
/* 9 */ { t: ['Ingat Made di jalan tadi? Made bisa melihat jalanan yang macet dan ramai kendaraan karena Made memiliki mata.'], amb: 'smoke', hs: [
  { l: 'Mata Made', s: ['r', 1005, 200, 265, 145, 70], a: 'fx', f: 'look', ring: [[1068, 274, 54], [1194, 270, 58]], bare: 1 },
  { l: 'Kendaraan', s: ['r', 0, 500, 420, 370, 40], a: 'fx', f: 'horn', q: 1, bare: 1 }] },
/* 10 */ { t: ['Mata berfungsi untuk melihat. Di dalam mata ada bagian-bagian yang menangkap cahaya, lalu mengirim sinyal ke otak.'], hs: [
  { l: 'Kornea', s: ['r', 868, 238, 162, 70, 18], a: 'spot', line: 'M1030 279Q1078 290 1103 360', e: [1103, 360] },
  { l: 'Pupil', s: ['r', 849, 391, 131, 69, 18], a: 'spot', line: 'M980 428Q1015 432 1034 451', e: [1034, 451] },
  { l: 'Iris', s: ['r', 861, 523, 116, 67, 18], a: 'spot', line: 'M976 558Q1025 555 1060 521', e: [1060, 521] },
  { l: 'Retina', s: ['r', 905, 648, 148, 66, 18], a: 'spot', line: 'M1052 682Q1105 670 1120 618', e: [1120, 618] },
  { l: 'Sinyal cahaya', s: ['r', 1402, 356, 234, 69, 20], a: 'signal', path: 'M1275 488C1370 505 1400 462 1470 465S1560 505 1650 505', col: '#ffb02e', snd: 'ketuk' },
  { l: 'Otak', s: ['m', ['r', 1670, 380, 276, 242, 112], ['r', 1730, 631, 138, 67, 20]], a: 'name' }] },
/* 11 */ care('Mata Harus Dirawat dan Dijaga', 'Cara Merawat Mata',
  ['Membaca dengan jarak cukup', 'Membaca di tempat yang terang', 'Istirahat dari layar HP', 'Makan sayur dan buah'], [124, 806, 1040, 836],
  ['Mengucek mata dengan tangan kotor', 'Membaca sambil tiduran', 'Melihat layar terlalu dekat', 'Bermain benda tajam dekat mata'], [755, 850, 945, 1040], 90),
/* 12 */ hub(1, 0, ['Hebat! Kamu sudah menjelajah Mata. Ayo kita menjelajah pancaindra lainnya! Pencet papan petunjuknya ya!']),
/* 13 */ { t: ['Ingat Made di jalan tadi? Made bisa mendengar suara kendaraan yang bising karena Made memiliki telinga.'], amb: 'smoke', hs: [
  { l: 'Telinga Made', s: ['c', 1316, 288, 78], a: 'fx', f: 'earTraffic', at: [1316, 288], ring: [[1318, 280, 76]], bare: 1 },
  { l: 'Kendaraan', s: ['r', 0, 500, 420, 370, 40], a: 'fx', f: 'horn', q: 1, bare: 1 }] },
/* 14 */ { t: ['Telinga berfungsi untuk mendengar. Telinga memiliki bagian-bagian yang bertugas menyerap suara dan mengirimkan sinyal suara ke otak.'], hs: [
  { l: 'Daun Telinga', s: ['r', 1401, 213, 253, 78, 20], a: 'spot', line: 'M1402 254Q1345 256 1305 343', e: [1305, 343] },
  { l: 'Lubang Telinga', s: ['r', 965, 614, 263, 76, 20], a: 'spot', line: 'M1135 614Q1200 540 1302 509', e: [1302, 509] },
  { l: 'Gendang Telinga', s: ['r', 1321, 689, 289, 75, 20], a: 'spot', line: 'M1450 688Q1440 600 1412 527', e: [1412, 527] },
  { l: 'Sinyal suara ke otak', s: ['r', 1672, 460, 230, 206, 98], a: 'signal', path: 'M1050 480C1180 500 1320 530 1450 505S1590 480 1640 560T1690 590', col: '#4aa3ee', snd: 'gema' }] },
/* 15 */ care('Telinga Harus Dirawat dan Dijaga', 'Cara Merawat Telinga',
  ['Bersihkan daun telinga dengan kain lembut', 'Dengarkan suara dengan volume cukup', 'Menjauh dari suara yang terlalu bising', 'Periksa ke dokter jika telinga sakit'], [98, 872, 1062, 838],
  ['Mengorek telinga dengan peniti', 'Memasukkan benda kecil ke telinga', 'Mendengar musik terlalu keras', 'Berteriak dekat telinga teman'], [751, 846, 939, 1033], 88),
/* 16 */ hub(2, 3, ['Hebat! Kamu sudah menjelajah Mata dan Telinga. Ayo kita menjelajah pancaindra lainnya! Pencet papan petunjuknya ya!']),
/* 17 */ { t: ['Ingat Made di jalan tadi? Made bisa mencium bau asap dan debu karena Made memiliki hidung.'], amb: 'smoke', hs: [
  { l: 'Hidung Made', s: ['c', 1130, 335, 76], a: 'fx', f: 'smokeNose', at: [1130, 335], ring: [[1130, 338, 72]], bare: 1 },
  { l: 'Kendaraan', s: ['r', 0, 480, 420, 390, 40], a: 'fx', f: 'horn', q: 1, bare: 1 }] },
/* 18 */ { t: ['Hidung berfungsi untuk mencium bau. Dengan hidung, kita bisa membedakan bau harum dan bau tidak sedap.'], hs: [
  { l: 'Lubang Hidung', s: ['r', 963, 191, 238, 71, 20], a: 'spot', line: 'M1120 262Q1135 308 1196 320', e: [1196, 320] },
  { l: 'Bulu Hidung', s: ['r', 926, 328, 201, 73, 20], a: 'spot', line: 'M1070 402Q1090 458 1166 467', e: [1172, 470] },
  { l: 'Saraf Penciuman', s: ['r', 1441, 281, 256, 74, 20], a: 'spot', line: 'M1441 320Q1345 325 1326 397', e: [1326, 397] },
  { l: 'Sinyal bau', s: ['p', [1385, 660], [1518, 622], [1566, 618], [1572, 652], [1530, 672], [1400, 706]], a: 'signal', path: 'M1200 470C1290 470 1330 540 1365 612C1410 565 1480 525 1645 548', col: '#5aa9f0', snd: 'asap' },
  { l: 'Otak', s: ['r', 1643, 476, 262, 236, 108], a: 'name' }] },
/* 19 */ care('Hidung Harus Dirawat dan Dijaga', 'Cara Merawat Hidung',
  ['Memakai masker saat berdebu', 'Membersihkan hidung dengan lembut', 'Menjauh dari asap dan bau menyengat', 'Periksa ke dokter jika hidung sakit'], [130, 822, 1054, 790],
  ['Memasukkan benda kecil ke hidung', 'Mengorek hidung dengan jari kotor', 'Mencium bau menyengat dari dekat', 'Membuang ingus sembarangan'], [796, 877, 956, 1035], 77),
/* 20 */ hub(3, 6, ['Hebat! Kamu sudah menjelajah Mata, Telinga, dan Hidung. Ayo kita menjelajah pancaindra lainnya! Pencet papan petunjuknya ya!']),
/* 21 */ { t: ['Ingat Made di jalan tadi? Made mencium aroma asap yang menyengat. Aroma itu membuat mulut dan lidah Made terasa pahit dan tidak enak.'], amb: 'smoke', hs: [
  { l: 'Lidah Made', s: ['c', 1148, 358, 80], a: 'fx', f: 'smokeNose', at: [1150, 355], ring: [[1142, 358, 80]], bare: 1 },
  { l: 'Kendaraan', s: ['r', 0, 500, 420, 370, 40], a: 'fx', f: 'horn', q: 1, bare: 1 }] },
/* 22 */ { t: ['Karena lidah berfungsi untuk merasakan rasa. Asap yang menyengat masuk ke mulut dan mengenai lidah, jadi lidah Made terasa pahit dan tidak enak.'], hs: [
  { l: 'Manis', s: ['m', ['c', 1155, 249, 95], ['r', 1069, 324, 161, 66, 22]], a: 'taste', path: 'M1250 240Q1335 240 1372 300', ink: '#e0567a' },
  { l: 'Asin', s: ['m', ['c', 1812, 249, 98], ['r', 1735, 332, 150, 67, 22]], a: 'taste', path: 'M1712 272Q1650 280 1612 318', ink: '#1d62b8' },
  { l: 'Asam', s: ['m', ['c', 1093, 663, 95], ['r', 1012, 746, 159, 69, 22]], a: 'taste', path: 'M1092 552Q1100 445 1238 430', ink: '#d99a00' },
  { l: 'Pahit', s: ['m', ['c', 1808, 688, 118], ['r', 1712, 768, 181, 75, 24]], a: 'taste', path: 'M1818 552Q1800 450 1685 432', ink: '#3c8a2e' },
  { l: 'Permukaan Lidah', s: ['r', 1357, 156, 295, 71, 20], a: 'spot', line: 'M1497 227L1443 352', e: [1443, 352] },
  { l: 'Kuncup Pengecap', s: ['m', ['r', 1324, 726, 296, 70, 20], ['c', 1588, 600, 110]], a: 'spot', line: 'M1473 727L1535 658', e: [1535, 658], zoom: [1588, 600, 110] }] },
/* 23 */ care('Lidah Harus Dirawat dan Dijaga', 'Cara Merawat Lidah',
  ['Membersihkan lidah saat menyikat gigi', 'Berkumur dengan air bersih', 'Makan makanan yang bersih dan sehat', 'Minum air putih yang cukup'], [110, 848, 1046, 836],
  ['Makan makanan yang terlalu panas', 'Makan makanan yang kotor', 'Menjilat benda yang kotor', 'Menggigit lidah dengan sengaja'], [678, 791, 903, 1016], 100),
/* 24 */ hub(4, 9, ['Hebat! Tinggal satu lagi. Ayo kita menjelajah Kulit! Pencet papan petunjuknya ya!']),
/* 25 */ { t: ['Ingat Made di jalan tadi? Made merasa panas terik matahari dan kulitnya terasa gatal kena debu karena Made memiliki kulit.'], amb: 'smoke', hs: [
  { l: 'Kulit Made', s: ['c', 1243, 552, 76], a: 'fx', f: 'itch', at: [1243, 552], ring: [[1241, 543, 66]], bare: 1 },
  { l: 'Matahari', s: ['c', 113, 97, 96], a: 'fx', f: 'sun', at: [113, 97], q: 1 },
  { l: 'Kendaraan', s: ['r', 0, 500, 420, 370, 40], a: 'fx', f: 'horn', q: 1, bare: 1 }] },
/* 26 */ { t: ['Kulit berfungsi untuk merasakan sentuhan. Dengan kulit, kita bisa merasakan panas, dingin, kasar, dan halus.'], hs: [
  { l: 'Panas', s: ['r', 1002, 59, 378, 402, 82], a: 'touch', f: 'panas' }, { l: 'Dingin', s: ['r', 1423, 59, 388, 402, 82], a: 'touch', f: 'es' },
  { l: 'Kasar', s: ['r', 1002, 488, 378, 370, 82], a: 'touch', f: 'batu' }, { l: 'Halus', s: ['r', 1423, 488, 388, 370, 82], a: 'touch', f: 'bulu' }] },
/* 27 */ care('Kulit Harus Dirawat dan Dijaga', 'Cara Merawat Kulit',
  ['Mandi dua kali sehari', 'Mencuci tangan dengan sabun', 'Memakai pakaian yang bersih', 'Memakai topi saat panas terik'], [118, 830, 1048, 838],
  ['Menggaruk kulit terlalu keras', 'Bermain di tempat yang kotor', 'Memegang benda yang sangat panas', 'Memakai pakaian yang kotor'], [775, 864, 952, 1042], 86),
/* 28 */ { ...hub(5, 12, ['Hebat! Kamu sudah menjelajah semua pancaindra: Mata, Telinga, Hidung, Lidah, dan Kulit!']), party: 1 },
/* 29 */ { h: 'Kesimpulan Penjelajahan Kita', hs: [
  ...['Mata untuk melihat', 'Telinga untuk mendengar', 'Hidung untuk mencium bau', 'Lidah untuk merasakan rasa', 'Kulit untuk merasakan sentuhan']
    .map((l, i) => ({ l, s: ['m', ['c', 1050, 293 + i * 121.8, 58], ['r', 1040, 241 + i * 121.8, 834, 106, 48]], a: 'row' })),
  { l: 'Fun Fact:', d: 'Hidung dan lidah bekerja sama! Coba jepit hidungmu pelan-pelan, lalu makan permen. Rasanya jadi kurang manis, kan? Ayo coba sekarang!', s: ['r', 90, 878, 1794, 232, 74], a: 'row' }] },
/* 30 */ { h: 'Sampai Jumpa di Petualangan Berikutnya!', t: ['Jangan lupa jaga pancaindramu ya!'], amb: 'leaf', hs: [] },
/* 31 */ { h: 'Ayo Tes Pengetahuanmu!', t: ['Jawab 5 soal seru tentang pancaindra ya!'], amb: 'leaf', hs: [
  { l: 'MULAI KUIS', s: ['r', 620, 941, 752, 162, 72], a: 'next', main: 1 },
  ...circles([373, 412, 88], [239, 579, 88], [1660, 459, 88], [1771, 620, 88], [1586, 747, 88]).map(h => ({ ...h, q: 1 }))] },
/* 32 */ { h: 'Soal 1: Susun Kata Ini Ya!', t: ['Indra untuk melihat adalah...'], quiz: 'letters', hs: [] },
/* 33 */ { h: 'Soal 2: Tebak Gambar Ini!', t: ['Made mendengar suara klakson. Indra apa yang Made gunakan?'], quiz: 'choice', hs: [
  { l: 'Mata', s: ['r', 287, 941, 434, 166, 80], a: 'answer' }, { l: 'Telinga', s: ['r', 743, 941, 459, 166, 80], a: 'answer', ok: 1 }, { l: 'Hidung', s: ['r', 1224, 941, 460, 166, 80], a: 'answer' },
  { l: 'Klakson', s: ['r', 1055, 330, 455, 370, 70], a: 'fx', f: 'horn', q: 1, bare: 1 }] },
/* 34 */ { h: 'Soal 3: Dengarkan Suaranya!', t: ['Pencet tombolnya, lalu tebak suara apa itu?'], quiz: 'sound', hs: [
  { l: 'Putar suara', s: ['c', 840, 480, 112], a: 'play', main: 1 },
  { l: 'Klakson', s: ['r', 229, 813, 480, 290, 56], a: 'answer', k: 'klakson' }, { l: 'Burung', s: ['r', 757, 813, 480, 290, 56], a: 'answer', k: 'burung' }, { l: 'Hujan', s: ['r', 1285, 813, 483, 290, 56], a: 'answer', k: 'hujan' }] },
/* 35 */ { h: 'Soal 4: Pikirkan Dulu Ya!', t: ['Kenapa lidah Made terasa pahit padahal Made tidak makan?'], quiz: 'choice', hs: [
  { l: 'Karena asap masuk ke mulut dan mengenai lidah', p: 'A', s: ['m', ['c', 852, 711, 64], ['r', 840, 647, 792, 153, 70]], a: 'answer', ok: 1 },
  { l: 'Karena Made lapar', p: 'B', s: ['m', ['c', 850, 878, 61], ['r', 840, 815, 773, 129, 60]], a: 'answer' },
  { l: 'Karena Made melihat mobil', p: 'C', s: ['m', ['c', 848, 1020, 60], ['r', 838, 958, 771, 128, 60]], a: 'answer' }] },
/* 36 */ { h: 'Soal 5: Seret ke Made Ya!', t: ['Made mau pergi ke jalan berdebu dan panas. Seret benda yang tepat ke tubuh Made!', 'Ayo bantu Made!'], amb: 'leaf', quiz: 'dress', hs: [] },
/* 37 */ { h: 'Coba Lagi Ya!', t: ['Lihat lagi ya, benda apa untuk mata, hidung, dan kepala Made?'], amb: 'leaf', hs: [
  { l: 'COBA LAGI', s: ['r', 697, 961, 610, 140, 48], a: 'go', to: 36, main: 1 }] },
/* 38 */ { h: 'Hebat! Jawabanmu Benar!', t: ['Sekarang Made terlindungi dari debu dan panas!'], amb: 'leaf', party: 1, hs: [] },
/* 39 */ { h: 'Kamu Hebat!', t: ['Kamu sudah menyelesaikan kuis pancaindra!'], amb: 'leaf', party: 2, hs: [
  { l: 'MAIN LAGI', s: ['r', 465, 943, 514, 142, 68], a: 'go', to: 31, main: 1 },
  { l: 'SELESAI', s: ['r', 1019, 943, 477, 142, 68], a: 'finish' }] },
];

// Posisi potongan gambar [x, y, lebar, tinggi]
const CUTS = {"1":{"made":[879.9,461.9,436.5,477.5],"owi":[277.3,515.6,722.7,584.0]},"2":{},"3":{"made":[619.1,458.0,502.0,606.4],"owi":[38.1,384.8,697.3,655.3]},"4":{"made":[1080.1,318.4,430.7,770.5]},"5":{"owi":[449.2,386.7,742.2,663.1]},"6":{"owi":[458.0,411.1,734.4,672.9]},"7":{"owi":[555.7,191.4,867.2,689.5]},"8":{"owi":[134.8,430.7,780.3,594.7]},"9":{"made":[988.3,14.6,473.6,858.4],"owi":[425.8,518.6,438.5,354.5]},"10":{"made":[12.7,27.3,881.8,849.6]},"11":{"made":[530.3,155.3,440.4,445.3],"owi":[954.1,198.2,542.0,402.3]},"12":{"owi":[135.7,430.7,779.3,594.7]},"13":{"made":[991.2,14.6,470.7,858.4],"owi":[429.7,518.6,438.5,354.5]},"14":{"made":[136.7,20.5,833.0,855.5]},"15":{"made":[530.3,197.3,417.0,413.1],"owi":[1006.8,258.8,397.5,351.6]},"16":{"owi":[132.8,430.7,782.2,597.7]},"17":{"made":[993.2,15.6,467.8,857.4],"owi":[434.6,519.5,434.6,353.5]},"18":{"made":[167.0,22.5,661.1,853.5]},"19":{"made":[466.8,165.0,394.5,463.9],"owi":[998.0,275.4,604.5,353.5]},"20":{"owi":[130.9,431.6,785.2,598.6]},"21":{"made":[994.1,13.7,470.7,862.3],"owi":[425.8,520.5,444.3,355.5]},"22":{"made":[140.6,8.8,746.1,870.1]},"23":{"made":[568.4,141.6,418.0,377.0],"owi":[1017.6,216.8,395.5,303.7]},"24":{"owi":[127.9,431.6,788.1,600.6]},"25":{"made":[981.4,20.5,472.7,852.5],"owi":[428.7,519.5,444.3,353.5]},"26":{"made":[116.2,52.7,803.7,823.2]},"27":{"owi":[1094.7,281.2,335.9,359.4]},"28":{"owi":[135.7,432.6,758.8,602.5]},"29":{"made":[80.1,171.9,450.2,701.2],"owi":[462.9,371.1,481.4,502.9]},"30":{"made":[929.7,474.6,545.9,650.4],"owi":[363.3,514.6,559.6,581.1]},"31":{"made":[1031.2,283.2,545.9,531.2],"owi":[306.6,400.4,672.9,414.1]},"32":{"owi":[1497.1,752.9,429.7,372.1],"t0":[577.1,891.6,203.1,200.2],"t1":[796.9,890.6,194.3,188.5],"t2":[1007.8,891.6,197.3,185.5],"t3":[1219.7,896.5,199.2,198.2]},"33":{"made":[449.2,252.0,414.1,491.2],"owi":[1634.8,810.5,365.2,314.5]},"34":{"owi":[281.2,311.5,460.9,362.3]},"35":{"made":[138.7,391.6,488.3,669.9],"owi":[1510.7,747.1,489.3,377.9]},"36":{"owi":[1538.1,703.1,460.0,312.5],"topi":[611.3,892.6,198.2,136.7],"masker":[907.2,918.0,186.5,119.1],"kacamata":[1185.5,924.8,194.3,99.6]},"37":{"made":[712.9,238.3,533.2,586.9],"owi":[1457.0,519.5,495.1,305.7]},"38":{"made":[911.1,271.5,647.5,653.3],"owi":[236.3,460.9,693.4,463.9]},"39":{"made":[1082.0,420.9,466.8,518.6],"owi":[270.5,506.8,669.9,432.6]},"benar":[300.0,20.0,1430.0,260.0],"coba":[425.0,15.0,1195.0,270.0]};
// Sayap & lengan: [nama, x, y, lebar, tinggi, poros x, poros y]
const PARTS = {"1owi":[["s1",277.3,626.9,279.3,303.7,542,880]],"3owi":[["s1",38.1,460.0,286.1,390.6,312,805]],"3made":[["l",907.2,584.0,213.9,341.8,972,884]],"5owi":[["s1",449.2,445.3,252.9,365.2,692,768]],"6owi":[["s1",458.0,472.6,259.8,353.5,706,792]],"7owi":[["s1",555.7,298.8,296.9,374.0,838,605],["s2",1144.6,312.5,278.3,360.4,1156,606]],"30owi":[["s1",363.3,550.7,249.0,360.4,600,852]],"30made":[["l",929.7,524.4,200.2,316.4,1112,808]],"31made":[["l",1344.7,310.5,232.4,332.0,1376,612]],"31owi":[["s1",306.6,520.5,260.7,293.9,558,750],["s2",805.6,502.0,173.8,266.6,816,716]],"8owi":[["s1",134.8,537.1,279.3,336.9,397,806],["s2",687.5,642.6,227.5,229.5,697,815]],"12owi":[["s1",135.7,537.1,278.3,336.9,397,806],["s2",687.5,642.6,227.5,229.5,697,815]],"16owi":[["s1",132.8,537.1,279.3,336.9,395,806],["s2",685.5,643.6,229.5,230.5,695,815]],"20owi":[["s1",130.9,538.0,279.3,336.9,393,806],["s2",683.6,644.5,232.4,230.5,693,815]],"24owi":[["s1",127.9,539.0,279.3,335.9,390,806],["s2",680.6,644.5,235.4,232.4,690,815]],"28owi":[["s1",135.7,533.2,278.3,340.8,392,806]]};
// Kelopak mata tertutup
const LIDS = {"1owi":[602.5,699.2,189.5,78.1],"1made":[1000.0,639.6,145.5,73.2],"3owi":[386.7,580.1,224.6,89.8],"3made":[758.7,630.9,144.5,62.5],"7owi":[917.0,387.7,211.9,84.0],"8owi":[474.6,618.2,210.0,79.1],"9owi":[553.7,640.7,143.6,70.3],"9made":[1050.8,229.4,177.7,85.0],"10made":[300.8,374.0,361.3,153.3],"11owi":[1088.9,344.7,145.5,59.6],"11made":[679.7,360.4,183.6,65.4],"12owi":[483.4,617.2,202.1,78.1],"13owi":[563.5,640.7,138.7,64.5],"13made":[1053.7,237.3,178.7,76.2],"14made":[282.2,379.9,315.4,151.4],"15owi":[1141.6,378.9,132.8,56.6],"15made":[600.6,378.9,161.1,73.2],"16owi":[468.7,613.3,214.8,83.0],"17owi":[563.5,645.5,144.5,59.6],"18made":[404.3,366.2,316.4,133.8],"19owi":[1181.6,409.2,159.2,78.1],"19made":[612.3,366.2,184.6,76.2],"20owi":[468.8,619.1,212.9,78.1],"21owi":[558.6,649.4,149.4,64.5],"23owi":[1085.0,335.9,136.7,55.7],"23made":[740.3,296.9,147.5,57.6],"24owi":[470.7,616.2,204.1,85.9],"25owi":[563.5,645.5,145.5,66.4],"27owi":[1143.5,390.6,116.2,47.9],"28owi":[471.6,617.2,187.5,81.1],"29owi":[601.6,527.4,159.2,69.3],"29made":[270.5,387.7,168.9,68.4],"30owi":[652.4,666.0,192.4,83.0],"30made":[1169.0,664.1,150.4,70.3],"31owi":[602.5,550.8,161.1,84.0],"31made":[1105.4,477.5,161.1,69.3],"32owi":[1649.4,879.9,147.5,65.4],"33owi":[1758.8,923.8,126.0,49.8],"33made":[664.0,420.0,158.2,70.3],"34owi":[466.7,438.5,156.2,77.1],"35owi":[1701.1,864.3,126.0,58.6],"36owi":[1672.9,805.6,127.0,54.7],"37owi":[1650.4,626.9,120.1,67.4],"38owi":[545.9,613.2,176.8,93.8],"39owi":[572.3,650.4,172.9,88.9],"5owi":[781.2,571.3,190.4,73.2],"6owi":[765.6,595.7,194.3,75.2],"26made":[329.1,322.2,241.2,106.4]};
// Benda di halaman 26
const ITEMS = {"panas":[1046,78,292,280],"dingin":[1484,114,278,232],"kasar":[1040,524,308,228],"halus":[1492,518,248,234]};
// Garis bawah tiap teks [x0, x1, y]
const LINES = {"11":[[233,719,771],[233,771,865],[233,603,961],[233,607,1057],[1148,1726,771],[1148,1549,865],[1148,1584,961],[1148,1687,1056]],"15":[[206,864,764],[206,826,859],[205,821,953],[206,762,1048],[1169,1678,765],[1169,1740,860],[1169,1671,954],[1169,1656,1048]],"19":[[229,784,814],[229,908,893],[229,930,973],[230,858,1053],[1152,1800,813],[1152,1795,893],[1152,1812,972],[1152,1716,1053]],"23":[[224,818,692],[225,660,805],[224,811,917],[224,659,1030],[1155,1705,692],[1155,1597,806],[1155,1578,918],[1155,1669,1039]],"27":[[217,584,791],[217,741,879],[217,727,968],[217,732,1057],[1141,1653,790],[1142,1656,879],[1141,1774,976],[1141,1639,1057]],"29":[[1134,1617,315],[1131,1749,437],[1135,1789,560],[1135,1799,683],[1135,1844,803],[325,568,958]],"2":[[255,862,470],[1140,1756,470]]};
// Ukuran tulisan papan
const WORDS = [[150,60],[215,78],[211,80],[165,64],[149,66]];
// Gelombang dari rekaman: durasi & amplitudo
const WAVES = {"klakson":{"d":2.05,"v":[0.0,0.2,0.75,0.97,1.0,0.93,0.9,0.84,0.85,0.82,0.76,0.54,0.46,0.37,0.29,0.19,0.14,0.08,0.03,0.03,0.02,0.01,0.01,0.01,0.08,0.67,0.85,0.98,0.95,0.91,0.82,0.81,0.8,0.81,0.8,0.81,0.81,0.84,0.86,0.88,0.86,0.86,0.85,0.86,0.87,0.87,0.88,0.85,0.83,0.81,0.65,0.47,0.36,0.29,0.19,0.13,0.07,0.02,0.02,0.01,0.0,0.0,0.0,0.0]},"burung":{"d":5.0,"v":[0.02,0.04,0.04,0.06,0.06,0.04,0.07,0.04,0.05,0.04,0.05,0.38,0.26,0.5,0.43,0.34,0.4,0.29,0.34,0.16,0.35,0.47,0.31,0.16,0.19,0.3,0.13,0.35,0.54,0.54,0.2,0.1,0.04,0.04,0.05,0.13,0.23,0.15,0.04,0.03,0.08,0.26,0.55,0.31,0.07,0.04,0.08,0.47,0.86,0.18,0.06,0.05,0.37,1.0,0.67,0.11,0.05,0.1,0.95,0.68,0.16,0.02,0.01,0.0]},"hujan":{"d":5.0,"v":[0.11,0.28,0.4,0.65,0.76,1.0,0.83,0.73,0.87,0.85,0.78,0.87,0.83,0.81,0.8,0.81,0.74,0.93,0.83,0.73,0.78,0.81,0.77,0.79,0.74,0.77,0.7,0.8,0.8,0.93,0.92,0.77,0.9,0.83,0.7,0.85,0.84,0.78,0.79,0.89,0.83,0.7,0.83,0.78,0.84,0.68,0.75,0.83,0.88,0.75,0.93,0.71,0.62,0.57,0.47,0.48,0.33,0.27,0.2,0.18,0.13,0.07,0.03,0.01]}};
// Warna tepi tiap halaman
const EDGE = ["#839b37","#dbeefd","#8f9d46","#9fa37f","#8ea566","#e0d5b3","#d9cda8","#949f4d","#afb189","#fdf8f0","#fdf8ec","#93a04a","#b0b284","#f3f4e9","#f4f5e9","#96a545","#aab284","#fbf8ec","#fdf8ec","#9aa841","#b2b480","#fdf9f0","#f9f9eb","#9daa3c","#acb680","#e8f2e8","#f6f7ed","#a1ab3a","#d8e9c6","#8bbc4a","#85ad59","#d9e5c0","#f4f2e1","#e2ebd3","#c8cfba","#8cb553","#8dbb4e","#89b653","#8bbc4d"];
