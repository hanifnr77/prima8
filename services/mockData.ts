import { User, UserRole, Student, LogActivity } from '../types';

// Helper to get color based on role
const getAvatar = (name: string, role: UserRole) => {
  let bg = '059669'; // Default Green (Guru)
  if (role === UserRole.SUPER_ADMIN) bg = '7c3aed'; // Purple
  if (role === UserRole.ADMIN_TU) bg = '2563EB'; // Blue
  if (role === UserRole.KEPALA_MADRASAH) bg = '0f172a'; // Dark Slate
  if (role === UserRole.SISWA) bg = '64748b'; // Gray
  if (role === UserRole.WALI_KELAS) bg = 'ea580c'; // Orange

  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${bg}&color=fff&size=200`;
};

export const MOCK_USERS: User[] = [
  // 1. Super Admin
  { 
    id: '1', 
    name: 'Ahmad Administrator', 
    role: UserRole.SUPER_ADMIN, 
    email: 'admin@prima8.sch.id', 
    password: 'admin123', 
    avatar: getAvatar('Ahmad Administrator', UserRole.SUPER_ADMIN) 
  },
  // 2. Admin TU
  { 
    id: '2', 
    name: 'Budi Tata Usaha', 
    role: UserRole.ADMIN_TU, 
    email: 'tu@prima8.sch.id', 
    password: '123456',
    avatar: getAvatar('Budi Tata Usaha', UserRole.ADMIN_TU) 
  },
  // 3. Kepala Madrasah
  { 
    id: '3', 
    name: 'Drs. H. Kepala Madrasah', 
    role: UserRole.KEPALA_MADRASAH, 
    email: 'kamad@prima8.sch.id', 
    password: '123456',
    avatar: getAvatar('Kepala Madrasah', UserRole.KEPALA_MADRASAH), 
    nip: '197501012000011001' 
  },
  // 4. Guru Mapel
  { 
    id: '4', 
    name: 'Siti Guru Mapel', 
    role: UserRole.GURU_MAPEL, 
    email: 'guru@prima8.sch.id', 
    password: '123456',
    avatar: getAvatar('Siti Guru', UserRole.GURU_MAPEL), 
    nip: '198505052010012005' 
  },
  // 5. Wali Kelas
  { 
    id: '5', 
    name: 'Umar Wali Kelas 7A', 
    role: UserRole.WALI_KELAS, 
    email: 'wali7a@prima8.sch.id', 
    password: '123456',
    avatar: getAvatar('Umar Wali', UserRole.WALI_KELAS), 
    className: '7A', 
    kelas_ampu: '7A', // Added property
    nip: '199002022015011002' 
  },
  // 6. Siswa
  { 
    id: '6', 
    name: 'Fatimah Az Zahra', 
    role: UserRole.SISWA, 
    email: 'siswa@prima8.sch.id', 
    password: '123456',
    avatar: getAvatar('Fatimah Az Zahra', UserRole.SISWA), 
    className: '7A', 
    nisn: '0012345678' 
  },
];

export const MOCK_STUDENTS: Student[] = [
  { 
    id: 's1', 
    nis: '23001',
    nisn: '005111222', 
    name: 'Ahmad Dahlan', 
    className: '7A', 
    gender: 'L', 
    birthPlace: 'Tulungagung',
    birthDate: '2010-05-12', 
    religion: 'Islam',
    familyStatus: 'Kandung',
    childOrder: 1,
    phone: '081234567890',
    address: 'Jl. Tulungagung No 1', 
    
    originSchool: 'SDN 1 Tulungagung',
    acceptanceDate: '2023-07-15',

    fatherName: 'Abdullah',
    fatherJob: 'PNS',
    motherName: 'Aminah',
    motherJob: 'Ibu Rumah Tangga',
    parentAddress: 'Jl. Tulungagung No 1',

    status: 'Aktif', 
    kipStatus: false 
  },
  { 
    id: 's2', 
    nis: '23002',
    nisn: '005111223', 
    name: 'Fatimah Az Zahra', 
    className: '7A', 
    gender: 'P', 
    birthPlace: 'Blitar',
    birthDate: '2010-08-22', 
    religion: 'Islam',
    familyStatus: 'Kandung',
    childOrder: 2,
    phone: '081234567891',
    address: 'Jl. Sudirman No 4', 
    
    originSchool: 'MI Hidayatullah',
    acceptanceDate: '2023-07-15',

    fatherName: 'Hasan',
    fatherJob: 'Wiraswasta',
    motherName: 'Husna',
    motherJob: 'Pedagang',
    parentAddress: 'Jl. Sudirman No 4',

    status: 'Aktif', 
    kipStatus: true 
  },
  { 
    id: 's3', 
    nis: '23005',
    nisn: '005111224', 
    name: 'Kevin Sanjaya', 
    className: '7B', 
    gender: 'L', 
    birthPlace: 'Kediri',
    birthDate: '2010-01-10', 
    religion: 'Islam',
    familyStatus: 'Kandung',
    childOrder: 1,
    phone: '081234567892',
    address: 'Jl. Merdeka No 10', 
    
    originSchool: 'SDN 2 Kediri',
    acceptanceDate: '2023-07-15',

    fatherName: 'Sugiarto',
    fatherJob: 'Buruh',
    motherName: 'Sri Wahyuni',
    motherJob: 'Buruh',
    parentAddress: 'Jl. Merdeka No 10',

    status: 'Aktif', 
    kipStatus: false 
  },
  { 
    id: 's4', 
    nis: '22010',
    nisn: '005111225', 
    name: 'Lia Eden', 
    className: '8A', 
    gender: 'P', 
    birthPlace: 'Tulungagung',
    birthDate: '2009-11-02', 
    religion: 'Islam',
    familyStatus: 'Angkat',
    childOrder: 1,
    phone: '081234567893',
    address: 'Jl. Pahlawan No 2', 
    
    originSchool: 'SDN 5 Tulungagung',
    acceptanceDate: '2022-07-15',

    fatherName: 'Bambang',
    fatherJob: 'Petani',
    motherName: 'Susi',
    motherJob: 'Ibu Rumah Tangga',
    parentAddress: 'Jl. Pahlawan No 2',

    status: 'Mutasi', 
    kipStatus: false 
  },
  { 
    id: 's5', 
    nis: '21055',
    nisn: '005111226', 
    name: 'Doni Tata', 
    className: '9C', 
    gender: 'L', 
    birthPlace: 'Trenggalek',
    birthDate: '2008-03-15', 
    religion: 'Islam',
    familyStatus: 'Kandung',
    childOrder: 3,
    phone: '081234567894',
    address: 'Jl. Kartini No 5', 
    
    originSchool: 'MI Al Falah',
    acceptanceDate: '2021-07-15',

    fatherName: 'Supri',
    fatherJob: 'Sopir',
    motherName: 'Yanti',
    motherJob: 'Ibu Rumah Tangga',
    parentAddress: 'Jl. Kartini No 5',

    status: 'Aktif', 
    kipStatus: true 
  },
];

export const MOCK_LOGS: LogActivity[] = [
  { id: 'l1', user: 'Super Admin', action: 'Update Config System', timestamp: '2023-10-27 08:30', type: 'warning' },
  { id: 'l2', user: 'Admin TU', action: 'Input Siswa Baru (Ahmad)', timestamp: '2023-10-27 09:15', type: 'info' },
  { id: 'l3', user: 'Wali Kelas 7A', action: 'Input Absensi Harian', timestamp: '2023-10-27 07:00', type: 'info' },
  { id: 'l4', user: 'Super Admin', action: 'Hapus User Staff', timestamp: '2023-10-26 14:00', type: 'danger' },
];