import React, { useState, useEffect } from 'react';
import { User, UserRole, Student } from '../types';
import { MOCK_STUDENTS } from '../services/mockData';
import { 
  CalendarCheck, 
  Save, 
  Printer, 
  Filter, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock,
  Download,
  Users,
  Loader2,
  Trash2
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface AttendanceManagementProps {
  user: User;
}

// --- Helper untuk Config PDF ---
const getAppConfig = () => {
  const saved = localStorage.getItem('appConfig');
  return saved ? JSON.parse(saved) : {
    schoolName: 'MTsN 8 Tulungagung',
    institutionName: 'KEMENTERIAN AGAMA REPUBLIK INDONESIA',
    institutionAddress: 'KANTOR KEMENTERIAN AGAMA KABUPATEN TULUNGAGUNG',
    institutionContact: 'Jalan Panjaitan No. 12',
    academicYear: '2023/2024',
    headmasterName: 'Kepala Madrasah'
  };
};

export const AttendanceManagement: React.FC<AttendanceManagementProps> = ({ user }) => {
  
  // ==========================================
  // VIEW 1: WALI KELAS (INPUT ABSENSI)
  // ==========================================
  const WaliKelasView = () => {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    // State untuk menyimpan status absensi: { studentId: 'H' | 'S' | 'I' | 'A' }
    const [attendanceData, setAttendanceData] = useState<Record<string, string>>({});
    const [isSaving, setIsSaving] = useState(false);
    
    // Filter siswa sesuai kelas wali
    const classStudents = MOCK_STUDENTS.filter(s => s.className === user.kelas_ampu && s.status === 'Aktif');

    // EFFECT: LOAD DATA DARI LOCAL STORAGE SAAT TANGGAL / KELAS BERUBAH
    useEffect(() => {
        if (!user.kelas_ampu) return;

        const storageKey = `absensi_${user.kelas_ampu}_${date}`;
        const savedData = localStorage.getItem(storageKey);

        if (savedData) {
            // Jika ada data tersimpan, gunakan data tersebut
            setAttendanceData(JSON.parse(savedData));
        } else {
            // Jika tidak ada, reset ke default 'H' (Hadir) semua
            const initialData: Record<string, string> = {};
            classStudents.forEach(s => {
                initialData[s.id] = 'H'; 
            });
            setAttendanceData(initialData);
        }
    }, [date, user.kelas_ampu]);

    const handleStatusChange = (studentId: string, status: string) => {
        setAttendanceData(prev => ({ ...prev, [studentId]: status }));
    };

    const handleSave = () => {
        setIsSaving(true);
        
        // Simulasi delay network sedikit untuk UX
        setTimeout(() => {
             const storageKey = `absensi_${user.kelas_ampu}_${date}`;
             
             // Simpan ke Local Storage
             localStorage.setItem(storageKey, JSON.stringify(attendanceData));
             
             setIsSaving(false);
             alert(`Data kehadiran kelas ${user.kelas_ampu} tanggal ${date} BERHASIL DISIMPAN di Local Storage!`);
        }, 600);
    };
    
    const handleResetDay = () => {
        if(confirm("Apakah Anda yakin ingin mereset data absensi hari ini kembali ke 'Hadir' semua?")) {
            const initialData: Record<string, string> = {};
            classStudents.forEach(s => { initialData[s.id] = 'H'; });
            setAttendanceData(initialData);
            
            // Hapus dari storage juga jika ingin benar-benar reset
            const storageKey = `absensi_${user.kelas_ampu}_${date}`;
            localStorage.removeItem(storageKey);
        }
    };

    // Calculate Realtime Counts based on attendanceData state
    const counts = {
        H: Object.values(attendanceData).filter(v => v === 'H').length,
        S: Object.values(attendanceData).filter(v => v === 'S').length,
        I: Object.values(attendanceData).filter(v => v === 'I').length,
        A: Object.values(attendanceData).filter(v => v === 'A').length,
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-emerald-100 flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">Input Absensi Harian</h2>
                    <p className="text-gray-500 text-sm">Kelas: <span className="font-bold text-emerald-600">{user.kelas_ampu}</span></p>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={handleResetDay}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                        title="Reset Default"
                    >
                        <Trash2 size={20} />
                    </button>
                    <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-lg border border-gray-200">
                        <CalendarCheck size={20} className="text-emerald-600"/>
                        <input 
                            type="date" 
                            value={date} 
                            onChange={(e) => setDate(e.target.value)}
                            className="bg-transparent outline-none font-medium text-gray-700 cursor-pointer"
                        />
                    </div>
                </div>
            </div>

            {/* Summary Card - Realtime Update */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-green-50 p-3 rounded-lg border border-green-100 text-center transition-all duration-300">
                    <span className="block text-2xl font-bold text-green-700">{counts.H}</span>
                    <span className="text-xs font-medium text-green-600">Hadir</span>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-center transition-all duration-300">
                    <span className="block text-2xl font-bold text-blue-700">{counts.S}</span>
                    <span className="text-xs font-medium text-blue-600">Sakit</span>
                </div>
                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100 text-center transition-all duration-300">
                    <span className="block text-2xl font-bold text-yellow-700">{counts.I}</span>
                    <span className="text-xs font-medium text-yellow-600">Izin</span>
                </div>
                <div className="bg-red-50 p-3 rounded-lg border border-red-100 text-center transition-all duration-300">
                    <span className="block text-2xl font-bold text-red-700">{counts.A}</span>
                    <span className="text-xs font-medium text-red-600">Alpha</span>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-600 font-medium border-b text-sm">
                        <tr>
                            <th className="px-6 py-3 w-10">No</th>
                            <th className="px-6 py-3">Nama Siswa</th>
                            <th className="px-6 py-3 text-center">Status Kehadiran</th>
                            <th className="px-6 py-3">Keterangan</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {classStudents.map((student, idx) => (
                            <tr key={student.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 text-center text-gray-500">{idx + 1}</td>
                                <td className="px-6 py-4 font-medium text-gray-800">{student.name}</td>
                                <td className="px-6 py-4">
                                    <div className="flex justify-center gap-4">
                                        {(['H', 'S', 'I', 'A'] as const).map((status) => (
                                            <label key={status} className={`
                                                cursor-pointer w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all transform duration-200 select-none
                                                ${attendanceData[student.id] === status 
                                                    ? (status === 'H' ? 'bg-green-600 text-white shadow-md scale-110 ring-2 ring-green-200' : 
                                                       status === 'S' ? 'bg-blue-600 text-white shadow-md scale-110 ring-2 ring-blue-200' :
                                                       status === 'I' ? 'bg-yellow-500 text-white shadow-md scale-110 ring-2 ring-yellow-200' : 'bg-red-600 text-white shadow-md scale-110 ring-2 ring-red-200')
                                                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}
                                            `}>
                                                <input 
                                                    type="radio" 
                                                    name={`status-${student.id}`} 
                                                    className="hidden" 
                                                    checked={attendanceData[student.id] === status}
                                                    onChange={() => handleStatusChange(student.id, status)}
                                                />
                                                {status}
                                            </label>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <input type="text" placeholder="Catatan..." className="w-full border border-gray-200 rounded px-2 py-1 text-sm focus:border-emerald-500 outline-none transition" />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            <div className="flex justify-end pt-4 pb-8">
                 <button 
                    onClick={handleSave} 
                    disabled={isSaving}
                    className="flex items-center gap-2 bg-emerald-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition disabled:opacity-70 disabled:cursor-not-allowed"
                 >
                    {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} 
                    {isSaving ? 'Menyimpan...' : 'Simpan Absensi'}
                 </button>
            </div>
        </div>
    );
  };

  // ==========================================
  // VIEW 2: GURU MAPEL (CETAK JURNAL) - PRESERVED
  // ==========================================
  const GuruMapelView = () => {
    const [selectedClass, setSelectedClass] = useState('7A');
    const [month, setMonth] = useState('Juli');

    const handlePrintJournal = () => {
        const doc = new jsPDF('landscape');
        const config = getAppConfig();
        const students = MOCK_STUDENTS.filter(s => s.className === selectedClass).sort((a, b) => a.name.localeCompare(b.name));

        // 1. KOP SURAT
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(config.institutionName, 148, 10, { align: 'center' }); // Centered Landscape A4
        doc.setFontSize(12);
        doc.text(config.institutionAddress, 148, 16, { align: 'center' });
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(config.institutionContact, 148, 21, { align: 'center' });
        doc.setLineWidth(0.5);
        doc.line(10, 24, 286, 24);

        // 2. JUDUL
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`JURNAL PRESENSI KELAS ${selectedClass}`, 148, 32, { align: 'center' });
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Bulan: ${month} | Tahun Ajaran: ${config.academicYear}`, 148, 37, { align: 'center' });

        // 3. TABEL
        // Generate columns 1-31
        const dateColumns = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
        const head = [['No', 'NIS', 'Nama Siswa', ...dateColumns]];
        
        const body = students.map((s, idx) => [
            idx + 1,
            s.nis,
            s.name,
            ...Array(31).fill('') // Empty cells for manual check
        ]);

        autoTable(doc, {
            startY: 42,
            head: head,
            body: body,
            theme: 'grid',
            headStyles: { fillColor: [255, 255, 255], textColor: 0, lineWidth: 0.1, lineColor: 0, halign: 'center', fontSize: 7 },
            bodyStyles: { lineWidth: 0.1, lineColor: 0, fontSize: 8 },
            styles: { cellPadding: 1, overflow: 'linebreak' },
            columnStyles: {
                0: { cellWidth: 8 },  // No
                1: { cellWidth: 15 }, // NIS
                2: { cellWidth: 45 }, // Nama
                // Automatic width for the rest 31 columns
            }
        });

        // 4. SIGNATURE
        const finalY = (doc as any).lastAutoTable.finalY + 10;
        if (finalY < 180) { // Only if space permits
             doc.text("Mengetahui,", 220, finalY);
             doc.text("Kepala Madrasah", 220, finalY + 5);
             doc.text("_______________________", 220, finalY + 25);
             doc.text("NIP. ............................", 220, finalY + 30);
        }

        doc.save(`Jurnal_Kelas_${selectedClass}_${month}.pdf`);
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-emerald-100 text-center">
                <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-4">
                    <Printer size={32} />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Cetak Jurnal Presensi Kelas</h2>
                <p className="text-gray-500 max-w-md mx-auto">Fitur ini digunakan untuk mencetak lembar absensi manual (kosong) yang akan diisi oleh guru saat mengajar di kelas.</p>

                <div className="flex flex-col md:flex-row justify-center gap-4 mt-8">
                     <div className="text-left">
                        <label className="block text-sm font-bold text-gray-700 mb-1">Pilih Kelas</label>
                        <select 
                            value={selectedClass} 
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="w-48 p-2 border border-gray-300 rounded-lg outline-none focus:border-emerald-500"
                        >
                            {['7A', '7B', '8A', '8B', '9A', '9C'].map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                     </div>
                     <div className="text-left">
                        <label className="block text-sm font-bold text-gray-700 mb-1">Bulan</label>
                        <select 
                            value={month} 
                            onChange={(e) => setMonth(e.target.value)}
                            className="w-48 p-2 border border-gray-300 rounded-lg outline-none focus:border-emerald-500"
                        >
                            {['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'].map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                     </div>
                </div>

                <button 
                    onClick={handlePrintJournal}
                    className="mt-8 bg-emerald-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 flex items-center gap-2 mx-auto"
                >
                    <Download size={20} /> Download PDF Jurnal
                </button>
            </div>
        </div>
    );
  };

  // ==========================================
  // VIEW 3: ADMIN / KEPSEK (MONITORING)
  // ==========================================
  const MonitoringView = () => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Monitoring Absensi Harian</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Kehadiran Hari Ini</p>
                            <h3 className="text-3xl font-bold text-gray-800 mt-1">92%</h3>
                        </div>
                        <CheckCircle className="text-green-500" size={24} />
                    </div>
                    <p className="text-xs text-green-600 mt-2 font-medium">+2% dari kemarin</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Sakit</p>
                            <h3 className="text-3xl font-bold text-gray-800 mt-1">12</h3>
                        </div>
                        <AlertCircle className="text-blue-500" size={24} />
                    </div>
                </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-yellow-500">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Izin</p>
                            <h3 className="text-3xl font-bold text-gray-800 mt-1">5</h3>
                        </div>
                        <Clock className="text-yellow-500" size={24} />
                    </div>
                </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-red-500">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Tanpa Keterangan</p>
                            <h3 className="text-3xl font-bold text-gray-800 mt-1">3</h3>
                        </div>
                        <XCircle className="text-red-500" size={24} />
                    </div>
                     <p className="text-xs text-red-600 mt-2 font-medium">Perlu tindak lanjut</p>
                </div>
            </div>

            {/* List Absensi Per Kelas (Mock) */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-gray-800">Rekapitulasi Per Kelas</h3>
                    <button className="text-sm text-blue-600 font-medium">Lihat Detail</button>
                </div>
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                        <tr>
                            <th className="px-6 py-3">Kelas</th>
                            <th className="px-6 py-3">Total Siswa</th>
                            <th className="px-6 py-3">Hadir</th>
                            <th className="px-6 py-3">Tidak Masuk</th>
                            <th className="px-6 py-3">Persentase</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        <tr>
                            <td className="px-6 py-3 font-bold">7A</td>
                            <td className="px-6 py-3">32</td>
                            <td className="px-6 py-3 text-green-600 font-bold">30</td>
                            <td className="px-6 py-3">2</td>
                            <td className="px-6 py-3">93%</td>
                        </tr>
                        <tr>
                            <td className="px-6 py-3 font-bold">7B</td>
                            <td className="px-6 py-3">30</td>
                            <td className="px-6 py-3 text-green-600 font-bold">30</td>
                            <td className="px-6 py-3">0</td>
                            <td className="px-6 py-3">100%</td>
                        </tr>
                        <tr>
                            <td className="px-6 py-3 font-bold">8A</td>
                            <td className="px-6 py-3">31</td>
                            <td className="px-6 py-3 text-green-600 font-bold">28</td>
                            <td className="px-6 py-3">3</td>
                            <td className="px-6 py-3 text-orange-500">90%</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
        {/* Render view based on role */}
        {user.role === UserRole.WALI_KELAS && <WaliKelasView />}
        {user.role === UserRole.GURU_MAPEL && <GuruMapelView />}
        {(user.role === UserRole.SUPER_ADMIN || user.role === UserRole.ADMIN_TU || user.role === UserRole.KEPALA_MADRASAH) && <MonitoringView />}
        {/* Fallback for Students */}
        {user.role === UserRole.SISWA && (
             <div className="text-center py-20 text-gray-500">
                <CalendarCheck size={48} className="mx-auto mb-4 text-gray-300"/>
                <h3 className="text-xl font-bold">Menu Absensi</h3>
                <p>Silakan lihat rekap absensi di menu Dashboard Profil.</p>
             </div>
        )}
    </div>
  );
};