import React, { useMemo, useState, useEffect } from 'react';
import { Pegawai, Nasabah, TrackingBerkas, PegawaiWithNasabah, NasabahWithTracking, LatestProgress } from '../types';
import { LogoutIcon, PlusIcon, EditIcon, DeleteIcon } from './common/Icons';
import Modal from './common/Modal';

// --- Helper Functions ---
// Fungsi ini untuk mendapatkan status progres terakhir dari seorang nasabah.
const getLatestProgress = (tracking?: TrackingBerkas): LatestProgress => {
    if (!tracking) return { status: 'N/A', date: '' };
    if (tracking.realisasi_pembiayaan) return { status: 'Realisasi', date: tracking.realisasi_pembiayaan };
    if (tracking.komite_t) return { status: 'Komite Setuju', date: tracking.tgl_pembiayaan || '' };
    if (tracking.komite_l) return { status: 'Komite Tolak', date: tracking.tgl_pembiayaan || '' };
    if (tracking.tgl_pembiayaan) return { status: 'Pengajuan', date: tracking.tgl_pembiayaan };
    if (tracking.tgl_checklist) return { status: 'Checklist', date: tracking.tgl_checklist };
    return { status: 'N/A', date: '' };
};

// Fungsi ini untuk memformat tanggal ke format YYYY-MM-DD.
const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return '';
    try {
        return new Date(dateString).toISOString().split('T')[0];
    } catch (e) {
        return '';
    }
};

// Fungsi ini untuk memformat angka menjadi format mata uang Rupiah.
const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
};

// --- Child Components ---

/**
 * Komponen Form untuk menambah atau mengedit data Pegawai.
 */
interface PegawaiFormProps {
    pegawai?: Partial<Pegawai>;
    onSave: (pegawai: Pegawai) => void;
    onCancel: () => void;
}

const PegawaiForm: React.FC<PegawaiFormProps> = ({ pegawai = {} as Partial<Pegawai>, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Partial<Pegawai>>({ nip: '', nama: '', kode_ao: '', ...pegawai });
    const isEditing = !!pegawai.nip;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.nip || !formData.nama || !formData.kode_ao) {
            alert("Semua field harus diisi.");
            return;
        }
        onSave(formData as Pegawai);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="nip" className="block text-sm font-medium text-slate-700">NIP</label>
                <input id="nip" name="nip" value={formData.nip} onChange={handleChange} placeholder="Nomor Induk Pegawai" className="mt-1 p-2 border rounded w-full disabled:bg-slate-100" required disabled={isEditing} />
            </div>
            <div>
                <label htmlFor="nama" className="block text-sm font-medium text-slate-700">Nama Lengkap</label>
                <input id="nama" name="nama" value={formData.nama} onChange={handleChange} placeholder="Nama Lengkap Pegawai" className="mt-1 p-2 border rounded w-full" required />
            </div>
            <div>
                <label htmlFor="kode_ao" className="block text-sm font-medium text-slate-700">Kode AO</label>
                <input id="kode_ao" name="kode_ao" value={formData.kode_ao} onChange={handleChange} placeholder="Kode Account Officer" className="mt-1 p-2 border rounded w-full" required />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Simpan</button>
            </div>
        </form>
    );
};

/**
 * Komponen Laporan untuk menampilkan detail kinerja per Pegawai.
 */
interface PegawaiReportProps {
    pegawaiData: PegawaiWithNasabah;
    onEdit: (pegawai: Pegawai) => void;
    onDelete: (nip: string) => void;
}

