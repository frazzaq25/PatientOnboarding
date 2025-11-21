import React, { useState } from 'react';
import { Visit, VisitStatus } from '../types';
import { Calendar, Filter, Lock, CheckCircle, Search, User } from 'lucide-react';

interface VisitsModuleProps {
  visits: Visit[];
  onLockVisit: (visitId: string) => void;
}

const VisitsModule: React.FC<VisitsModuleProps> = ({ visits, onLockVisit }) => {
  const [filterStatus, setFilterStatus] = useState<VisitStatus | 'All'>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredVisits = visits.filter(v => {
    const matchesStatus = filterStatus === 'All' || v.status === filterStatus;
    const matchesSearch = v.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || v.providerName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: VisitStatus) => {
    switch(status) {
      case 'Pending': return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium border border-yellow-200">Pending Review</span>;
      case 'Locked': return <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-medium border border-indigo-200">Locked for Billing</span>;
      case 'Billed': return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium border border-green-200">Claim Sent</span>;
      case 'Paid': return <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-medium border border-emerald-200">Paid</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-800">Visits Management</h1>
           <p className="text-sm text-gray-500">Review clinical sessions and prepare for billing.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row gap-4 items-center justify-between">
           <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input 
                type="text" 
                placeholder="Search patient or provider..." 
                className="pl-9 pr-4 py-2 border border-gray-300 rounded-md text-sm w-full focus:ring-indigo-500"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-md px-3 py-1.5">
              <Filter size={14} className="text-gray-400" />
              <select className="text-sm border-none focus:ring-0 text-slate-700" value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)}>
                 <option value="All">All Statuses</option>
                 <option value="Pending">Pending</option>
                 <option value="Locked">Locked</option>
                 <option value="Billed">Billed</option>
              </select>
           </div>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs font-bold">
            <tr>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Patient</th>
              <th className="px-6 py-3">Provider</th>
              <th className="px-6 py-3">Codes</th>
              <th className="px-6 py-3 text-right">Charges</th>
              <th className="px-6 py-3 text-center">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredVisits.map(visit => (
               <tr key={visit.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-600 font-medium">{new Date(visit.dateOfService).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                     <div className="font-bold text-slate-800">{visit.patientName}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{visit.providerName}</td>
                  <td className="px-6 py-4">
                     <div className="flex flex-wrap gap-1">
                        {visit.cptCodes.map((c, idx) => (
                           <span key={idx} className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono border border-gray-200" title={`${c.units} units`}>
                              {c.code} ({c.units})
                           </span>
                        ))}
                     </div>
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-slate-700">
                     ${visit.totalCharges.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-center">
                     {getStatusBadge(visit.status)}
                  </td>
                  <td className="px-6 py-4 text-right">
                     {visit.status === 'Pending' && (
                        <button 
                           onClick={() => onLockVisit(visit.id)}
                           className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded hover:bg-indigo-700 flex items-center gap-1 ml-auto"
                        >
                           <Lock size={12} /> Lock
                        </button>
                     )}
                     {visit.status === 'Locked' && (
                        <span className="text-xs text-gray-400 italic flex items-center justify-end gap-1"><CheckCircle size={12}/> Ready for Billing</span>
                     )}
                  </td>
               </tr>
            ))}
            {filteredVisits.length === 0 && (
               <tr><td colSpan={7} className="text-center py-8 text-gray-400">No visits found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VisitsModule;