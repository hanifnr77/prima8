import React from 'react';
import { User, UserRole } from '../types';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Settings, 
  UserCheck, 
  GraduationCap, 
  ShieldAlert, 
  LogOut,
  CalendarCheck,
  Download,
  ClipboardCheck,
  Database // Added Icon
} from 'lucide-react';

interface SidebarProps {
  user: User;
  onLogout: () => void;
  isOpen: boolean;
  setPage: (page: string) => void;
  currentPage: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, onLogout, isOpen, setPage, currentPage }) => {
  const getMenuItems = (role: UserRole) => {
    const common = [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }];
    
    // Menu Absensi yang muncul untuk banyak role
    const attendanceMenu = { id: 'attendance', label: 'Absensi Siswa', icon: ClipboardCheck };

    switch (role) {
      case UserRole.SUPER_ADMIN:
        return [
          ...common,
          { id: 'master', label: 'Master Data', icon: Database }, // New Menu
          { id: 'users', label: 'Manajemen User', icon: Users },
          { id: 'students', label: 'Manajemen Siswa', icon: GraduationCap },
          attendanceMenu,
          { id: 'logs', label: 'Log Aktivitas', icon: ShieldAlert },
          { id: 'config', label: 'Konfigurasi', icon: Settings },
        ];
      case UserRole.ADMIN_TU:
        return [
          ...common,
          { id: 'students', label: 'Data Siswa', icon: GraduationCap },
          attendanceMenu,
          { id: 'reports', label: 'Laporan (EMIS)', icon: FileText },
          { id: 'assistance', label: 'Bantuan (KIP)', icon: UserCheck },
        ];
      case UserRole.KEPALA_MADRASAH:
        return [
          ...common,
          attendanceMenu,
          { id: 'stats', label: 'Statistik', icon: FileText },
          { id: 'performance', label: 'Kinerja Guru', icon: UserCheck },
        ];
      case UserRole.GURU_MAPEL:
        return [
          ...common,
          { id: 'schedule', label: 'Jadwal Mengajar', icon: CalendarCheck },
          attendanceMenu,
          { id: 'download_absensi', label: 'Download Absensi', icon: Download },
        ];
      case UserRole.WALI_KELAS:
        return [
          ...common,
          { id: 'my_class', label: `Kelas Saya (${user.className})`, icon: Users },
          attendanceMenu,
        ];
      case UserRole.SISWA:
        return [
          { id: 'profile', label: 'Profil Saya', icon: UserCheck },
          { id: 'my_attendance', label: 'Absensi Saya', icon: CalendarCheck },
        ];
      default:
        return common;
    }
  };

  const menuItems = getMenuItems(user.role);

  return (
    <div className={`fixed left-0 top-0 h-full bg-emerald-900 text-white w-64 transition-transform duration-300 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 z-50 shadow-xl`}>
      <div className="p-6 border-b border-emerald-800">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <span className="bg-white text-emerald-900 px-2 rounded">P8</span> PRIMA 8
        </h1>
        <p className="text-xs text-emerald-300 mt-1">MTsN 8 Tulungagung</p>
      </div>

      <div className="p-4">
        <div className="flex items-center gap-3 mb-6 p-3 bg-emerald-800 rounded-lg">
          <img src={user.avatar} alt="Profile" className="w-10 h-10 rounded-full border-2 border-emerald-400" />
          <div>
            <p className="font-semibold text-sm truncate w-32">{user.name}</p>
            <p className="text-xs text-emerald-300 uppercase tracking-wider">{user.role.replace('_', ' ')}</p>
          </div>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex items-center gap-3 w-full px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                currentPage === item.id 
                  ? 'bg-emerald-700 text-white shadow-md border-l-4 border-emerald-400' 
                  : 'text-emerald-100 hover:bg-emerald-800 hover:text-white'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="absolute bottom-0 w-full p-4 border-t border-emerald-800">
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-red-300 hover:bg-red-900/30 hover:text-red-100 rounded-md transition-colors"
        >
          <LogOut size={18} />
          Keluar
        </button>
      </div>
    </div>
  );
};