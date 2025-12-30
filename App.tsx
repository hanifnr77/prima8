import React, { useState } from 'react';
import { User, UserRole } from './types';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Sidebar } from './components/Sidebar';
import { StudentManagement } from './pages/StudentManagement';
import { UserManagement } from './pages/UserManagement';
import { AppConfig } from './pages/AppConfig';
import { ActivityLogs } from './pages/ActivityLogs';
import { AttendanceManagement } from './pages/AttendanceManagement'; 
import { MasterData } from './pages/MasterData'; // Added Import
import { Menu, Bell } from 'lucide-react';

// Main App Component
const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogin = (selectedUser: User) => {
    setUser(selectedUser);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setSidebarOpen(false);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // Router logic with Role-based Access Control (RBAC)
  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard user={user} onNavigate={setCurrentPage} />;
      
      // Super Admin Only
      case 'master':
        if (user.role === UserRole.SUPER_ADMIN) return <MasterData />;
        return <Dashboard user={user} onNavigate={setCurrentPage} />;
      case 'users':
        if (user.role === UserRole.SUPER_ADMIN) return <UserManagement />;
        return <Dashboard user={user} onNavigate={setCurrentPage} />;
      case 'config':
        if (user.role === UserRole.SUPER_ADMIN) return <AppConfig />;
        return <Dashboard user={user} onNavigate={setCurrentPage} />;
      case 'logs':
        if (user.role === UserRole.SUPER_ADMIN) return <ActivityLogs />;
        return <Dashboard user={user} onNavigate={setCurrentPage} />;

      // Student Management
      case 'students':
        if (user.role === UserRole.ADMIN_TU || user.role === UserRole.SUPER_ADMIN || user.role === UserRole.WALI_KELAS) {
          return <StudentManagement user={user} />;
        }
        return <Dashboard user={user} onNavigate={setCurrentPage} />; 

      // Attendance Management
      case 'attendance':
         return <AttendanceManagement user={user} />;

      // Role specific routes
      case 'my_class':
        if (user.role === UserRole.WALI_KELAS) return <StudentManagement user={user} />;
        return <div className="p-8 text-center text-gray-500">Akses Ditolak</div>;
      case 'input_attendance':
        return <AttendanceManagement user={user} />;
        
      case 'profile':
        return <Dashboard user={user} onNavigate={setCurrentPage} />; 
      default:
        return <Dashboard user={user} onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar 
        user={user} 
        onLogout={handleLogout} 
        isOpen={sidebarOpen}
        setPage={(page) => {
          setCurrentPage(page);
          setSidebarOpen(false); 
        }}
        currentPage={currentPage}
      />

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 transition-all duration-300">
        {/* Top Navbar */}
        <div className="bg-white shadow-sm border-b border-gray-200 p-4 sticky top-0 z-30 flex items-center justify-between">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
          >
            <Menu className="text-gray-600" />
          </button>

          <div className="flex items-center gap-4 ml-auto">
            <div className="relative">
              <Bell className="text-gray-500 hover:text-emerald-600 cursor-pointer" size={20} />
              <span className="absolute -top-1 -right-1 bg-red-500 w-2 h-2 rounded-full"></span>
            </div>
            <div className="h-8 w-[1px] bg-gray-300 hidden md:block"></div>
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-semibold text-gray-800">{user.name}</span>
              <span className="text-xs text-emerald-600 font-medium">{user.role.replace('_', ' ')}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Page Content */}
        <main className="min-h-[calc(100vh-64px)]">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;