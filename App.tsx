import React, { useState, useCallback, useEffect } from 'react';
import { Pegawai, Nasabah, TrackingBerkas } from './types';
import LoginPage from './components/LoginPage';
import PegawaiDashboard from './components/PegawaiDashboard';
import AdminDashboard from './components/AdminDashboard';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api';

const App: React.FC = () => {
    const [pegawaiData, setPegawaiData] = useState<Pegawai[]>([]);
    const [nasabahData, setNasabahData] = useState<Nasabah[]>([]);
    const [trackingData, setTrackingData] = useState<TrackingBerkas[]>([]);
    
    const [currentUser, setCurrentUser] = useState<Pegawai | null>(null);
    const [isAdmin, setIsAdmin] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const fetchData = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/data`);
            if (!response.ok) throw new Error("Network response was not ok");
            const { pegawai, nasabah, tracking } = await response.json();
            setPegawaiData(pegawai);
            setNasabahData(nasabah);
            setTrackingData(tracking);
        } catch (error) {
            console.error("Failed to fetch data:", error);
            alert("Gagal mengambil data dari server. Pastikan server backend berjalan.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleLogin = useCallback((nip: string) => {
        if (nip === 'admin') {
            setIsAdmin(true);
            setCurrentUser({ nip: 'admin', nama: 'Administrator', kode_ao: 'ADM' });
            return;
        } 
            
        const user = pegawaiData.find(p => p.nip === nip);
        if (user) {
            setCurrentUser(user);
            setIsAdmin(false);
        } else {
            alert('NIP tidak ditemukan!');
        }
    }, [pegawaiData]);

    const handleLogout = () => {
        setCurrentUser(null);
        setIsAdmin(false);
    };

    const apiRequest = async (url: string, options: RequestInit, successMsg: string, errorMsg: string) => {
        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.message || errorMsg);
            }
            console.log(successMsg);
            await fetchData(); // Refresh data on success
        } catch (error: any) {
            console.error(error);
            alert(error.message);
        }
    };

    // --- Nasabah Handlers ---
    const handleNasabahCreate = (newNasabah: Omit<Nasabah, 'id'>) => apiRequest(`${API_BASE_URL}/nasabah`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newNasabah) }, 'Nasabah created', 'Gagal membuat nasabah');
    const handleNasabahUpdate = (updatedNasabah: Nasabah) => apiRequest(`${API_BASE_URL}/nasabah/${updatedNasabah.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedNasabah) }, 'Nasabah updated', 'Gagal update nasabah');
    const handleNasabahDelete = (nasabahId: number, pegawaiNip: string) => {
        if (window.confirm("Yakin ingin menghapus nasabah ini?")) {
            apiRequest(`${API_BASE_URL}/nasabah/${nasabahId}/${pegawaiNip}`, { method: 'DELETE' }, 'Nasabah deleted', 'Gagal menghapus nasabah');
        }
    };
    const handleTrackingUpdate = (updatedTracking: TrackingBerkas) => apiRequest(`${API_BASE_URL}/tracking`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedTracking) }, 'Tracking updated', 'Gagal update tracking');
    
    // --- Pegawai Handlers ---
    const handlePegawaiCreate = (newPegawai: Pegawai) => apiRequest(`${API_BASE_URL}/pegawai`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newPegawai) }, 'Pegawai created', 'Gagal membuat pegawai');
    const handlePegawaiUpdate = (updatedPegawai: Pegawai) => apiRequest(`${API_BASE_URL}/pegawai/${updatedPegawai.nip}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedPegawai) }, 'Pegawai updated', 'Gagal update pegawai');
    const handlePegawaiDelete = (pegawaiNip: string) => {
        if (window.confirm("Yakin ingin menghapus pegawai ini?")) {
            apiRequest(`${API_BASE_URL}/pegawai/${pegawaiNip}`, { method: 'DELETE' }, 'Pegawai deleted', 'Gagal menghapus pegawai');
        }
    };

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center font-bold text-xl">Memuat Data...</div>;
    }

    if (!currentUser) {
        return <LoginPage onLogin={handleLogin} />;
    }

    return (
        <div className="min-h-screen bg-slate-100">
            {isAdmin ? (
                <AdminDashboard 
                    onLogout={handleLogout}
                    pegawai={pegawaiData}
                    nasabah={nasabahData}
                    tracking={trackingData}
                    onPegawaiCreate={handlePegawaiCreate}
                    onPegawaiUpdate={handlePegawaiUpdate}
                    onPegawaiDelete={handlePegawaiDelete}
                />
            ) : (
                <PegawaiDashboard 
                    currentUser={currentUser} 
                    onLogout={handleLogout}
                    nasabahList={nasabahData.filter(n => n.pegawai_nip === currentUser.nip)}
                    trackingList={trackingData}
                    onNasabahCreate={handleNasabahCreate}
                    onNasabahUpdate={handleNasabahUpdate}
                    onNasabahDelete={handleNasabahDelete}
                    onTrackingUpdate={handleTrackingUpdate}
                />
            )}
        </div>
    );
};

export default App;
