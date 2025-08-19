import React, { useState, useEffect, useMemo } from 'react';
import { Pegawai, Nasabah, TrackingBerkas, LatestProgress } from '../types';
import { PlusIcon, EditIcon, DeleteIcon, ChevronDownIcon, LogoutIcon, ClearIcon } from './common/Icons';
import Modal from './common/Modal';
import CurrencyInput from './common/CurrencyInput';

// --- Helper Functions ---
const getLatestProgress = (tracking?: TrackingBerkas): LatestProgress => {
    if (!tracking) return { status: 'Belum ada progress', date: '' };
    if (tracking.realisasi_pembiayaan) return { status: 'Realisasi Pembiayaan', date: tracking.realisasi_pembiayaan };
    if (tracking.komite_t) return { status: 'Komite Disetujui', date: tracking.tgl_pembiayaan || '' };
    if (tracking.komite_l) return { status: 'Komite Ditolak', date: tracking.tgl_pembiayaan || '' };
    if (tracking.tgl_pembiayaan) return { status: 'Pengajuan Pembiayaan', date: tracking.tgl_pembiayaan };
    if (tracking.tgl_checklist) return { status: 'Checklist Berkas', date: tracking.tgl_checklist };
    return { status: 'Belum ada progress', date: '' };
};

const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return '';
    try {
        return new Date(dateString).toISOString().split('T')[0];
    } catch (e) {
        return '';
    }
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
};

// --- Child Components defined in the same file ---

interface NasabahFormProps {
    nasabah: Partial<Nasabah>;
    onSave: (nasabah: Nasabah) => void;
    onCancel: () => void;
    pegawaiNip: string;
}

const NasabahForm: React.FC<NasabahFormProps> = ({ nasabah: initialNasabah, onSave, onCancel, pegawaiNip }) => {
    const [formData, setFormData] = useState<Partial<Nasabah>>(initialNasabah);

    useEffect(() => {
        setFormData(initialNasabah);
    }, [initialNasabah]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        
        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
             setFormData(prev => ({ ...prev, [name]: checked, [name === 'new' ? 'topup' : 'new']: !checked }));
        } else {
             setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleCurrencyChange = (name: 'pipeline_pembiayaan' | 'realisasi_pembiayaan', value: number) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const dataToSave = {
            ...formData,
            pegawai_nip: pegawaiNip,
            pipeline_pembiayaan: formData.pipeline_pembiayaan || 0,
            realisasi_pembiayaan: formData.realisasi_pembiayaan || 0,
        };
        onSave(dataToSave as Nasabah);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="nama_nasabah" value={formData.nama_nasabah || ''} onChange={handleChange} placeholder="Nama Nasabah" className="p-2 border rounded" required />
                <CurrencyInput name="pipeline_pembiayaan" value={formData.pipeline_pembiayaan || 0} onChange={(value) => handleCurrencyChange('pipeline_pembiayaan', value)} placeholder="Pipeline Pembiayaan" className="p-2 border rounded" required />
                <CurrencyInput name="realisasi_pembiayaan" value={formData.realisasi_pembiayaan || 0} onChange={(value) => handleCurrencyChange('realisasi_pembiayaan', value)} placeholder="Realisasi Pembiayaan" className="p-2 border rounded" />
                <input name="skim_pembiayaan" value={formData.skim_pembiayaan || ''} onChange={handleChange} placeholder="Skim Pembiayaan" className="p-2 border rounded" required />
                <input name="jenis_usaha" value={formData.jenis_usaha || ''} onChange={handleChange} placeholder="Jenis Usaha (cth: Bengkel)" className="p-2 border rounded" required />
            </div>
            <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2"><input type="checkbox" name="new" checked={formData.new || false} onChange={handleChange} /> <span>New</span></label>
                <label className="flex items-center space-x-2"><input type="checkbox" name="topup" checked={formData.topup || false} onChange={handleChange} /> <span>Topup</span></label>
            </div>
            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Simpan</button>
            </div>
        </form>
    );
};


interface TrackingFormProps {
    tracking?: TrackingBerkas;
    nasabah: Nasabah;
    onUpdate: (tracking: TrackingBerkas) => void;
}

