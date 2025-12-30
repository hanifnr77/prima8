import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Plus, 
  Trash2, 
  BookOpen, 
  Users, 
  Megaphone, 
  Save, 
  AlertTriangle, 
  Info, 
  AlertCircle
} from 'lucide-react';

// Tipe Data
interface MasterItem {
  id: string;
  name: string;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'urgent';
  date: string;
}

export const MasterData: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'classes' | 'subjects' | 'announcements'>('classes');

  // --- STATE ---
  const [classes, setClasses] = useState<MasterItem[]>([]);
  const [subjects, setSubjects] = useState<MasterItem[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  // Input States
  const [newClass, setNewClass] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [announcementForm, setAnnouncementForm] = useState({ title: '', content: '', type: 'info' as const });

  // Helper untuk generate ID Unik
  const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 5);

  // --- EFFECT: LOAD DATA & NORMALIZE (PENTING!) ---
  useEffect(() => {
    // 1. Load Classes
    const savedClasses = localStorage.getItem('master_classes');
    if (savedClasses) {
      try {
        const parsed = JSON.parse(savedClasses);
        // Normalisasi: Pastikan semua data punya format {id, name}
        const normalized = parsed.map((item: any) => {
          if (typeof item === 'string') return { id: generateId(), name: item }; // Handle data lama (string)
          if (typeof item === 'object' && !item.id) return { id: generateId(), name: item.name }; // Handle object tanpa ID
          return item; // Data sudah benar
        });
        setClasses(normalized);
        // Simpan balik format yang sudah benar agar konsisten
        localStorage.setItem('master_classes', JSON.stringify(normalized));
      } catch (e) { console.error("Error loading classes", e); }
    } else {
      // Data Default jika kosong
      const defaults = ['7A', '7B', '8A', '8B', '9A', '9C'].map(c => ({ id: generateId(), name: c }));
      setClasses(defaults);
      localStorage.setItem('master_classes', JSON.stringify(defaults));
    }

    // 2. Load Subjects
    const savedSubjects = localStorage.getItem('master_subjects');
    if (savedSubjects) {
      try {
        const parsed = JSON.parse(savedSubjects);
        // Normalisasi Data Mapel
        const normalized = parsed.map((item: any) => {
          if (typeof item === 'string') return { id: generateId(), name: item };
          if (typeof item === 'object' && !item.id) return { id: generateId(), name: item.name };
          return item;
        });
        setSubjects(normalized);
        localStorage.setItem('master_subjects', JSON.stringify(normalized));
      } catch (e) { console.error("Error loading subjects", e); }
    } else {
      // Data Default Mapel
      const defaults = ['Matematika', 'Bahasa Indonesia', 'IPA', 'IPS', 'Bahasa Inggris', 'PAI'].map(s => ({ id: generateId(), name: s }));
      setSubjects(defaults);
      localStorage.setItem('master_subjects', JSON.stringify(defaults));
    }

    // 3. Load Announcements
    const savedAnnouncements = localStorage.getItem('announcements');
    if (savedAnnouncements) {
        try {
            setAnnouncements(JSON.parse(savedAnnouncements));
        } catch (e) { console.error(e) }
    }
  }, []);

  // --- HANDLERS ---
  
  // 1. LOGIC KELAS (CREATE & DELETE)
  const handleAddClass = () => {
    if (!newClass.trim()) return;
    
    // Validasi Duplikat (Case Insensitive)
    if (classes.some(c => c.name.toUpperCase() === newClass.toUpperCase())) {
      alert('Nama kelas sudah ada!');
      return;
    }

    const newItem: MasterItem = {
      id: generateId(),
      name: newClass.toUpperCase()
    };

    const updated = [...classes, newItem].sort((a, b) => a.name.localeCompare(b.name));
    setClasses(updated);
    localStorage.setItem('master_classes', JSON.stringify(updated));
    setNewClass('');
  };

  const handleDeleteClass = (id: string, name: string) => {
    console.log("Delete Class Direct:", { id, name });
    // LANGSUNG HAPUS TANPA CONFIRM (Agar tidak diblokir sandbox)
    const updated = classes.filter(c => c.id !== id);
    setClasses(updated);
    localStorage.setItem('master_classes', JSON.stringify(updated));
  };

  // 2. LOGIC MAPEL (CREATE & DELETE)
  const handleAddSubject = () => {
    if (!newSubject.trim()) return;
    
    if (subjects.some(s => s.name.toLowerCase() === newSubject.toLowerCase())) {
        alert('Mata pelajaran sudah ada!');
        return;
    }

    const newItem: MasterItem = {
      id: generateId(),
      name: newSubject
    };

    const updated = [...subjects, newItem].sort((a, b) => a.name.localeCompare(b.name));
    setSubjects(updated);
    localStorage.setItem('master_subjects', JSON.stringify(updated));
    setNewSubject('');
  };

  const handleDeleteSubject = (id: string, name: string) => {
    console.log("Delete Subject Direct:", { id, name });
    // LANGSUNG HAPUS TANPA CONFIRM
    const updated = subjects.filter(s => s.id !== id);
    setSubjects(updated);
    localStorage.setItem('master_subjects', JSON.stringify(updated));
  };

  // 3. LOGIC PENGUMUMAN
  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementForm.title || !announcementForm.content) return;

    const newAnnouncement: Announcement = {
      id: generateId(),
      title: announcementForm.title,
      content: announcementForm.content,
      type: announcementForm.type,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    };

    const updated = [newAnnouncement, ...announcements];
    setAnnouncements(updated);
    localStorage.setItem('announcements', JSON.stringify(updated));
    setAnnouncementForm({ title: '', content: '', type: 'info' });
    // alert('Pengumuman berhasil diterbitkan!'); // Alert mungkin juga diblokir, tapi tidak kritis
  };

  const handleDeleteAnnouncement = (id: string) => {
    // LANGSUNG HAPUS TANPA CONFIRM
    const updated = announcements.filter(a => a.id !== id);
    setAnnouncements(updated);
    localStorage.setItem('announcements', JSON.stringify(updated));
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Master Data Sistem</h1>
          <p className="text-gray-500 text-sm">Kelola data referensi utama dan informasi sekolah.</p>
        </div>
        
        {/* Tab Switcher */}
        <div className="flex bg-gray-100 p-1 rounded-lg">
           <button 
             onClick={() => setActiveTab('classes')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition ${activeTab === 'classes' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
           >
             <Users size={16} className="inline mr-2"/> Data Kelas
           </button>
           <button 
             onClick={() => setActiveTab('subjects')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition ${activeTab === 'subjects' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
           >
             <BookOpen size={16} className="inline mr-2"/> Mata Pelajaran
           </button>
           <button 
             onClick={() => setActiveTab('announcements')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition ${activeTab === 'announcements' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
           >
             <Megaphone size={16} className="inline mr-2"/> Pengumuman
           </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 min-h-[500px]">
        
        {/* === TAB 1: DATA KELAS === */}
        {activeTab === 'classes' && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex gap-4 items-end bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex-1">
                   <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kelas Baru</label>
                   <input 
                     type="text" 
                     value={newClass}
                     onKeyDown={(e) => e.key === 'Enter' && handleAddClass()}
                     onChange={(e) => setNewClass(e.target.value.toUpperCase())}
                     placeholder="Contoh: 7C"
                     className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none"
                   />
                </div>
                <button 
                  onClick={handleAddClass}
                  className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 font-medium flex items-center gap-2"
                >
                  <Plus size={18}/> Tambah
                </button>
             </div>

             <div>
                <h3 className="font-bold text-gray-800 mb-4">Daftar Kelas Terdaftar ({classes.length})</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                   {classes.map(item => (
                      <div key={item.id} className="flex justify-between items-center p-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition group">
                         <span className="font-bold text-gray-800 text-lg">{item.name}</span>
                         <button 
                           onClick={() => handleDeleteClass(item.id, item.name)}
                           className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition cursor-pointer p-1"
                           title={`Hapus Kelas ${item.name}`}
                         >
                           <Trash2 size={18}/>
                         </button>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        )}

        {/* === TAB 2: MATA PELAJARAN === */}
        {activeTab === 'subjects' && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex gap-4 items-end bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex-1">
                   <label className="block text-sm font-medium text-gray-700 mb-1">Nama Mata Pelajaran</label>
                   <input 
                     type="text" 
                     value={newSubject}
                     onKeyDown={(e) => e.key === 'Enter' && handleAddSubject()}
                     onChange={(e) => setNewSubject(e.target.value)}
                     placeholder="Contoh: Sejarah Kebudayaan Islam"
                     className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none"
                   />
                </div>
                <button 
                  onClick={handleAddSubject}
                  className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 font-medium flex items-center gap-2"
                >
                  <Plus size={18}/> Tambah
                </button>
             </div>

             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                         <th className="px-4 py-3 text-sm font-semibold text-gray-600 w-16">No</th>
                         <th className="px-4 py-3 text-sm font-semibold text-gray-600">Mata Pelajaran</th>
                         <th className="px-4 py-3 text-sm font-semibold text-gray-600 text-right">Aksi</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                      {subjects.map((item, idx) => (
                         <tr key={item.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-500">{idx + 1}</td>
                            <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                            <td className="px-4 py-3 text-right">
                               <button 
                                 onClick={() => handleDeleteSubject(item.id, item.name)}
                                 className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded cursor-pointer"
                                 title={`Hapus Mapel ${item.name}`}
                               >
                                 <Trash2 size={18}/>
                               </button>
                            </td>
                         </tr>
                      ))}
                      {subjects.length === 0 && (
                        <tr>
                            <td colSpan={3} className="text-center py-8 text-gray-400">Belum ada data mata pelajaran.</td>
                        </tr>
                      )}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {/* === TAB 3: PENGUMUMAN === */}
        {activeTab === 'announcements' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
             {/* Form Input */}
             <div>
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                   <Plus size={18} className="text-emerald-600"/> Buat Pengumuman Baru
                </h3>
                <form onSubmit={handleAddAnnouncement} className="space-y-4 bg-gray-50 p-5 rounded-xl border border-gray-200">
                   <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Judul Pengumuman</label>
                      <input 
                        type="text" 
                        required
                        value={announcementForm.title}
                        onChange={(e) => setAnnouncementForm({...announcementForm, title: e.target.value})}
                        className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="Contoh: Libur Hari Raya"
                      />
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tipe Informasi</label>
                      <select 
                        value={announcementForm.type}
                        onChange={(e) => setAnnouncementForm({...announcementForm, type: e.target.value as any})}
                        className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                      >
                         <option value="info">Informasi (Biru)</option>
                         <option value="warning">Peringatan (Kuning)</option>
                         <option value="urgent">Penting / Darurat (Merah)</option>
                      </select>
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Isi Pesan</label>
                      <textarea 
                        required
                        rows={4}
                        value={announcementForm.content}
                        onChange={(e) => setAnnouncementForm({...announcementForm, content: e.target.value})}
                        className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="Tulis detail pengumuman di sini..."
                      ></textarea>
                   </div>
                   <button 
                     type="submit"
                     className="w-full bg-emerald-600 text-white py-2 rounded-lg font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 flex justify-center items-center gap-2"
                   >
                     <Save size={18}/> Terbitkan Pengumuman
                   </button>
                </form>
             </div>

             {/* List Pengumuman */}
             <div>
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                   <Megaphone size={18} className="text-emerald-600"/> Pengumuman Aktif
                </h3>
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                   {announcements.length === 0 && (
                      <div className="text-center py-10 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                         Belum ada pengumuman aktif.
                      </div>
                   )}
                   {announcements.map((ann) => (
                      <div key={ann.id} className={`p-4 rounded-lg border-l-4 shadow-sm relative group bg-white
                         ${ann.type === 'urgent' ? 'border-red-500' : ann.type === 'warning' ? 'border-yellow-500' : 'border-blue-500'}
                      `}>
                         <button 
                           onClick={() => handleDeleteAnnouncement(ann.id)}
                           className="absolute top-2 right-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                           title="Hapus"
                         >
                            <Trash2 size={16}/>
                         </button>
                         <div className="flex items-center gap-2 mb-1">
                            {ann.type === 'urgent' ? <AlertCircle size={16} className="text-red-500"/> : 
                             ann.type === 'warning' ? <AlertTriangle size={16} className="text-yellow-500"/> : 
                             <Info size={16} className="text-blue-500"/>}
                            <h4 className="font-bold text-gray-800">{ann.title}</h4>
                         </div>
                         <p className="text-sm text-gray-600 mb-2">{ann.content}</p>
                         <span className="text-xs text-gray-400">{ann.date}</span>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        )}

      </div>
    </div>
  );
};