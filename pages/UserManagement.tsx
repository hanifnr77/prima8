import React, { useState } from 'react';
import { MOCK_USERS } from '../services/mockData';
import { User, UserRole } from '../types';
import { Plus, Trash2, Edit, Search, Shield, Mail, Check, X, Lock, Camera, RotateCcw, Key } from 'lucide-react';

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState<Partial<User>>({
    name: '',
    email: '',
    role: UserRole.GURU_MAPEL,
    avatar: '',
    className: '',
    password: ''
  });

  // Helper to get default avatar based on role color
  const getDefaultAvatar = (name: string, role: string) => {
    let bg = '059669'; // Default Green
    if (role === UserRole.SUPER_ADMIN) bg = '7c3aed';
    if (role === UserRole.ADMIN_TU) bg = '2563EB';
    if (role === UserRole.KEPALA_MADRASAH) bg = '0f172a';
    if (role === UserRole.SISWA) bg = '64748b';
    if (role === UserRole.WALI_KELAS) bg = 'ea580c';
    
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=${bg}&color=fff&size=200`;
  };

  const handleEditClick = (user: User) => {
    setFormData({ ...user, password: '' }); // Don't show existing password
    setIsEditing(true);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus user ini? Akses mereka akan dicabut permanen.')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const handleResetPassword = () => {
    if (!formData.name) return;
    // Simulation logic
    const randomPass = Math.floor(100000 + Math.random() * 900000);
    alert(`Password untuk user ${formData.name} berhasil di-reset menjadi: ${randomPass}\n\nSilakan catat password ini.`);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    // Use provided avatar or generate default based on new role
    const finalAvatar = formData.avatar || getDefaultAvatar(formData.name, formData.role as string);

    if (isEditing && formData.id) {
      // Update existing
      setUsers(users.map(u => u.id === formData.id ? { ...u, ...formData, avatar: finalAvatar } as User : u));
      alert('Data user berhasil diperbarui.');
    } else {
      // Create new
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        email: formData.email,
        role: formData.role as UserRole,
        avatar: finalAvatar,
        className: formData.role === UserRole.WALI_KELAS ? formData.className : undefined,
        password: formData.password || '123456' // Set default if empty
      };
      setUsers([...users, newUser]);
      alert(`User baru berhasil ditambahkan.\nPassword: ${newUser.password}`);
    }

    resetForm();
  };

  const resetForm = () => {
    setShowForm(false);
    setIsEditing(false);
    setFormData({ name: '', email: '', role: UserRole.GURU_MAPEL, avatar: '', className: '', password: '' });
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manajemen User</h1>
          <p className="text-gray-500 text-sm">Kelola akses, reset password, dan data pengguna.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setShowForm(true); }}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition shadow-sm"
        >
          <Plus size={18} /> Tambah User
        </button>
      </div>

      {/* Add/Edit User Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-2xl animate-fade-in-up max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <h3 className="font-bold text-xl text-gray-800">
                {isEditing ? 'Edit Data User' : 'Tambah User Baru'}
              </h3>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
            </div>
            
            <form onSubmit={handleSaveUser} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Avatar Preview Section */}
              <div className="md:col-span-2 flex items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
                <img 
                  src={formData.avatar || getDefaultAvatar(formData.name || 'Preview', formData.role || UserRole.GURU_MAPEL)} 
                  alt="Preview" 
                  className="w-16 h-16 rounded-full border-2 border-white shadow"
                />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">URL Foto Profil (Opsional)</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Camera className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input 
                        type="text" 
                        placeholder="https://example.com/photo.jpg"
                        className="w-full pl-9 p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                        value={formData.avatar || ''}
                        onChange={e => setFormData({...formData, avatar: e.target.value})}
                      />
                    </div>
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, avatar: ''})}
                      className="text-xs text-gray-500 hover:text-red-500 underline"
                    >
                      Reset Default
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Kosongkan untuk menggunakan avatar default sesuai Role.</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input 
                  required
                  type="text" 
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input 
                  required
                  type="email" 
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role / Jabatan</label>
                <select 
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                >
                  {Object.values(UserRole).map(role => (
                    <option key={role} value={role}>{role.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
              
              {/* Only show password input when CREATING a new user */}
              {!isEditing && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="Contoh: 123456"
                      className="w-full pl-9 p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={formData.password || ''}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Default: 123456 jika dikosongkan.</p>
                </div>
              )}
              
              {formData.role === UserRole.WALI_KELAS && (
                 <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Wali Kelas Untuk</label>
                 <input 
                   type="text" 
                   placeholder="Contoh: 7A"
                   className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                   value={formData.className || ''}
                   onChange={e => setFormData({...formData, className: e.target.value})}
                 />
               </div>
              )}

              {/* Reset Password Section (Only in Edit Mode) */}
              {isEditing && (
                <div className="md:col-span-2 bg-red-50 border border-red-100 p-4 rounded-lg flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-red-800 text-sm flex items-center gap-2">
                      <Lock size={14}/> Keamanan Password
                    </h4>
                    <p className="text-xs text-red-600 mt-1">Jika user lupa password, Anda dapat meresetnya di sini.</p>
                  </div>
                  <button 
                    type="button"
                    onClick={handleResetPassword}
                    className="bg-red-600 text-white px-3 py-1.5 rounded text-sm font-medium hover:bg-red-700 transition flex items-center gap-2 shadow-sm"
                  >
                    <RotateCcw size={14} /> Reset Password
                  </button>
                </div>
              )}

              <div className="md:col-span-2 flex justify-end gap-3 mt-4 pt-4 border-t">
                <button type="button" onClick={resetForm} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium">Batal</button>
                <button type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2 font-medium shadow-lg shadow-emerald-200">
                  <Check size={18} /> {isEditing ? 'Simpan Perubahan' : 'Buat User Baru'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center gap-3">
        <Search className="text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Cari nama, email, atau role..." 
          className="flex-1 outline-none text-gray-700"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Users List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredUsers.map(user => (
          <div key={user.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
               <button onClick={() => handleEditClick(user)} className="p-2 bg-gray-100 text-blue-600 rounded-lg hover:bg-blue-50 transition" title="Edit & Reset Password"><Edit size={16} /></button>
               <button onClick={() => handleDelete(user.id)} className="p-2 bg-gray-100 text-red-600 rounded-lg hover:bg-red-50 transition" title="Hapus User"><Trash2 size={16} /></button>
            </div>
            
            <div className="flex items-start gap-4">
              <img src={user.avatar} alt={user.name} className="w-16 h-16 rounded-full border-2 border-gray-100 object-cover bg-gray-50" />
              <div>
                <h3 className="font-bold text-gray-900 line-clamp-1">{user.name}</h3>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1
                  ${user.role === UserRole.SUPER_ADMIN ? 'bg-purple-100 text-purple-800' :
                    user.role === UserRole.ADMIN_TU ? 'bg-blue-100 text-blue-800' :
                    user.role === UserRole.KEPALA_MADRASAH ? 'bg-slate-800 text-white' :
                    user.role === UserRole.WALI_KELAS ? 'bg-orange-100 text-orange-800' :
                    user.role === UserRole.SISWA ? 'bg-gray-100 text-gray-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                  {user.role === UserRole.SUPER_ADMIN && <Shield size={12} className="mr-1"/>}
                  {user.role.replace('_', ' ')}
                </span>
                {user.className && <span className="text-xs text-gray-500 block mt-1">Kelas: {user.className}</span>}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Mail size={16} />
                <span className="truncate">{user.email}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};