const TrackingForm: React.FC<TrackingFormProps> = ({ tracking, nasabah, onUpdate }) => {
    const [formData, setFormData] = useState<Partial<TrackingBerkas>>(tracking || {});
    
    useEffect(() => {
        setFormData(tracking || {});
    }, [tracking]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        if (type === 'date' && value === '') {
            setFormData(prev => ({ ...prev, [name]: null }));
        } else {
            setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
        }
    };

    const handleClearDate = (fieldName: keyof Pick<TrackingBerkas, 'tgl_checklist' | 'tgl_pembiayaan' | 'realisasi_pembiayaan'>) => {
        setFormData(prev => ({ ...prev, [fieldName]: null }));
    };

    const handleSave = () => {
        onUpdate({
            ...formData,
            nasabah_id: nasabah.id,
            nasabah_pegawai_nip: nasabah.pegawai_nip
        } as TrackingBerkas);
        alert("Data tracking berhasil diperbarui!");
    };

    return (
        <div className="space-y-4 p-4 bg-slate-50 rounded-b-lg">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-600">Tgl Checklist</label>
                    <div className="flex items-center space-x-2 mt-1">
                        <input type="date" name="tgl_checklist" value={formatDate(formData.tgl_checklist)} onChange={handleChange} className="p-2 border rounded w-full" />
                        <button type="button" onClick={() => handleClearDate('tgl_checklist')} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-100 rounded-full transition-colors" aria-label="Kosongkan tanggal checklist">
                           <ClearIcon className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-600">Tgl Pengajuan Pembiayaan</label>
                    <div className="flex items-center space-x-2 mt-1">
                        <input type="date" name="tgl_pembiayaan" value={formatDate(formData.tgl_pembiayaan)} onChange={handleChange} className="p-2 border rounded w-full" />
                        <button type="button" onClick={() => handleClearDate('tgl_pembiayaan')} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-100 rounded-full transition-colors" aria-label="Kosongkan tanggal pengajuan pembiayaan">
                           <ClearIcon className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-600">Tgl Realisasi Pembiayaan</label>
                    <div className="flex items-center space-x-2 mt-1">
                        <input type="date" name="realisasi_pembiayaan" value={formatDate(formData.realisasi_pembiayaan)} onChange={handleChange} className="p-2 border rounded w-full" />
                        <button type="button" onClick={() => handleClearDate('realisasi_pembiayaan')} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-100 rounded-full transition-colors" aria-label="Kosongkan tanggal realisasi pembiayaan">
                           <ClearIcon className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                <div className="flex items-center space-x-6 pt-6">
                     <label className="flex items-center space-x-2"><input type="checkbox" name="komite_t" checked={formData.komite_t || false} onChange={handleChange} /> <span>Komite Disetujui</span></label>
                     <label className="flex items-center space-x-2"><input type="checkbox" name="komite_l" checked={formData.komite_l || false} onChange={handleChange} /> <span>Komite Ditolak</span></label>
                </div>
            </div>
            <div className="flex justify-end">
                <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">Update Tracking</button>
            </div>
        </div>
    );
};


interface NasabahItemProps {
    nasabah: Nasabah;
    tracking?: TrackingBerkas;
    onEdit: (nasabah: Nasabah) => void;
    onDelete: (id: number, nip: string) => void;
    onTrackingUpdate: (tracking: TrackingBerkas) => void;
}

