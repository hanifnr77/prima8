import React, { useState } from 'react';
import { MOCK_USERS } from '../services/mockData';
import { User } from '../types';
import { ShieldCheck, User as UserIcon, Lock, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [identifier, setIdentifier] = useState(''); // Changed from email to identifier (generic)
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulasi Network Request delay
    setTimeout(() => {
      // 1. Cari User berdasarkan Email, NIP, atau NISN
      const user = MOCK_USERS.find(u => {
        const input = identifier.toLowerCase();
        return (
          u.email.toLowerCase() === input || 
          u.nip === input || 
          u.nisn === input
        );
      });

      // 2. Validasi Password
      // Jika user ditemukan dan password cocok dengan data dummy
      if (user && user.password === password) {
        onLogin(user);
      } else {
        setError('Kredensial tidak ditemukan atau password salah.');
        setIsLoading(false);
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-emerald-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row min-h-[500px]">
        
        {/* Left Side: Branding */}
        <div className="md:w-1/2 bg-gradient-to-br from-emerald-800 to-teal-900 p-12 text-white flex flex-col justify-center relative overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-emerald-400/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="mb-6 bg-white/10 w-20 h-20 rounded-2xl flex items-center justify-center backdrop-blur-md shadow-inner border border-white/20">
              <ShieldCheck size={48} className="text-emerald-100" />
            </div>
            <h1 className="text-4xl font-bold mb-2 tracking-tight">PRIMA 8</h1>
            <h2 className="text-xl text-emerald-200 font-medium mb-6">MTsN 8 Tulungagung</h2>
            <div className="h-1 w-20 bg-emerald-500 rounded-full mb-6"></div>
            <p className="text-emerald-100 opacity-90 leading-relaxed font-light">
              Sistem Informasi Manajemen Sekolah Terpadu. Efisiensi administrasi, transparansi data, dan kemudahan akses untuk seluruh civitas akademika.
            </p>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="md:w-1/2 p-8 md:p-12 bg-white flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Login Aplikasi</h3>
              <p className="text-gray-500 text-sm">Masuk menggunakan Akun Sekolah, NIP, atau NISN.</p>
            </div>

            {error && (
              <div className="mb-6 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm flex items-center gap-2 rounded-r animate-pulse">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">ID Pengguna</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400"
                    placeholder="Email / NIP / NISN"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400"
                    placeholder="Masukkan password anda"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <div className="flex justify-end mt-2">
                  <button type="button" className="text-xs font-medium text-emerald-600 hover:text-emerald-800 hover:underline">
                    Lupa Password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-lg hover:bg-emerald-700 active:scale-[0.98] transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <>
                    <LogIn size={20} />
                    Masuk
                  </>
                )}
              </button>
            </form>
            
            <div className="mt-8 text-center">
              <p className="text-xs text-gray-400">
                &copy; {new Date().getFullYear()} MTsN 8 Tulungagung. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};