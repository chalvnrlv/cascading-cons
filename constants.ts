
import { Pegawai, Nasabah, TrackingBerkas } from './types';

export const MOCK_PEGAWAI: Pegawai[] = [
    { nip: '1001', nama: 'Andi Wijaya', kode_ao: 'A1' },
    { nip: '1002', nama: 'Budi Santoso', kode_ao: 'A2' },
    { nip: '1003', nama: 'Citra Lestari', kode_ao: 'B1' },
];

export const MOCK_NASABAH: Nasabah[] = [
    { id: 1, nama_nasabah: 'PT Sejahtera Abadi', pipeline_pembiayaan: 500000000, realisasi_pembiayaan: 450000000, skim_pembiayaan: 'KUR', topup: false, new: true, jenis_usaha: 'Konstruksi', pegawai_nip: '1001' },
    { id: 2, nama_nasabah: 'CV Makmur Jaya', pipeline_pembiayaan: 250000000, realisasi_pembiayaan: 250000000, skim_pembiayaan: 'KPR', topup: true, new: false, jenis_usaha: 'Perdagangan', pegawai_nip: '1001' },
    { id: 3, nama_nasabah: 'UD Sumber Rejeki', pipeline_pembiayaan: 100000000, realisasi_pembiayaan: 0, skim_pembiayaan: 'Mikro', topup: false, new: true, jenis_usaha: 'Restoran', pegawai_nip: '1002' },
    { id: 4, nama_nasabah: 'Warung Ibu Susi', pipeline_pembiayaan: 50000000, realisasi_pembiayaan: 50000000, skim_pembiayaan: 'Mikro', topup: false, new: true, jenis_usaha: 'Warung Makan', pegawai_nip: '1003' },
    { id: 5, nama_nasabah: 'Toko Kelontong Pak Eko', pipeline_pembiayaan: 75000000, realisasi_pembiayaan: 0, skim_pembiayaan: 'KUR', topup: false, new: true, jenis_usaha: 'Toko Kelontong', pegawai_nip: '1001' },
];

export const MOCK_TRACKING: TrackingBerkas[] = [
    { ID: 1, tgl_checklist: '2024-07-01', tgl_pembiayaan: '2024-07-10', komite_l: false, komite_t: true, realisasi_pembiayaan: '2024-07-20', nasabah_id: 1, nasabah_pegawai_nip: '1001' },
    { ID: 2, tgl_checklist: '2024-06-15', tgl_pembiayaan: '2024-06-25', komite_l: false, komite_t: true, realisasi_pembiayaan: '2024-07-05', nasabah_id: 2, nasabah_pegawai_nip: '1001' },
    { ID: 3, tgl_checklist: '2024-07-05', tgl_pembiayaan: '2024-07-15', komite_l: true, komite_t: false, realisasi_pembiayaan: null, nasabah_id: 3, nasabah_pegawai_nip: '1002' },
    { ID: 4, tgl_checklist: '2024-07-20', tgl_pembiayaan: '2024-07-25', komite_l: false, komite_t: true, realisasi_pembiayaan: '2024-08-01', nasabah_id: 4, nasabah_pegawai_nip: '1003' },
];