const PegawaiReport: React.FC<PegawaiReportProps> = ({ pegawaiData, onEdit, onDelete }) => {
    const totalPipeline = useMemo(() => 
        pegawaiData.nasabahs.reduce((sum, n) => sum + n.pipeline_pembiayaan, 0), 
        [pegawaiData.nasabahs]
    );
    const totalRealisasi = useMemo(() => 
        pegawaiData.nasabahs.reduce((sum, n) => sum + n.realisasi_pembiayaan, 0),
        [pegawaiData.nasabahs]
    );

    return (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
            <div className="p-4 bg-slate-50 border-b flex justify-between items-center">
                <h3 className="font-bold text-xl text-slate-800">{pegawaiData.nama} - <span className="font-mono text-slate-600">{pegawaiData.nip}</span></h3>
                <div className="flex space-x-2">
                    <button onClick={() => onEdit(pegawaiData)} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-full" title="Edit Pegawai"><EditIcon className="w-4 h-4" /></button>
                    <button onClick={() => onDelete(pegawaiData.nip)} className="p-2 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-full" title="Hapus Pegawai"><DeleteIcon className="w-4 h-4" /></button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-600">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                        <tr>
                            <th scope="col" className="px-6 py-3">No</th>
                            <th scope="col" className="px-6 py-3">Nasabah</th>
                            <th scope="col" className="px-6 py-3">Pipeline</th>
                            <th scope="col" className="px-6 py-3">Realisasi</th>
                            <th scope="col" className="px-6 py-3">Skim</th>
                            <th scope="col" className="px-6 py-3">Progress</th>
                            <th scope="col" className="px-6 py-3">Tanggal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pegawaiData.nasabahs.map((nasabah, index) => {
                            const progress = getLatestProgress(nasabah.tracking);
                            return (
                                <tr key={nasabah.id} className="bg-white border-b hover:bg-slate-50">
                                    <td className="px-6 py-4">{index + 1}</td>
                                    <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{nasabah.nama_nasabah}</th>
                                    <td className="px-6 py-4">{formatCurrency(nasabah.pipeline_pembiayaan)}</td>
                                    <td className="px-6 py-4">{formatCurrency(nasabah.realisasi_pembiayaan)}</td>
                                    <td className="px-6 py-4">{nasabah.skim_pembiayaan}</td>
                                    <td className="px-6 py-4">{progress.status}</td>
                                    <td className="px-6 py-4">{formatDate(progress.date)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                 {pegawaiData.nasabahs.length === 0 && (
                    <p className="text-center text-slate-500 py-8">Tidak ada data nasabah untuk laporan ini.</p>
                )}
            </div>
            <div className="p-4 bg-slate-100 font-bold text-right grid grid-cols-2 gap-4">
                <div className="text-slate-700">
                    Total Pipeline: <span className="text-blue-600">{formatCurrency(totalPipeline)}</span>
                </div>
                <div className="text-slate-700">
                    Total Realisasi: <span className="text-green-600">{formatCurrency(totalRealisasi)}</span>
                </div>
            </div>
        </div>
    );
};

// --- Main Admin Dashboard Component ---

interface AdminDashboardProps {
    onLogout: () => void;
    pegawai: Pegawai[];
    nasabah: Nasabah[];
    tracking: TrackingBerkas[];
    onPegawaiCreate: (pegawai: Pegawai) => void;
    onPegawaiUpdate: (pegawai: Pegawai) => void;
    onPegawaiDelete: (nip: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout, pegawai, nasabah, tracking, onPegawaiCreate, onPegawaiUpdate, onPegawaiDelete }) => {
    const [isPegawaiModalOpen, setIsPegawaiModalOpen] = useState(false);
    const [editingPegawai, setEditingPegawai] = useState<Partial<Pegawai> | undefined>(undefined);
    const [selectedMonth, setSelectedMonth] = useState(''); // '' untuk semua bulan
    const [downloadMonth, setDownloadMonth] = useState('');
    const [downloadYear, setDownloadYear] = useState('');

    // Memoized calculation untuk mendapatkan daftar bulan yang tersedia dari data tracking.
    const availableMonths = useMemo(() => {
        const months = new Set<string>();
        tracking.forEach(t => {
            if (t.realisasi_pembiayaan) months.add(t.realisasi_pembiayaan.substring(0, 7));
            if (t.tgl_pembiayaan) months.add(t.tgl_pembiayaan.substring(0, 7));
            if (t.tgl_checklist) months.add(t.tgl_checklist.substring(0, 7));
        });
        return Array.from(months).sort().reverse();
    }, [tracking]);

    // Memoized calculation untuk menggabungkan data pegawai, nasabah, dan tracking menjadi satu struktur.
    const aggregatedData = useMemo<PegawaiWithNasabah[]>(() => {
        return pegawai.map(p => {
            const nasabahsForPegawai = nasabah.filter(n => n.pegawai_nip === p.nip);
            const nasabahsWithTracking: NasabahWithTracking[] = nasabahsForPegawai.map(n => ({
                ...n,
                tracking: tracking.find(t => t.nasabah_id === n.id && t.nasabah_pegawai_nip === n.pegawai_nip)
            }));
            return { ...p, nasabahs: nasabahsWithTracking };
        });
    }, [pegawai, nasabah, tracking]);

    // Memoized calculation untuk memfilter data laporan berdasarkan bulan yang dipilih.
    const filteredData = useMemo<PegawaiWithNasabah[]>(() => {
        if (!selectedMonth) {
            return aggregatedData;
        }
        return aggregatedData
            .map(pData => ({
                ...pData,
                nasabahs: pData.nasabahs.filter(n => {
                    const progress = getLatestProgress(n.tracking);
                    return progress.date && progress.date.startsWith(selectedMonth);
                })
            }))
            .filter(pData => pData.nasabahs.length > 0);
    }, [aggregatedData, selectedMonth]);
    
    // Memoized calculation untuk total pipeline dan realisasi keseluruhan.
    const grandTotalPipeline = useMemo(() => filteredData.reduce((sum, p) => sum + p.nasabahs.reduce((s, n) => s + n.pipeline_pembiayaan, 0), 0), [filteredData]);
    const grandTotalRealisasi = useMemo(() => filteredData.reduce((sum, p) => sum + p.nasabahs.reduce((s, n) => s + n.realisasi_pembiayaan, 0), 0), [filteredData]);

    // --- Modal Handlers ---
    const openPegawaiModal = (pegawaiData?: Pegawai) => {
        setEditingPegawai(pegawaiData || {});
        setIsPegawaiModalOpen(true);
    };

    const closePegawaiModal = () => {
        setIsPegawaiModalOpen(false);
        setEditingPegawai(undefined);
    };

    const handleSavePegawai = (p: Pegawai) => {
        if (editingPegawai && editingPegawai.nip) {
            onPegawaiUpdate(p);
        } else {
            onPegawaiCreate(p);
        }
        closePegawaiModal();
    };

    // --- Download Report Handler ---
    const handleDownloadReport = async () => {
        if (!downloadMonth || !downloadYear) {
            alert('Silakan pilih bulan dan tahun terlebih dahulu');
            return;
        }

        try {
            // Gunakan port yang benar sesuai dengan konfigurasi server
            const API_BASE_URL = 'http://localhost:6306/api';
            const response = await fetch(`${API_BASE_URL}/download-report?month=${downloadMonth}&year=${downloadYear}`);
            
            if (!response.ok) {
                throw new Error('Failed to download report');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            
            const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                              'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            a.download = `Laporan_Pipeline_${monthNames[parseInt(downloadMonth) - 1]}_${downloadYear}.xlsx`;
            
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Error downloading report:', error);
            alert('Gagal mengunduh laporan. Silakan coba lagi.');
        }
    };

    return (
        <>
            <header className="bg-white shadow-md sticky top-0 z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-4">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
                            <p className="text-slate-500">Ringkasan Kinerja Seluruh Pegawai</p>
                        </div>
                        <button onClick={onLogout} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200">
                            <LogoutIcon className="w-5 h-5"/>
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </header>
            
            <main className="container mx-auto p-4 sm:p-6 lg:px-8">
                {/* --- Manajemen Pegawai --- */}
                <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
                    <div className="p-4 flex justify-between items-center bg-slate-50 border-b">
                        <h3 className="font-bold text-xl text-slate-800">Manajemen Pegawai</h3>
                        <button onClick={() => openPegawaiModal()} className="flex items-center space-x-2 bg-blue-600 text-white px-3 py-2 text-sm rounded-lg shadow-md hover:bg-blue-700 transition-colors">
                            <PlusIcon className="w-4 h-4" />
                            <span>Tambah Pegawai</span>
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-600">
                            <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                                <tr>
                                    <th scope="col" className="px-6 py-3">NIP</th>
                                    <th scope="col" className="px-6 py-3">Nama</th>
                                    <th scope="col" className="px-6 py-3">Kode AO</th>
                                    <th scope="col" className="px-6 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pegawai.map((p) => (
                                    <tr key={p.nip} className="bg-white border-b hover:bg-slate-50">
                                        <td className="px-6 py-4 font-mono">{p.nip}</td>
                                        <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{p.nama}</th>
                                        <td className="px-6 py-4">{p.kode_ao}</td>
                                        <td className="px-6 py-4 flex justify-end space-x-2">
                                            <button onClick={() => openPegawaiModal(p)} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-full" title="Edit Pegawai"><EditIcon className="w-4 h-4"/></button>
                                            <button onClick={() => onPegawaiDelete(p.nip)} className="p-2 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-full" title="Hapus Pegawai"><DeleteIcon className="w-4 h-4"/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                         {pegawai.length === 0 && (
                            <p className="text-center text-slate-500 py-8">Belum ada data pegawai.</p>
                        )}
                    </div>
                </div>

                {/* --- Laporan Kinerja --- */}
                <div className="border-t-2 border-slate-200 pt-8 mt-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                        <h2 className="text-2xl font-bold text-slate-800">Laporan Kinerja</h2>
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="p-2 border rounded-lg bg-white shadow-sm w-full sm:w-auto"
                        >
                            <option value="">Filter Laporan per Bulan</option>
                            <option value="">Semua Bulan</option>
                            {availableMonths.map(month => (
                                <option key={month} value={month}>
                                    {new Date(month + '-02').toLocaleString('id-ID', { month: 'long', year: 'numeric' })}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* --- Download Excel Report --- */}
                    <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
                        <div className="p-4 bg-green-50 border-b">
                            <h3 className="font-bold text-xl text-slate-800">Download Laporan Excel</h3>
                            <p className="text-slate-600 text-sm mt-1">Unduh laporan pipeline per bulan dalam format Excel</p>
                        </div>
                        <div className="p-6">
                            <div className="flex flex-col sm:flex-row gap-4 items-end">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Bulan</label>
                                    <select
                                        value={downloadMonth}
                                        onChange={(e) => setDownloadMonth(e.target.value)}
                                        className="w-full p-2 border border-slate-300 rounded-lg bg-white shadow-sm focus:border-green-500 focus:ring focus:ring-green-200"
                                    >
                                        <option value="">-- Pilih Bulan --</option>
                                        {Array.from({length: 12}, (_, i) => i + 1).map(month => (
                                            <option key={month} value={month}>
                                                {new Date(2024, month - 1, 1).toLocaleString('id-ID', { month: 'long' })}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Tahun</label>
                                    <select
                                        value={downloadYear}
                                        onChange={(e) => setDownloadYear(e.target.value)}
                                        className="w-full p-2 border border-slate-300 rounded-lg bg-white shadow-sm focus:border-green-500 focus:ring focus:ring-green-200"
                                    >
                                        <option value="">-- Pilih Tahun --</option>
                                        {Array.from({length: 5}, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-none">
                                    <button
                                        onClick={handleDownloadReport}
                                        disabled={!downloadMonth || !downloadYear}
                                        className="flex items-center space-x-2 bg-green-600 text-white px-6 py-2 rounded-lg shadow-md hover:bg-green-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <span>Download Excel</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
                            <h4 className="text-slate-500 text-sm font-medium uppercase">Grand Total Pipeline {selectedMonth ? '(Filtered)' : ''}</h4>
                            <p className="text-3xl font-bold text-slate-800 mt-1">{formatCurrency(grandTotalPipeline)}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
                            <h4 className="text-slate-500 text-sm font-medium uppercase">Grand Total Realisasi {selectedMonth ? '(Filtered)' : ''}</h4>
                            <p className="text-3xl font-bold text-slate-800 mt-1">{formatCurrency(grandTotalRealisasi)}</p>
                        </div>
                    </div>

                    {filteredData.length > 0 ? (
                        filteredData.map(pData => (
                            <PegawaiReport 
                                key={pData.nip} 
                                pegawaiData={pData}
                                onEdit={() => openPegawaiModal(pData)}
                                onDelete={() => onPegawaiDelete(pData.nip)}
                            />
                        ))
                    ) : (
                        <div className="text-center py-12 bg-white rounded-lg shadow">
                            <h3 className="text-lg font-medium text-slate-700">Tidak Ada Data Laporan</h3>
                            <p className="text-slate-500 mt-1">
                                {selectedMonth 
                                    ? 'Tidak ada data untuk bulan yang dipilih.'
                                    : 'Belum ada data nasabah yang ditambahkan.'
                                }
                            </p>
                        </div>
                    )}
                </div>
            </main>
            
            <Modal isOpen={isPegawaiModalOpen} onClose={closePegawaiModal} title={editingPegawai && editingPegawai.nip ? 'Edit Pegawai' : 'Tambah Pegawai Baru'}>
                {/* Hanya render form jika `editingPegawai` sudah didefinisikan */}
                {editingPegawai !== undefined && <PegawaiForm pegawai={editingPegawai} onSave={handleSavePegawai} onCancel={closePegawaiModal} />}
            </Modal>
        </>
    );
};

export default AdminDashboard;