const NasabahItem: React.FC<NasabahItemProps> = ({ nasabah, tracking, onEdit, onDelete, onTrackingUpdate }) => {
    const [isOpen, setIsOpen] = useState(false);
    const progress = useMemo(() => getLatestProgress(tracking), [tracking]);

    return (
        <div className="bg-white rounded-lg shadow-md transition-shadow duration-300 hover:shadow-lg">
            <div className="flex items-center justify-between p-4 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
                <div className="flex-1">
                    <p className="font-semibold text-slate-800 text-lg">{nasabah.nama_nasabah}</p>
                    <p className="text-sm text-slate-500">
                        {progress.status} 
                        {progress.date && <span className="text-slate-400"> | {formatDate(progress.date)}</span>}
                    </p>
                </div>
                <div className="flex items-center space-x-3">
                    <button onClick={(e) => { e.stopPropagation(); onEdit(nasabah); }} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-full"><EditIcon /></button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(nasabah.id, nasabah.pegawai_nip); }} className="p-2 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-full"><DeleteIcon /></button>
                    <ChevronDownIcon className={`w-5 h-5 text-slate-500 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </div>
            </div>
            {isOpen && (
                <TrackingForm tracking={tracking} nasabah={nasabah} onUpdate={onTrackingUpdate} />
            )}
        </div>
    );
};


// --- Main Dashboard Component ---

interface PegawaiDashboardProps {
    currentUser: Pegawai;
    onLogout: () => void;
    nasabahList: Nasabah[];
    trackingList: TrackingBerkas[];
    onNasabahCreate: (nasabah: Omit<Nasabah, 'id'>) => void;
    onNasabahUpdate: (nasabah: Nasabah) => void;
    onNasabahDelete: (id: number, nip: string) => void;
    onTrackingUpdate: (tracking: TrackingBerkas) => void;
}

const PegawaiDashboard: React.FC<PegawaiDashboardProps> = ({
    currentUser, onLogout, nasabahList, trackingList, 
    onNasabahCreate, onNasabahUpdate, onNasabahDelete, onTrackingUpdate
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingNasabah, setEditingNasabah] = useState<Partial<Nasabah> | null>(null);
    const [selectedMonth, setSelectedMonth] = useState(''); // '' for all months

    const availableMonths = useMemo(() => {
        const months = new Set<string>();
        nasabahList.forEach(nasabah => {
            const tracking = trackingList.find(t => t.nasabah_id === nasabah.id && t.nasabah_pegawai_nip === nasabah.pegawai_nip);
            const progress = getLatestProgress(tracking);
            if (progress.date) {
                months.add(progress.date.substring(0, 7)); // YYYY-MM
            }
        });
        return Array.from(months).sort().reverse();
    }, [nasabahList, trackingList]);

    const filteredNasabahList = useMemo(() => {
        if (!selectedMonth) {
            return nasabahList;
        }
        return nasabahList.filter(nasabah => {
            const tracking = trackingList.find(t => t.nasabah_id === nasabah.id && t.nasabah_pegawai_nip === nasabah.pegawai_nip);
            const progress = getLatestProgress(tracking);
            return progress.date && progress.date.startsWith(selectedMonth);
        });
    }, [nasabahList, trackingList, selectedMonth]);

    const handleAddNew = () => {
        setEditingNasabah({ new: true, topup: false, pipeline_pembiayaan: 0, realisasi_pembiayaan: 0 });
        setIsModalOpen(true);
    };

    const handleEdit = (nasabah: Nasabah) => {
        setEditingNasabah(nasabah);
        setIsModalOpen(true);
    };

    const handleSaveNasabah = (nasabah: Nasabah) => {
        if ('id' in nasabah && nasabah.id) {
            onNasabahUpdate(nasabah);
        } else {
            onNasabahCreate(nasabah as Omit<Nasabah, 'id'>);
        }
        setIsModalOpen(false);
        setEditingNasabah(null);
    };

    return (
        <>
            <header className="bg-white shadow-md sticky top-0 z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-4">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">Cascading Dashboard</h1>
                            <p className="text-slate-500">Selamat datang, {currentUser.nama}</p>
                        </div>
                         <button onClick={onLogout} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200">
                             <LogoutIcon className="w-5 h-5"/>
                             <span>Logout</span>
                         </button>
                    </div>
                </div>
            </header>
            <main className="container mx-auto p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                     <h2 className="text-xl font-semibold text-slate-700">Daftar Nasabah Anda</h2>
                     <div className="flex items-center gap-4 w-full sm:w-auto">
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="p-2 border rounded-lg bg-white shadow-sm w-full sm:w-auto"
                        >
                            <option value="">Semua Bulan</option>
                            {availableMonths.map(month => (
                                <option key={month} value={month}>
                                    {new Date(month + '-02').toLocaleString('id-ID', { month: 'long', year: 'numeric' })}
                                </option>
                            ))}
                        </select>
                        <button onClick={handleAddNew} className="flex-shrink-0 flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-md hover:bg-blue-700 transition-colors">
                            <PlusIcon className="w-5 h-5"/>
                            <span>Tambah Nasabah</span>
                        </button>
                    </div>
                </div>
                <div className="space-y-4">
                    {filteredNasabahList.length > 0 ? (
                        filteredNasabahList.map(nasabah => (
                            <NasabahItem 
                                key={nasabah.id}
                                nasabah={nasabah}
                                tracking={trackingList.find(t => t.nasabah_id === nasabah.id && t.nasabah_pegawai_nip === nasabah.pegawai_nip)}
                                onEdit={handleEdit}
                                onDelete={onNasabahDelete}
                                onTrackingUpdate={onTrackingUpdate}
                            />
                        ))
                    ) : (
                         <div className="text-center py-12 bg-white rounded-lg shadow">
                            <h3 className="text-lg font-medium text-slate-700">{selectedMonth ? 'Tidak Ada Nasabah' : 'Belum Ada Nasabah'}</h3>
                            <p className="text-slate-500 mt-1">
                                 {selectedMonth 
                                    ? 'Tidak ada data nasabah untuk bulan yang dipilih.'
                                    : 'Klik "Tambah Nasabah" untuk memulai.'
                                }
                            </p>
                        </div>
                    )}
                </div>
            </main>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingNasabah && 'id' in editingNasabah ? 'Edit Nasabah' : 'Tambah Nasabah Baru'}>
                {editingNasabah && <NasabahForm nasabah={editingNasabah} onSave={handleSaveNasabah} onCancel={() => setIsModalOpen(false)} pegawaiNip={currentUser.nip}/>}
            </Modal>
        </>
    );
};

export default PegawaiDashboard;