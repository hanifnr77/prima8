import React, { useState, useEffect } from 'react';
import { Save, RefreshCw, Power, School, Calendar, FileText, Upload, Image as ImageIcon, CheckCircle, MapPin, Mail } from 'lucide-react';

export const AppConfig: React.FC = () => {
  // Default Initial State
  const defaultState = {
    // Identitas
    schoolName: 'MTsN 8 Tulungagung',
    schoolAddress: 'Jl. Raya Tulungagung - Blitar, Jawa Timur',
    appDescription: 'Pusat Rekam Informasi Murid Madrasah',
    
    // Tampilan
    footerText: '© 2025 MTsN 8 Tulungagung. All rights reserved.',
    
    // Laporan & Surat (Kop Surat Detail)
    institutionName: 'KEMENTERIAN AGAMA REPUBLIK INDONESIA', // Baris 1
    institutionAddress: 'KANTOR KEMENTERIAN AGAMA KABUPATEN TULUNGAGUNG', // Baris 2
    institutionContact: 'Jalan Panjaitan No. 12 Telepon (0355) 321555', // Baris 3
    
    headmasterName: 'Drs. H. Kepala Madrasah, M.Pd.I',
    headmasterNip: '19750101 200001 1 001',
    logoInstansi: '', // Base64 string
    logoKop: '',      // Base64 string

    // System
    academicYear: '2023/2024', // Changed to Text Input
    semester: 'Ganjil',
    maintenanceMode: false,
    allowStudentLogin: true,
  };

  const [config, setConfig] = useState(defaultState);
  const [isSaved, setIsSaved] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedConfig = localStorage.getItem('appConfig');
    if (savedConfig) {
      setConfig({ ...defaultState, ...JSON.parse(savedConfig) });
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('appConfig', JSON.stringify(config));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleReset = () => {
    if(window.confirm("Kembalikan ke pengaturan default?")) {
      setConfig(defaultState);
    }
  };

  // Helper untuk upload gambar ke Base64
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, key: 'logoInstansi' | 'logoKop') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig(prev => ({ ...prev, [key]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6 pb-20">
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Konfigurasi Sistem & Laporan</h1>
          <p className="text-gray-500 text-sm">Pusat kontrol identitas aplikasi, surat menyurat, dan sistem.</p>
        </div>
        <div className="flex gap-3">
           <button onClick={handleReset} className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-white bg-gray-50 border border-gray-200 rounded-lg font-medium transition text-sm">
             <RefreshCw size={16} /> Reset
           </button>
           <button 
             onClick={handleSave} 
             className={`flex items-center gap-2 px-6 py-2 text-white rounded-lg shadow-lg transition font-bold text-sm
               ${isSaved ? 'bg-green-600 shadow-green-200' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'}`}
           >
             {isSaved ? <CheckCircle size={18} /> : <Save size={18} />}
             {isSaved ? 'Tersimpan!' : 'Simpan Konfigurasi'}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* --- SECTION 1: IDENTITAS APLIKASI --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><School size={20}/></div>
            <h2 className="text-lg font-semibold text-gray-800">Identitas Aplikasi</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Aplikasi / Sekolah</label>
              <input 
                type="text" 
                value={config.schoolName}
                onChange={e => setConfig({...config, schoolName: e.target.value})}
                className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Singkat</label>
              <textarea 
                rows={2}
                value={config.appDescription}
                onChange={e => setConfig({...config, appDescription: e.target.value})}
                className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teks Footer (Copyright)</label>
              <input 
                type="text" 
                value={config.footerText}
                onChange={e => setConfig({...config, footerText: e.target.value})}
                className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-gray-500"
              />
            </div>
          </div>
        </div>

        {/* --- SECTION 2: PENGATURAN KOP SURAT --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 row-span-2">
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <div className="bg-purple-100 p-2 rounded-lg text-purple-600"><FileText size={20}/></div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Kop Surat & Laporan</h2>
              <p className="text-xs text-gray-500">Detail ini akan muncul di Header PDF Export.</p>
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
               {/* Logo Instansi */}
               <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-2">Logo Kiri</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-2 flex flex-col items-center justify-center text-center hover:bg-gray-50 transition cursor-pointer relative h-24">
                    {config.logoInstansi ? (
                      <img src={config.logoInstansi} alt="Logo" className="h-full object-contain" />
                    ) : (
                      <div className="text-gray-400">
                        <ImageIcon size={20} className="mx-auto mb-1"/>
                        <span className="text-[10px]">Upload Logo</span>
                      </div>
                    )}
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'logoInstansi')} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </div>
               </div>

               {/* Logo Kop Surat */}
               <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-2">Logo Kanan (Opsional)</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-2 flex flex-col items-center justify-center text-center hover:bg-gray-50 transition cursor-pointer relative h-24">
                    {config.logoKop ? (
                      <img src={config.logoKop} alt="Kop" className="h-full object-contain" />
                    ) : (
                      <div className="text-gray-400">
                        <Upload size={20} className="mx-auto mb-1"/>
                        <span className="text-[10px]">Upload Logo</span>
                      </div>
                    )}
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'logoKop')} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </div>
               </div>
            </div>

            <div className="space-y-3">
               <h3 className="font-bold text-gray-700 text-sm border-b pb-2">Detail Teks Kop Surat</h3>
               <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Instansi Induk (Baris 1)</label>
                  <input type="text" value={config.institutionName} onChange={e => setConfig({...config, institutionName: e.target.value})} className="w-full p-2 border rounded bg-white text-sm" placeholder="Contoh: KEMENTERIAN AGAMA" />
               </div>
               <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nama Satuan Kerja (Baris 2)</label>
                  <input type="text" value={config.institutionAddress} onChange={e => setConfig({...config, institutionAddress: e.target.value})} className="w-full p-2 border rounded bg-white text-sm" placeholder="Contoh: MTSN 8 TULUNGAGUNG" />
               </div>
               <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Alamat / Kontak (Baris 3)</label>
                  <input type="text" value={config.institutionContact} onChange={e => setConfig({...config, institutionContact: e.target.value})} className="w-full p-2 border rounded bg-white text-sm" placeholder="Alamat lengkap, Telepon, Website" />
               </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
               <h3 className="font-bold text-gray-700 text-sm mb-3">Tanda Tangan (Kepala Madrasah)</h3>
               <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Nama Lengkap & Gelar</label>
                    <input 
                      type="text" 
                      value={config.headmasterName}
                      onChange={e => setConfig({...config, headmasterName: e.target.value})}
                      className="w-full p-2 border rounded bg-white text-sm"
                      placeholder="Contoh: Drs. H. Fulan, M.Pd"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">NIP</label>
                    <input 
                      type="text" 
                      value={config.headmasterNip}
                      onChange={e => setConfig({...config, headmasterNip: e.target.value})}
                      className="w-full p-2 border rounded bg-white text-sm"
                      placeholder="NIP Kepala Madrasah"
                    />
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* --- SECTION 3: SYSTEM CONTROL --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <div className="bg-orange-100 p-2 rounded-lg text-orange-600"><Calendar size={20}/></div>
            <h2 className="text-lg font-semibold text-gray-800">Tahun Ajaran & Kontrol</h2>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tahun Ajaran</label>
                <input 
                  type="text"
                  value={config.academicYear}
                  onChange={e => setConfig({...config, academicYear: e.target.value})}
                  className="w-full p-2 border rounded-lg bg-white text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="2023/2024"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                <select 
                  value={config.semester}
                  onChange={e => setConfig({...config, semester: e.target.value})}
                  className="w-full p-2 border rounded-lg bg-white text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
            </div>

            <div className="pt-2 space-y-3">
               <div className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Power size={18} className="text-red-600" />
                    <span className="text-sm font-medium text-gray-700">Maintenance Mode</span>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={config.maintenanceMode} 
                    onChange={e => setConfig({...config, maintenanceMode: e.target.checked})}
                    className="accent-red-600 w-4 h-4"
                  />
               </div>
               
               <div className="flex items-center justify-between p-3 bg-green-50 border border-green-100 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={18} className="text-green-600" />
                    <span className="text-sm font-medium text-gray-700">Izinkan Login Siswa</span>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={config.allowStudentLogin} 
                    onChange={e => setConfig({...config, allowStudentLogin: e.target.checked})}
                    className="accent-green-600 w-4 h-4"
                  />
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};