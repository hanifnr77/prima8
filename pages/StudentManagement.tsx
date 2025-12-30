import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_STUDENTS } from '../services/mockData';
import { Student, User, UserRole } from '../types';
import { 
  Search, 
  Plus, 
  Trash2, 
  Edit, 
  FileSpreadsheet, 
  Filter, 
  X, 
  Save, 
  ChevronRight,
  User as UserIcon,
  BookOpen,
  Users,
  Download,
  FileText,
  Printer
} from 'lucide-react';

// Import Libraries (Assuming they are available in global scope via CDN/ImportMap as per index.html)
// Note: In a real build environment, you would do: import jsPDF from 'jspdf'; etc.
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface StudentManagementProps {
  user: User;
}

// Opsi Pekerjaan Standar
const JOB_OPTIONS = [
  "Tidak Bekerja", "PNS", "TNI/Polri", "Karyawan Swasta", 
  "Wiraswasta", "Petani/Peternak", "Nelayan", "Buruh", 
  "Pensiunan", "Ibu Rumah Tangga", "Lainnya"
];

export const StudentManagement: React.FC<StudentManagementProps> = ({ user }) => {
  // --- 1. State Management ---
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Logic untuk Wali Kelas: Default filter class ke kelas_ampu, lainnya 'All'
  const isWaliKelas = user.role === UserRole.WALI_KELAS;
  const defaultClassFilter = isWaliKelas && user.kelas_ampu ? user.kelas_ampu : 'All';
  const [selectedClass, setSelectedClass] = useState(defaultClassFilter);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false); // Dropdown toggle

  // Form State - Lengkap sesuai EMIS (Extended with local guardianAddress)
  const initialFormState: Student & { guardianAddress?: string } = {
    id: '',
    nis: '',
    nisn: '',
    name: '',
    className: isWaliKelas && user.kelas_ampu ? user.kelas_ampu : '7A',
    gender: 'L',
    birthPlace: '',
    birthDate: '',
    religion: 'Islam',
    familyStatus: 'Kandung',
    childOrder: 1,
    phone: '',
    address: '',
    
    originSchool: '',
    acceptanceDate: new Date().toISOString().split('T')[0],

    fatherName: '',
    fatherJob: 'Wiraswasta', // Default
    motherName: '',
    motherJob: 'Ibu Rumah Tangga', // Default
    guardianName: '',
    guardianJob: 'Lainnya',
    parentAddress: '',
    guardianAddress: '', // New Field

    status: 'Aktif',
    kipStatus: false
  };
  
  const [formData, setFormData] = useState<Student & { guardianAddress?: string }>(initialFormState);

  // Effect untuk memastikan Wali Kelas tidak bisa mengganti filter
  useEffect(() => {
    if (isWaliKelas && user.kelas_ampu) {
      setSelectedClass(user.kelas_ampu);
    }
  }, [isWaliKelas, user.kelas_ampu]);

  // --- 2. Logic & Filtering ---
  
  const uniqueClasses = useMemo(() => {
    const classes = new Set(students.map(s => s.className));
    return ['All', ...Array.from(classes).sort()];
  }, [students]);

  const filteredStudents = students.filter(student => {
    const matchSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      student.nisn.includes(searchQuery) ||
      student.nis.includes(searchQuery);
      
    const matchClass = selectedClass === 'All' || student.className === selectedClass;
    
    // Security check: Wali Kelas hanya boleh melihat kelasnya sendiri
    const permissionCheck = isWaliKelas ? student.className === user.kelas_ampu : true;

    return matchSearch && matchClass && permissionCheck;
  });

  // --- 3. EXPORT HANDLERS (New Feature) ---
  
  // Helper: Get Config from LocalStorage
  const getAppConfig = () => {
    const saved = localStorage.getItem('appConfig');
    return saved ? JSON.parse(saved) : {
      schoolName: 'MTsN 8 Tulungagung',
      schoolAddress: 'Jl. Raya Tulungagung - Blitar',
      headmasterName: 'Drs. H. Kepala Madrasah',
      headmasterNip: '19750101 200001 1 001'
    };
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredStudents.map((s, i) => ({
      No: i + 1,
      NIS: s.nis,
      NISN: s.nisn,
      Nama_Lengkap: s.name,
      Kelas: s.className,
      JK: s.gender,
      Tempat_Lahir: s.birthPlace,
      Tanggal_Lahir: s.birthDate,
      Agama: s.religion,
      Nama_Ayah: s.fatherName,
      Nama_Ibu: s.motherName,
      Alamat: s.address,
      Status: s.status
    })));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data Siswa");
    XLSX.writeFile(workbook, `Data_Siswa_${selectedClass}_${new Date().toISOString().slice(0,10)}.xlsx`);
    setShowExportMenu(false);
  };

  const exportToCSV = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredStudents);
    const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Data_Siswa_${selectedClass}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowExportMenu(false);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const config = getAppConfig();

    // 1. HEADER (KOP SURAT)
    // If Logo exists in config (Base64), add it
    if (config.logoInstansi) {
      try {
        doc.addImage(config.logoInstansi, 'PNG', 15, 10, 20, 20);
      } catch (e) { console.error("Logo Error", e); }
    }

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("KEMENTERIAN AGAMA REPUBLIK INDONESIA", 105, 15, { align: "center" });
    doc.setFontSize(16);
    doc.text(config.schoolName.toUpperCase(), 105, 22, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(config.schoolAddress, 105, 28, { align: "center" });
    doc.line(15, 32, 195, 32); // Horizontal Line

    // 2. JUDUL LAPORAN
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`DATA SISWA KELAS ${selectedClass === 'All' ? 'SEMUA' : selectedClass}`, 105, 42, { align: "center" });
    doc.setFontSize(10);
    doc.text(`Tahun Ajaran ${config.academicYear || '2023/2024'}`, 105, 47, { align: "center" });

    // 3. TABEL DATA
    const tableColumn = ["No", "NISN", "Nama Lengkap", "L/P", "Tempat/Tgl Lahir", "Nama Ayah"];
    const tableRows = filteredStudents.map((s, index) => [
      index + 1,
      s.nisn,
      s.name,
      s.gender,
      `${s.birthPlace}, ${s.birthDate}`,
      s.fatherName
    ]);

    autoTable(doc, {
      startY: 55,
      head: [tableColumn],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] }, // Emerald-500 color
      styles: { fontSize: 8 },
    });

    // 4. TANDA TANGAN (SIGNATURE)
    const finalY = (doc as any).lastAutoTable.finalY + 20;
    
    // Check if we need new page for signature
    if (finalY > 250) {
      doc.addPage();
    }

    const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    
    doc.setFont("helvetica", "normal");
    doc.text(`Tulungagung, ${dateStr}`, 140, finalY);
    doc.text("Kepala Madrasah,", 140, finalY + 5);
    
    doc.setFont("helvetica", "bold");
    doc.text(config.headmasterName, 140, finalY + 25);
    doc.setFont("helvetica", "normal");
    doc.text(`NIP. ${config.headmasterNip}`, 140, finalY + 30);

    doc.save(`Laporan_Siswa_${selectedClass}.pdf`);
    setShowExportMenu(false);
  };

  const handleDownloadTemplate = () => {
      // CSV Template Download Logic (Existing)
      const headers = ["NO", "NIS", "NISN", "NAMA LENGKAP", "KELAS", "JK", "TEMPAT LAHIR", "TGL LAHIR", "AGAMA", "STATUS KELUARGA", "ANAK KE", "NO HP", "ALAMAT SISWA", "SEKOLAH ASAL", "TGL DITERIMA", "NAMA AYAH", "PEKERJAAN AYAH", "NAMA IBU", "PEKERJAAN IBU", "NAMA WALI", "PEKERJAAN WALI", "ALAMAT ORTU/WALI"];
      const sampleRow = ["1", "23001", "0012345678", "AHMAD CONTOH", "7A", "L", "TULUNGAGUNG", "2010-01-01", "ISLAM", "KANDUNG", "1", "081234567890", "JL. CONTOH NO 1", "SDN 1 CONTOH", "2023-07-15", "AYAH CONTOH", "WIRASWASTA", "IBU CONTOH", "IRT", "-", "-", "JL. CONTOH NO 1"];
      const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + sampleRow.join(",");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "TEMPLATE_DATA_SISWA_PRIMA8.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  // --- 4. Action Handlers ---

  const handleDelete = (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus data siswa ini? Data yang dihapus tidak dapat dikembalikan.')) {
      setStudents(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleEdit = (student: Student) => {
    setFormData({ ...student, guardianAddress: '' });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setFormData({ 
      ...initialFormState, 
      id: Math.random().toString(36).substr(2, 9),
      className: isWaliKelas && user.kelas_ampu ? user.kelas_ampu : '7A'
    });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing) {
      setStudents(prev => prev.map(s => s.id === formData.id ? formData : s));
      alert('Data siswa berhasil diperbarui!');
    } else {
      setStudents(prev => [formData, ...prev]);
      alert('Siswa baru berhasil ditambahkan!');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6" onClick={() => setShowExportMenu(false)}>
      
      {/* --- Header Section --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <nav className="flex text-sm text-gray-500 mb-1">
            <span>Dashboard</span>
            <ChevronRight size={16} className="mx-1" />
            <span className="text-emerald-600 font-medium">Kesiswaan</span>
          </nav>
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Data Siswa</h1>
          <p className="text-gray-500 text-sm">
            {isWaliKelas 
              ? `Kelola data siswa khusus kelas ${user.kelas_ampu}`
              : 'Kelola data induk siswa, mutasi, dan status akademik.'}
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* EXPORT DROPDOWN */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button 
               onClick={() => setShowExportMenu(!showExportMenu)}
               className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm font-medium shadow-sm"
            >
              <Download size={18} className="text-blue-600" />
              <span className="hidden md:inline">Export Data</span>
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 z-20 animate-fade-in-up">
                 <button onClick={exportToExcel} className="w-full text-left px-4 py-2 hover:bg-emerald-50 text-sm text-gray-700 flex items-center gap-2">
                   <FileSpreadsheet size={16} className="text-green-600"/> Excel (.xlsx)
                 </button>
                 <button onClick={exportToCSV} className="w-full text-left px-4 py-2 hover:bg-blue-50 text-sm text-gray-700 flex items-center gap-2">
                   <FileText size={16} className="text-blue-600"/> CSV (.csv)
                 </button>
                 <div className="h-px bg-gray-100 my-1"></div>
                 <button onClick={exportToPDF} className="w-full text-left px-4 py-2 hover:bg-red-50 text-sm text-gray-700 flex items-center gap-2">
                   <Printer size={16} className="text-red-600"/> Laporan PDF
                 </button>
              </div>
            )}
          </div>
          
          <button 
             onClick={handleDownloadTemplate}
             className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm font-medium shadow-sm"
          >
            <FileSpreadsheet size={18} className="text-emerald-600" />
            <span className="hidden md:inline">Template Import</span>
          </button>
          
          <button 
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition text-sm font-bold shadow-lg shadow-emerald-200"
          >
            <Plus size={18} />
            Tambah Siswa
          </button>
        </div>
      </div>

      {/* --- Toolbar Area (Search & Filter) --- */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex items-center gap-4 w-full md:w-auto flex-1">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Cari Nama, NIS, atau NISN..." 
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2 border-l pl-4 border-gray-300">
            <Filter size={18} className="text-gray-500" />
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              disabled={isWaliKelas} // Disable filter for Wali Kelas
              className={`py-2 pl-2 pr-8 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-sm ${isWaliKelas ? 'bg-gray-100 cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
            >
              {isWaliKelas ? (
                 <option value={user.kelas_ampu}>Kelas {user.kelas_ampu}</option>
              ) : (
                uniqueClasses.map(cls => (
                  <option key={cls} value={cls}>{cls === 'All' ? 'Semua Kelas' : `Kelas ${cls}`}</option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="text-sm text-gray-500">
          Menampilkan <span className="font-bold text-gray-800">{filteredStudents.length}</span> siswa
        </div>
      </div>

      {/* --- Data Table --- */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200 text-sm uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 w-16 text-center">No</th>
                <th className="px-6 py-4">NIS / NISN</th>
                <th className="px-6 py-4">Nama Lengkap</th>
                <th className="px-6 py-4">Kelas</th>
                <th className="px-6 py-4 text-center">L/P</th>
                <th className="px-6 py-4">Ortu (Ayah)</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.length > 0 ? filteredStudents.map((student, index) => (
                <tr key={student.id} className="hover:bg-emerald-50/30 transition group">
                  <td className="px-6 py-4 text-center text-gray-500 text-sm">{index + 1}</td>
                  <td className="px-6 py-4 font-mono text-sm text-gray-600 bg-gray-50/50 w-fit">
                    <div className="flex flex-col">
                      <span className="font-bold">{student.nis}</span>
                      <span className="text-xs text-gray-400">{student.nisn}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-900">{student.name}</span>
                      {student.kipStatus && (
                        <span className="text-[10px] bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded w-fit mt-0.5">Penerima KIP</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                      {student.className}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mx-auto
                      ${student.gender === 'L' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>
                      {student.gender}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                     {student.fatherName || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                      ${student.status === 'Aktif' ? 'bg-emerald-100 text-emerald-800' : 
                        student.status === 'Mutasi' ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800'}`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEdit(student)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition" 
                        title="Edit Lengkap"
                      >
                        <Edit size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(student.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition" 
                        title="Hapus Siswa"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                     Data tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- WIDE Modal Form (Two Columns) --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col animate-scale-in">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50 flex-shrink-0">
              <div>
                 <h3 className="text-xl font-bold text-gray-800">
                    {isEditing ? 'Edit Data Siswa Lengkap' : 'Tambah Siswa Baru'}
                 </h3>
                 <p className="text-sm text-gray-500 mt-1">Lengkapi formulir sesuai data EMIS/Dapodik.</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition p-1 hover:bg-gray-200 rounded-full"
              >
                <X size={24} />
              </button>
            </div>
            
            {/* Modal Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6 bg-white">
              <form id="studentForm" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* --- KOLOM KIRI: Identitas Siswa --- */}
                {/* Added lg:border-r lg:border-gray-200 lg:pr-8 for visual divider */}
                <div className="space-y-6 lg:border-r lg:border-gray-200 lg:pr-8">
                   <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                      <div className="bg-emerald-100 p-1.5 rounded text-emerald-700"><UserIcon size={18}/></div>
                      <h4 className="font-bold text-gray-700">Data Diri Siswa</h4>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">NIS Lokal</label>
                        <input type="text" required className="input-field" value={formData.nis} onChange={(e) => setFormData({...formData, nis: e.target.value})} placeholder="Ex: 23001" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">NISN (Nasional)</label>
                        <input type="text" required className="input-field" value={formData.nisn} onChange={(e) => setFormData({...formData, nisn: e.target.value})} placeholder="Ex: 0012345678" />
                      </div>
                   </div>

                   <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Nama Lengkap</label>
                      <input type="text" required className="input-field" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Kelas</label>
                        <select 
                          className={`input-field bg-white ${isWaliKelas ? 'bg-gray-100 opacity-70 cursor-not-allowed' : ''}`}
                          value={formData.className}
                          disabled={isWaliKelas} // Lock class for Wali Kelas
                          onChange={(e) => setFormData({...formData, className: e.target.value})}
                        >
                          <option value="7A">7A</option>
                          <option value="7B">7B</option>
                          <option value="8A">8A</option>
                          <option value="8B">8B</option>
                          <option value="9A">9A</option>
                          <option value="9C">9C</option>
                        </select>
                      </div>
                      <div>
                         <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Jenis Kelamin</label>
                         <div className="flex gap-4 pt-2">
                           <label className="flex items-center gap-2 cursor-pointer">
                             <input type="radio" name="gender" checked={formData.gender === 'L'} onChange={() => setFormData({...formData, gender: 'L'})} className="accent-emerald-600" />
                             <span className="text-sm">Laki-laki</span>
                           </label>
                           <label className="flex items-center gap-2 cursor-pointer">
                             <input type="radio" name="gender" checked={formData.gender === 'P'} onChange={() => setFormData({...formData, gender: 'P'})} className="accent-emerald-600" />
                             <span className="text-sm">Perempuan</span>
                           </label>
                         </div>
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Tempat Lahir</label>
                        <input type="text" className="input-field" value={formData.birthPlace} onChange={(e) => setFormData({...formData, birthPlace: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Tanggal Lahir</label>
                        <input type="date" className="input-field" value={formData.birthDate} onChange={(e) => setFormData({...formData, birthDate: e.target.value})} />
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Agama</label>
                        <select className="input-field bg-white" value={formData.religion} onChange={(e) => setFormData({...formData, religion: e.target.value})}>
                          <option value="Islam">Islam</option>
                          <option value="Kristen">Kristen</option>
                          <option value="Katolik">Katolik</option>
                          <option value="Hindu">Hindu</option>
                          <option value="Buddha">Buddha</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Anak Ke-</label>
                        <input type="number" className="input-field" value={formData.childOrder} onChange={(e) => setFormData({...formData, childOrder: parseInt(e.target.value)})} />
                      </div>
                   </div>

                   {/* Added: Family Status */}
                   <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Status Keluarga</label>
                      <select 
                        className="input-field bg-white" 
                        value={formData.familyStatus} 
                        onChange={(e) => setFormData({...formData, familyStatus: e.target.value as any})}
                      >
                        <option value="Kandung">Anak Kandung</option>
                        <option value="Tiri">Anak Tiri</option>
                        <option value="Angkat">Anak Angkat</option>
                      </select>
                   </div>

                   <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Alamat Siswa</label>
                      <textarea rows={2} className="input-field" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})}></textarea>
                   </div>
                   
                   <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">No. HP Siswa</label>
                      <input type="text" className="input-field" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                   </div>
                </div>

                {/* --- KOLOM KANAN: Data Ortu & Akademik --- */}
                <div className="space-y-8">
                   
                   {/* Data Orang Tua */}
                   <div className="space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                          <div className="bg-blue-100 p-1.5 rounded text-blue-700"><Users size={18}/></div>
                          <h4 className="font-bold text-gray-700">Data Orang Tua / Wali</h4>
                       </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Nama Ayah</label>
                          <input type="text" className="input-field" value={formData.fatherName} onChange={(e) => setFormData({...formData, fatherName: e.target.value})} />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Pekerjaan Ayah</label>
                          <select 
                            className="input-field bg-white" 
                            value={formData.fatherJob} 
                            onChange={(e) => setFormData({...formData, fatherJob: e.target.value})}
                          >
                            {JOB_OPTIONS.map(job => <option key={`f-${job}`} value={job}>{job}</option>)}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Nama Ibu</label>
                          <input type="text" className="input-field" value={formData.motherName} onChange={(e) => setFormData({...formData, motherName: e.target.value})} />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Pekerjaan Ibu</label>
                          <select 
                            className="input-field bg-white" 
                            value={formData.motherJob} 
                            onChange={(e) => setFormData({...formData, motherJob: e.target.value})}
                          >
                            {JOB_OPTIONS.map(job => <option key={`m-${job}`} value={job}>{job}</option>)}
                          </select>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Alamat Orang Tua</label>
                        <textarea rows={2} className="input-field" value={formData.parentAddress} onChange={(e) => setFormData({...formData, parentAddress: e.target.value})}></textarea>
                      </div>

                      {/* Added: Guardian Section */}
                      <div className="pt-4 mt-2 border-t border-gray-100">
                        <h5 className="font-bold text-gray-700 text-sm mb-3 flex items-center gap-2">
                           Data Wali <span className="text-gray-400 font-normal text-xs">(Opsional)</span>
                        </h5>
                        <div className="space-y-3">
                           <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Nama Wali</label>
                                <input 
                                  type="text" 
                                  className="input-field" 
                                  value={formData.guardianName || ''} 
                                  onChange={(e) => setFormData({...formData, guardianName: e.target.value})} 
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Pekerjaan Wali</label>
                                <select 
                                  className="input-field bg-white" 
                                  value={formData.guardianJob || ''} 
                                  onChange={(e) => setFormData({...formData, guardianJob: e.target.value})}
                                >
                                  {JOB_OPTIONS.map(job => <option key={`g-${job}`} value={job}>{job}</option>)}
                                </select>
                              </div>
                           </div>
                           <div>
                              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Alamat Wali</label>
                              <textarea 
                                rows={2} 
                                className="input-field" 
                                value={formData.guardianAddress || ''} 
                                onChange={(e) => setFormData({...formData, guardianAddress: e.target.value})}
                              ></textarea>
                           </div>
                        </div>
                      </div>
                   </div>

                   {/* Data Akademik */}
                   <div className="space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                          <div className="bg-orange-100 p-1.5 rounded text-orange-700"><BookOpen size={18}/></div>
                          <h4 className="font-bold text-gray-700">Data Akademik</h4>
                       </div>
                      
                       <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Sekolah Asal</label>
                            <input type="text" className="input-field" value={formData.originSchool} onChange={(e) => setFormData({...formData, originSchool: e.target.value})} />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Tanggal Diterima</label>
                            <input type="date" className="input-field" value={formData.acceptanceDate} onChange={(e) => setFormData({...formData, acceptanceDate: e.target.value})} />
                          </div>
                       </div>
                   </div>

                   {/* Status Lainnya */}
                   <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Status Siswa</label>
                          <select className="input-field bg-white" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value as any})}>
                            <option value="Aktif">Aktif</option>
                            <option value="Mutasi">Mutasi</option>
                            <option value="Lulus">Lulus</option>
                            <option value="Non-Aktif">Non-Aktif (DO/Meninggal)</option>
                          </select>
                        </div>
                        <div className="flex items-center">
                           <label className="flex items-center gap-3 cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={formData.kipStatus}
                                onChange={(e) => setFormData({...formData, kipStatus: e.target.checked})}
                                className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500" 
                              />
                              <div>
                                <span className="font-bold text-gray-800 text-sm">Penerima KIP / PIP</span>
                                <p className="text-xs text-gray-500">Centang jika menerima bantuan.</p>
                              </div>
                           </label>
                        </div>
                      </div>
                   </div>

                </div>
              </form>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 flex-shrink-0">
               <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 text-gray-700 font-medium hover:bg-gray-200 rounded-lg transition"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  form="studentForm"
                  className="px-8 py-2.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 flex items-center gap-2"
                >
                  <Save size={18} />
                  Simpan Data Lengkap
                </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Helper CSS for Input Fields */}
      <style>{`
        .input-field {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border: 1px solid #d1d5db;
          border-radius: 0.5rem;
          outline: none;
          font-size: 0.875rem;
          transition: all 0.2s;
        }
        .input-field:focus {
          border-color: #10b981;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
        }
      `}</style>
    </div>
  );
};