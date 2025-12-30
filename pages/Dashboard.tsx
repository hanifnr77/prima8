import React, { useState, useEffect } from 'react';
import { User, UserRole, Student } from '../types';
import { StatCard } from '../components/StatCard';
import { 
  Users, 
  GraduationCap, 
  AlertTriangle, 
  FileText, 
  CheckCircle, 
  Clock,
  BookOpen,
  Calendar,
  ArrowRight,
  List,
  X,
  User as UserIcon,
  MapPin,
  Phone,
  Megaphone,
  Info,
  AlertCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { MOCK_STUDENTS, MOCK_LOGS } from '../services/mockData';

interface DashboardProps {
  user: User;
  onNavigate: (page: string) => void;
}

const COLORS = ['#059669', '#10B981', '#34D399', '#6EE7B7'];

export const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate }) => {
  
  // --- ANNOUNCEMENT LOGIC (NEW) ---
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [visibleAnnouncements, setVisibleAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('announcements');
    if (saved) {
      const parsed = JSON.parse(saved);
      setAnnouncements(parsed);
      setVisibleAnnouncements(parsed);
    }
  }, []);

  const dismissAnnouncement = (id: string) => {
    setVisibleAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  const AnnouncementBanner = () => {
    if (visibleAnnouncements.length === 0) return null;

    return (
      <div className="mb-6 space-y-3">
        {visibleAnnouncements.map(ann => (
          <div 
            key={ann.id} 
            className={`p-4 rounded-lg border-l-4 shadow-sm flex items-start justify-between animate-fade-in
              ${ann.type === 'urgent' ? 'bg-red-50 border-red-500' : 
                ann.type === 'warning' ? 'bg-yellow-50 border-yellow-500' : 'bg-blue-50 border-blue-500'}
            `}
          >
            <div className="flex gap-3">
               <div className="mt-0.5">
                  {ann.type === 'urgent' ? <AlertCircle size={20} className="text-red-600"/> : 
                   ann.type === 'warning' ? <AlertTriangle size={20} className="text-yellow-600"/> : 
                   <Info size={20} className="text-blue-600"/>}
               </div>
               <div>
                  <h4 className={`font-bold text-sm ${
                     ann.type === 'urgent' ? 'text-red-800' : 
                     ann.type === 'warning' ? 'text-yellow-800' : 'text-blue-800'
                  }`}>
                    {ann.title} <span className="text-xs font-normal opacity-70 ml-2">({ann.date})</span>
                  </h4>
                  <p className={`text-sm mt-1 ${
                     ann.type === 'urgent' ? 'text-red-700' : 
                     ann.type === 'warning' ? 'text-yellow-700' : 'text-blue-700'
                  }`}>
                    {ann.content}
                  </p>
               </div>
            </div>
            <button 
              onClick={() => dismissAnnouncement(ann.id)} 
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <X size={16}/>
            </button>
          </div>
        ))}
      </div>
    );
  };
  
  // -- Components for different roles --

  const SuperAdminView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total User" value="124" icon={Users} color="bg-blue-500" />
        <StatCard title="Total Siswa" value="856" icon={GraduationCap} color="bg-emerald-500" />
        <StatCard title="Log Sistem" value="1,204" icon={FileText} color="bg-purple-500" />
        <StatCard title="Peringatan" value="3" icon={AlertTriangle} color="bg-red-500" />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Log Aktivitas Terbaru (Audit Trail)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium">
              <tr>
                <th className="px-4 py-3 rounded-l-lg">User</th>
                <th className="px-4 py-3">Aksi</th>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3 rounded-r-lg">Type</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_LOGS.map((log) => (
                <tr key={log.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{log.user}</td>
                  <td className="px-4 py-3">{log.action}</td>
                  <td className="px-4 py-3 text-gray-500">{log.timestamp}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${
                      log.type === 'danger' ? 'bg-red-100 text-red-700' : 
                      log.type === 'warning' ? 'bg-yellow-100 text-yellow-700' : 
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {log.type.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const AdminTUView = () => (
    <div className="space-y-6">
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Siswa Aktif" value="850" icon={GraduationCap} color="bg-emerald-600" />
        <StatCard title="Penerima KIP" value="125" icon={CheckCircle} color="bg-blue-600" />
        <StatCard title="Belum Lengkap EMIS" value="12" icon={AlertTriangle} color="bg-orange-500" />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm">
           <h3 className="text-lg font-semibold mb-4">Aksi Cepat</h3>
           <div className="flex flex-col gap-3">
             <button className="flex items-center justify-between p-4 border rounded-lg hover:bg-emerald-50 transition">
                <span className="font-medium">Input Siswa Baru</span>
                <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs">+ Add</span>
             </button>
             <button className="flex items-center justify-between p-4 border rounded-lg hover:bg-blue-50 transition">
                <span className="font-medium">Cetak Laporan EMIS</span>
                <span className="text-blue-600 text-xs">Download</span>
             </button>
             <button className="flex items-center justify-between p-4 border rounded-lg hover:bg-orange-50 transition">
                <span className="font-medium">Cek Kelengkapan Data</span>
                <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs">Check</span>
             </button>
           </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Statistik Kelas</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={[
              { name: 'Kelas 7', siswa: 280 },
              { name: 'Kelas 8', siswa: 290 },
              { name: 'Kelas 9', siswa: 286 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="siswa" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const KepalaMadrasahView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Kehadiran Siswa Hari Ini" value="98.5%" icon={CheckCircle} color="bg-emerald-600" trend="+0.2% dari kemarin" />
        <StatCard title="Kehadiran Guru" value="100%" icon={Users} color="bg-blue-600" />
        <StatCard title="Total Siswa" value="856" icon={GraduationCap} color="bg-indigo-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Grafik Pertumbuhan Siswa</h3>
          <ResponsiveContainer width="100%" height={300}>
             <BarChart data={[
               { year: '2021', total: 800 },
               { year: '2022', total: 820 },
               { year: '2023', total: 856 },
             ]}>
               <CartesianGrid strokeDasharray="3 3" />
               <XAxis dataKey="year" />
               <YAxis />
               <Tooltip />
               <Legend />
               <Bar dataKey="total" fill="#059669" name="Jumlah Siswa" />
             </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm">
           <h3 className="text-lg font-bold text-gray-800 mb-4">Komposisi Gender</h3>
           <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Laki-laki', value: 400 },
                  { name: 'Perempuan', value: 456 },
                ]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {COLORS.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
           </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const GuruMapelView = () => (
    <div className="space-y-6">
      {/* 1. Header Ringkas */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-emerald-100 flex items-center justify-between">
        <div>
           <h2 className="text-xl font-bold text-gray-800">Selamat Mengajar, {user.name}</h2>
           <p className="text-gray-500 text-sm">Semoga hari ini menyenangkan dan produktif.</p>
        </div>
        <button 
          onClick={() => onNavigate('attendance')}
          className="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition flex items-center gap-2 shadow-lg shadow-emerald-200"
        >
          <Clock size={18} /> Ke Menu Absensi
        </button>
      </div>

      {/* 2. Kartu Statistik Harian */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Jadwal Hari Ini" value="2 Kelas" icon={Calendar} color="bg-blue-600" />
        <StatCard title="Total Siswa Diampu" value="64 Siswa" icon={Users} color="bg-purple-600" />
        <StatCard title="Laporan Belum Cetak" value="0" icon={FileText} color="bg-orange-500" />
      </div>

      {/* 3. Section Jadwal Mengajar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
           <div className="bg-emerald-100 p-1.5 rounded text-emerald-600"><BookOpen size={18}/></div>
           <h3 className="font-bold text-gray-800">Jadwal Mengajar Hari Ini</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
               <tr>
                 <th className="px-6 py-3">Jam Ke-</th>
                 <th className="px-6 py-3">Waktu</th>
                 <th className="px-6 py-3">Kelas</th>
                 <th className="px-6 py-3">Mata Pelajaran</th>
                 <th className="px-6 py-3">Status</th>
                 <th className="px-6 py-3 text-right">Aksi</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
               <tr className="hover:bg-gray-50">
                 <td className="px-6 py-4 font-mono text-gray-500">1 - 2</td>
                 <td className="px-6 py-4 font-medium">07:00 - 08:20</td>
                 <td className="px-6 py-4"><span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold">7A</span></td>
                 <td className="px-6 py-4">Matematika</td>
                 <td className="px-6 py-4"><span className="text-emerald-600 font-medium text-xs flex items-center gap-1"><CheckCircle size={12}/> Selesai</span></td>
                 <td className="px-6 py-4 text-right">
                    <button className="text-gray-400 cursor-not-allowed">Detail</button>
                 </td>
               </tr>
               <tr className="hover:bg-gray-50 bg-yellow-50/30">
                 <td className="px-6 py-4 font-mono text-gray-500">3 - 4</td>
                 <td className="px-6 py-4 font-medium">08:40 - 10:00</td>
                 <td className="px-6 py-4"><span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-bold">8C</span></td>
                 <td className="px-6 py-4">Matematika</td>
                 <td className="px-6 py-4"><span className="text-orange-600 font-medium text-xs flex items-center gap-1"><Clock size={12}/> Akan Datang</span></td>
                 <td className="px-6 py-4 text-right">
                    <button className="text-emerald-600 font-medium hover:underline flex items-center justify-end gap-1">
                      Siapkan Jurnal <ArrowRight size={14}/>
                    </button>
                 </td>
               </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // --- REVISED WALI KELAS VIEW (Fully Dynamic) ---
  const WaliKelasView = () => {
    // 1. STATE
    const [stats, setStats] = useState({ totalStudents: 0, presentToday: 0, absentToday: 0, isDataAvailable: false });
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

    // 2. EFFECT: CALCULATE STATS
    useEffect(() => {
      // A. Calculate Total Students (Real from Mock)
      const myStudents = MOCK_STUDENTS.filter(s => s.className === user.className);
      
      // B. Calculate Attendance (Real from LocalStorage)
      const today = new Date().toISOString().split('T')[0];
      const storageKey = `absensi_${user.className}_${today}`;
      const savedData = localStorage.getItem(storageKey);
      
      let present = 0;
      let absent = 0;
      let hasData = false;

      if (savedData) {
        hasData = true;
        const data = JSON.parse(savedData) as Record<string, string>;
        const values = Object.values(data);
        
        present = values.filter(v => v === 'H').length;
        // Count Sakit (S), Izin (I), Alpha (A) as Absent
        absent = values.filter(v => ['S', 'I', 'A'].includes(v)).length;
      }

      setStats({
        totalStudents: myStudents.length,
        presentToday: present,
        absentToday: absent,
        isDataAvailable: hasData
      });

    }, [user.className]);

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-emerald-100">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Kelas {user.className}</h2>
            <p className="text-gray-500">Wali Kelas: {user.name}</p>
          </div>
          <button 
             onClick={() => onNavigate('attendance')}
             className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition shadow flex items-center gap-2"
          >
            <List size={18}/> Input Absensi Hari Ini
          </button>
        </div>

        {/* Dynamic Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="Total Siswa" 
            value={stats.totalStudents} 
            icon={Users} 
            color="bg-blue-500" 
          />
          <StatCard 
            title="Hadir Hari Ini" 
            value={stats.isDataAvailable ? stats.presentToday : '-'} 
            icon={CheckCircle} 
            color="bg-emerald-500" 
            trend={!stats.isDataAvailable ? 'Belum ada input' : undefined}
          />
          <StatCard 
            title="Tidak Masuk" 
            value={stats.isDataAvailable ? stats.absentToday : '-'} 
            icon={AlertTriangle} 
            color="bg-red-500" 
          />
        </div>

        {/* Student Table with Functioning Detail Modal */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Daftar Siswa Kelas {user.className}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600">
                 <tr>
                   <th className="px-4 py-3">Nama</th>
                   <th className="px-4 py-3">NISN</th>
                   <th className="px-4 py-3">Status</th>
                   <th className="px-4 py-3">Aksi</th>
                 </tr>
              </thead>
              <tbody>
                {MOCK_STUDENTS.filter(s => s.className === user.className).map(s => (
                  <tr key={s.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3">{s.nisn}</td>
                    <td className="px-4 py-3"><span className="text-green-600 bg-green-100 px-2 py-1 rounded-full text-xs">Aktif</span></td>
                    <td className="px-4 py-3">
                      <button 
                        onClick={() => setSelectedStudent(s)}
                        className="text-blue-600 hover:underline hover:text-blue-800 font-medium transition"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
                {MOCK_STUDENTS.filter(s => s.className === user.className).length === 0 && (
                  <tr><td colSpan={4} className="p-4 text-center text-gray-400">Belum ada data siswa untuk kelas ini.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* --- STUDENT DETAIL MODAL --- */}
        {selectedStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
             <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in">
                <div className="bg-emerald-600 p-4 flex justify-between items-center text-white">
                   <h3 className="font-bold text-lg">Biodata Siswa</h3>
                   <button onClick={() => setSelectedStudent(null)} className="hover:bg-white/20 p-1 rounded-full"><X size={20}/></button>
                </div>
                <div className="p-6">
                   <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-2xl font-bold text-gray-500">
                         {selectedStudent.name.charAt(0)}
                      </div>
                      <div>
                         <h2 className="text-xl font-bold text-gray-800">{selectedStudent.name}</h2>
                         <p className="text-sm text-gray-500">NISN: {selectedStudent.nisn} | Kelas: {selectedStudent.className}</p>
                         <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium ${selectedStudent.gender === 'L' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>
                            {selectedStudent.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                         </span>
                      </div>
                   </div>
                   
                   <div className="space-y-4">
                      <div className="flex items-start gap-3">
                         <MapPin size={18} className="text-gray-400 mt-1" />
                         <div>
                            <p className="text-xs font-bold text-gray-500 uppercase">Alamat</p>
                            <p className="text-sm text-gray-800">{selectedStudent.address}</p>
                         </div>
                      </div>
                      <div className="flex items-start gap-3">
                         <Phone size={18} className="text-gray-400 mt-1" />
                         <div>
                            <p className="text-xs font-bold text-gray-500 uppercase">Telepon</p>
                            <p className="text-sm text-gray-800">{selectedStudent.phone || '-'}</p>
                         </div>
                      </div>
                      <div className="flex items-start gap-3">
                         <UserIcon size={18} className="text-gray-400 mt-1" />
                         <div>
                            <p className="text-xs font-bold text-gray-500 uppercase">Orang Tua (Ayah)</p>
                            <p className="text-sm text-gray-800">{selectedStudent.fatherName} <span className="text-gray-400 text-xs">({selectedStudent.fatherJob})</span></p>
                         </div>
                      </div>
                   </div>

                   <div className="mt-8 pt-4 border-t flex justify-end">
                      <button onClick={() => setSelectedStudent(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium text-sm">Tutup</button>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    );
  };

  const SiswaView = () => (
    <div className="space-y-6">
       <div className="bg-white p-6 rounded-xl shadow-sm border border-emerald-100 flex items-center gap-6">
         <img src={user.avatar} className="w-24 h-24 rounded-full object-cover border-4 border-emerald-100" alt="Student" />
         <div>
           <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
           <p className="text-gray-500">Kelas {user.className} | NISN: {user.nisn}</p>
           <div className="mt-2 flex gap-2">
             <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded-full font-medium">Status: Aktif</span>
             <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">Semester Genap</span>
           </div>
         </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="bg-white p-6 rounded-xl shadow-sm">
           <h3 className="text-lg font-bold text-gray-800 mb-4">Rekap Absensi Saya</h3>
           <div className="space-y-3">
             <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
               <span>Sakit</span>
               <span className="font-bold text-gray-800">1 Hari</span>
             </div>
             <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
               <span>Izin</span>
               <span className="font-bold text-gray-800">0 Hari</span>
             </div>
             <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
               <span>Alpha</span>
               <span className="font-bold text-gray-800">0 Hari</span>
             </div>
           </div>
         </div>
         
         <div className="bg-white p-6 rounded-xl shadow-sm">
           <h3 className="text-lg font-bold text-gray-800 mb-4">Pengumuman Terbaru</h3>
           <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
             <p className="font-bold text-blue-900">Libur Awal Ramadhan</p>
             <p className="text-sm text-blue-700 mt-1">Diberitahukan bahwa libur awal puasa dimulai tanggal...</p>
           </div>
         </div>
       </div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
          {user.role === UserRole.SISWA ? 'Hai,' : 'Dashboard'} {user.role === UserRole.SISWA ? user.name.split(' ')[0] : user.role.replace('_', ' ')}
        </h1>
        <p className="text-gray-500 mt-1">Selamat datang di Sistem Informasi PRIMA 8.</p>
      </header>

      {/* --- ANNOUNCEMENT BANNER SECTION (ALL ROLES) --- */}
      <AnnouncementBanner />

      {/* Role Views */}
      {user.role === UserRole.SUPER_ADMIN && <SuperAdminView />}
      {user.role === UserRole.ADMIN_TU && <AdminTUView />}
      {user.role === UserRole.KEPALA_MADRASAH && <KepalaMadrasahView />}
      {user.role === UserRole.GURU_MAPEL && <GuruMapelView />}
      {user.role === UserRole.WALI_KELAS && <WaliKelasView />}
      {user.role === UserRole.SISWA && <SiswaView />}
    </div>
  );
};