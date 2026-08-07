/**
 * mapReferenceLayers.js
 * Data rujukan/demo untuk lapisan tambahan Peta Operasi (Fasa 6):
 * Zon Memancing, Terumbu Buatan, Kawasan Larangan, dan VMS.
 *
 * PENTING — kejujuran data: tiada satu pun daripada lapisan ini disumber
 * daripada pangkalan data GIS rasmi Jabatan Perikanan Malaysia (JPM) atau
 * sistem VMS sebenar — kedua-duanya adalah sistem kerajaan yang tidak
 * mempunyai API awam. Semuanya dilabel dengan jelas sebagai "Demo" atau
 * "Ilustrasi" dalam UI, dan TIDAK sepatutnya digunakan untuk keputusan
 * penguatkuasaan sebenar.
 *
 *   - FISHING_ZONE_RINGS: gelang jarak ilustrasi berasaskan ambang batu
 *     nautika yang biasa diterbitkan di bawah Akta Perikanan 1985
 *     (Zon A 0-5nb, Zon B 5-12nb, Zon C 12-30nb) — disahkan bersesuaian
 *     dengan kes penguatkuasaan sebenar (cth. sekatan 12nb, 15nb) yang
 *     dilaporkan oleh Maritim Malaysia. Ini BUKAN sempadan bertahap-tinjau
 *     rasmi — bentuk sebenar zon mengikut garis pantai, bukan bulatan
 *     ringkas. Untuk sempadan tepat, rujuk gazet rasmi JPM.
 *   - ARTIFICIAL_REEFS / RESTRICTED_AREAS / VMS_DEMO_VESSELS: titik
 *     ilustrasi berhampiran stesen sahaja, untuk menunjukkan bagaimana
 *     lapisan ini akan berfungsi apabila disambungkan kepada data rasmi.
 */

const NM_TO_M = 1852;

/** Titik rujukan pantai anggaran berhampiran stesen, asas untuk gelang zon. */
const COASTAL_REFERENCE = { lat: 3.0450, lon: 101.3400 };

export const FISHING_ZONE_RINGS = [
  {
    key: 'zon-a',
    name: 'Zon A (0\u20135 batu nautika)',
    radiusM: 5 * NM_TO_M,
    note: 'Untuk bot pukat tunda dan pukat tarik adalah dilarang; kawasan nelayan pantai/tradisional sahaja.',
  },
  {
    key: 'zon-b',
    name: 'Zon B (5\u201312 batu nautika)',
    radiusM: 12 * NM_TO_M,
    note: 'Bot komersial kelas B dan ke bawah dibenarkan, tertakluk syarat lesen.',
  },
  {
    key: 'zon-c',
    name: 'Zon C (12\u201330 batu nautika)',
    radiusM: 30 * NM_TO_M,
    note: 'Bot komersial kelas C dibenarkan, tertakluk syarat lesen.',
  },
];

export const ARTIFICIAL_REEFS = [
  {
    name: 'Terumbu Buatan Demo 1',
    lat: 2.9600,
    lon: 101.3300,
    note: 'Lokasi ilustrasi sahaja \u2014 rujuk pangkalan data Program Terumbu Tiruan JPM untuk lokasi sebenar.',
  },
  {
    name: 'Terumbu Buatan Demo 2',
    lat: 3.0600,
    lon: 101.4500,
    note: 'Lokasi ilustrasi sahaja \u2014 rujuk pangkalan data Program Terumbu Tiruan JPM untuk lokasi sebenar.',
  },
];

export const RESTRICTED_AREAS = [
  {
    name: 'Kawasan Larangan Demo',
    lat: 3.0100,
    lon: 101.4200,
    radiusM: 1200,
    note: 'Zon ilustrasi sahaja (cth. konsep taman laut/rizab laut di bawah Akta Perikanan 1985) \u2014 bukan sempadan rasmi.',
  },
];

export const VMS_DEMO_VESSELS = [
  {
    name: 'KM Bahagia (Demo VMS)', lat: 3.045, lon: 101.355, vesselClass: 'Kelas B', lastReportMin: 6,
  },
  {
    name: 'KM Setia (Demo VMS)', lat: 2.965, lon: 101.375, vesselClass: 'Kelas C', lastReportMin: 14,
  },
];

export { COASTAL_REFERENCE };
