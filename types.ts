export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN_TU = 'ADMIN_TU',
  KEPALA_MADRASAH = 'KEPALA_MADRASAH',
  GURU_MAPEL = 'GURU_MAPEL',
  WALI_KELAS = 'WALI_KELAS',
  SISWA = 'SISWA'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  password?: string;
  avatar: string;
  className?: string; // Legacy support
  kelas_ampu?: string; // New: Specific for Wali Kelas logic
  nip?: string;
  nisn?: string;
}

export interface Student {
  id: string;
  // Data Diri
  nis: string;
  nisn: string;
  name: string;
  className: string;
  gender: 'L' | 'P';
  birthPlace: string;
  birthDate: string;
  religion: string;
  familyStatus: 'Kandung' | 'Angkat' | 'Tiri';
  childOrder: number;
  phone: string;
  address: string;
  
  // Data Akademik
  originSchool: string;
  acceptanceDate: string;

  // Data Ortu/Wali
  fatherName: string;
  fatherJob: string;
  motherName: string;
  motherJob: string;
  guardianName?: string;
  guardianJob?: string;
  parentAddress: string;

  // System Status
  status: 'Aktif' | 'Mutasi' | 'Lulus' | 'Non-Aktif';
  kipStatus: boolean;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  studentId: string;
  status: 'Hadir' | 'Sakit' | 'Izin' | 'Alpha';
}

export interface LogActivity {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  type: 'info' | 'warning' | 'danger';
}

export interface StudentStats {
  name: string;
  count: number;
}