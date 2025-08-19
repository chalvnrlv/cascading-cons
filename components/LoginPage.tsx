
import React, { useState, FormEvent } from 'react';

interface LoginPageProps {
    onLogin: (nip: string, password?: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
    const [nip, setNip] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleNipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newNip = e.target.value;
        setNip(newNip);
        setShowPassword(newNip.toLowerCase() === 'admin');
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (showPassword) {
             if(password === 'admin123'){ // Hardcoded admin password
                onLogin(nip, password);
             } else {
                alert('Password admin salah!');
             }
        } else {
            onLogin(nip);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 space-y-8 transform hover:scale-105 transition-transform duration-300">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-slate-800">Cascading Konsol</h1>
                    <p className="text-slate-500 mt-2">Silakan masuk untuk melanjutkan</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="nip" className="text-sm font-medium text-slate-700">NIP Pegawai</label>
                        <input
                            id="nip"
                            type="text"
                            value={nip}
                            onChange={handleNipChange}
                            placeholder="Masukkan NIP Anda"
                            className="mt-1 block w-full px-4 py-3 border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                            required
                        />
                    </div>
                    {showPassword && (
                        <div className="transition-opacity duration-300">
                            <label htmlFor="password"  className="text-sm font-medium text-slate-700">Password Admin</label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Masukkan password"
                                className="mt-1 block w-full px-4 py-3 border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                required
                            />
                        </div>
                    )}
                    <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300">
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;
