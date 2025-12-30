import React, { useState } from 'react';
import { MOCK_LOGS } from '../services/mockData';
import { Filter, Search, AlertTriangle, Info, ShieldAlert } from 'lucide-react';

export const ActivityLogs: React.FC = () => {
  const [filterType, setFilterType] = useState<'all' | 'info' | 'warning' | 'danger'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = MOCK_LOGS.filter(log => {
    const matchesType = filterType === 'all' || log.type === filterType;
    const matchesSearch = log.user.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.action.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getTypeIcon = (type: string) => {
    switch(type) {
      case 'danger': return <ShieldAlert size={16} />;
      case 'warning': return <AlertTriangle size={16} />;
      default: return <Info size={16} />;
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-2xl font-bold text-gray-800">Audit Log Aktivitas</h1>
           <p className="text-gray-500 text-sm">Rekam jejak keamanan dan perubahan data sistem.</p>
        </div>
        <div className="flex gap-2">
           <button className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Ekspor CSV</button>
           <button className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-red-600">Hapus Log Lama</button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
           <input 
              type="text" 
              placeholder="Cari User atau Aktivitas..." 
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          <Filter size={18} className="text-gray-500 mr-2" />
          <button 
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${filterType === 'all' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            Semua
          </button>
          <button 
             onClick={() => setFilterType('info')}
             className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${filterType === 'info' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
          >
            Info
          </button>
          <button 
             onClick={() => setFilterType('warning')}
             className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${filterType === 'warning' ? 'bg-yellow-500 text-white' : 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100'}`}
          >
            Warning
          </button>
          <button 
             onClick={() => setFilterType('danger')}
             className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${filterType === 'danger' ? 'bg-red-600 text-white' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
          >
            Danger
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
            <tr>
              <th className="px-6 py-4">Waktu</th>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Aktivitas</th>
              <th className="px-6 py-4">Level</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredLogs.map(log => (
              <tr key={log.id} className="hover:bg-gray-50 transition group">
                <td className="px-6 py-4 text-sm text-gray-500 font-mono whitespace-nowrap">{log.timestamp}</td>
                <td className="px-6 py-4">
                  <span className="font-medium text-gray-900">{log.user}</span>
                </td>
                <td className="px-6 py-4 text-gray-700">{log.action}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize
                    ${log.type === 'danger' ? 'bg-red-100 text-red-700' : 
                      log.type === 'warning' ? 'bg-yellow-100 text-yellow-700' : 
                      'bg-blue-100 text-blue-700'
                    }`}>
                    {getTypeIcon(log.type)}
                    {log.type}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredLogs.length === 0 && (
          <div className="p-8 text-center text-gray-400">
            Tidak ada log yang cocok dengan filter.
          </div>
        )}
      </div>
    </div>
  );
};
