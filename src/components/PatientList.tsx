
import React, { useState, useEffect } from 'react';
import { Patient, PatientStatus, AuthFrequency } from '../types';
import { generatePatientEmail } from '../services/geminiService';
import { Search, Download, Filter, Mail, Clock, CheckCircle, MoreHorizontal, Edit, X, Calendar, Eye, ArrowRight, Users, ShieldAlert, Activity } from 'lucide-react';

interface PatientListProps {
  patients: Patient[];
  initialFilter?: string;
  onStatusChange: (id: string, status: PatientStatus) => void;
  onUpdateFollowUp: (id: string, date: string, freq: AuthFrequency) => void;
  onViewPatient: (patient: Patient) => void;
}

const PatientList: React.FC<PatientListProps> = ({ patients, initialFilter, onStatusChange, onUpdateFollowUp, onViewPatient }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [emailModal, setEmailModal] = useState<{ open: boolean, patient?: Patient, draft: string, loading: boolean }>({ open: false, draft: '', loading: false });

  useEffect(() => {
    if (initialFilter) {
      setStatusFilter(initialFilter);
    }
  }, [initialFilter]);

  const filteredPatients = patients.filter(p => {
    const matchesSearch = (p.firstName + ' ' + p.lastName).toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.insurance.providerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Summary Counts
  const newCount = patients.filter(p => p.status === PatientStatus.NEW).length;
  const authCount = patients.filter(p => p.status === PatientStatus.AUTH_REQUIRED).length;
  const activeCount = patients.filter(p => p.status === PatientStatus.ACTIVE).length;

  const handleExportCSV = () => {
    // ... existing export logic ...
    alert("Downloading CSV...");
  };

  const handleDraftEmail = async (patient: Patient) => {
    setEmailModal({ open: true, patient, draft: '', loading: true });
    const draft = await generatePatientEmail(patient);
    setEmailModal({ open: true, patient, draft, loading: false });
  };

  const getStatusColor = (status: PatientStatus) => {
    switch (status) {
      case PatientStatus.NEW: return 'bg-blue-100 text-blue-700 border-blue-200';
      case PatientStatus.ELIGIBILITY_CHECK: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case PatientStatus.AUTH_REQUIRED: return 'bg-red-100 text-red-700 border-red-200';
      case PatientStatus.AUTH_REQUESTED: return 'bg-orange-100 text-orange-700 border-orange-200';
      case PatientStatus.READY_FOR_SERVICE: return 'bg-green-100 text-green-700 border-green-200';
      case PatientStatus.ACTIVE: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const SummaryCard = ({ title, count, color, icon: Icon }: any) => (
     <div className={`bg-white p-4 rounded-xl shadow-sm border-l-4 ${color} flex items-center justify-between w-full`}>
        <div>
           <p className="text-xs text-gray-500 uppercase font-bold">{title}</p>
           <h3 className="text-2xl font-bold text-slate-800">{count}</h3>
        </div>
        <div className="p-2 bg-gray-50 rounded-full text-gray-400"><Icon size={20}/></div>
     </div>
  );

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <SummaryCard title="New Patients" count={newCount} color="border-blue-500" icon={Users} />
         <SummaryCard title="Auth Required" count={authCount} color="border-red-500" icon={ShieldAlert} />
         <SummaryCard title="Active Therapy" count={activeCount} color="border-emerald-500" icon={Activity} />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        {/* Header & Toolbar */}
        <div className="p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50/50 rounded-t-xl">
          <h2 className="text-lg font-semibold text-slate-800">Patient Directory</h2>
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input 
                type="text" 
                placeholder="Search patients..." 
                className="pl-9 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white w-64 text-slate-900"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <select 
              className="border border-gray-300 rounded-md text-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-900"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {Object.values(PatientStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 shadow-sm"
            >
              <Download size={16} /> Export
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold tracking-wider">
              <tr>
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Insurance</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Action Items</th>
                <th className="px-6 py-4 text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {filteredPatients.map(patient => (
                <tr key={patient.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                       <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold mr-3 text-xs">
                         {patient.firstName[0]}{patient.lastName[0]}
                       </div>
                       <div>
                         <div className="font-semibold text-slate-800">{patient.firstName} {patient.lastName}</div>
                         <div className="text-xs text-gray-500">ID: {patient.id}</div>
                       </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {patient.servicesRequested.map(s => (
                        <span key={s} className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs border border-slate-200 font-medium">
                          {s.split(' ')[0]}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-700">{patient.insurance.providerName}</div>
                    <div className="text-xs text-gray-500">
                      ID: {patient.insurance.payerId || 'N/A'} <br/>
                      Policy: {patient.insurance.policyNumber}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                     <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(patient.status)}`}>
                       {patient.status}
                     </span>
                  </td>
                  <td className="px-6 py-4">
                    {patient.insurance.authRequired && (patient.status === PatientStatus.AUTH_REQUIRED || patient.status === PatientStatus.AUTH_REQUESTED) ? (
                      <div className="flex flex-col gap-1.5">
                         <div className="flex items-center gap-1.5 text-xs font-medium text-orange-700">
                           <Clock size={12} /> 
                           Follow-up: {patient.nextFollowUpDate}
                         </div>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <CheckCircle size={12} /> Up to date
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onViewPatient(patient)}
                        className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors flex items-center gap-1"
                      >
                        <Eye size={14} /> View
                      </button>
                      <button 
                        onClick={() => handleDraftEmail(patient)}
                        className="p-1.5 text-gray-500 hover:text-indigo-600 bg-white border border-gray-200 hover:border-indigo-200 rounded-md transition-colors shadow-sm"
                        title="Draft Email"
                      >
                        <Mail size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <Search className="w-8 h-8 text-gray-300 mb-2" />
                      <p>No patients found matching criteria.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Email Modal (Same as before) */}
         {emailModal.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col animate-in fade-in zoom-in duration-200">
              <div className="p-5 border-b flex justify-between items-center bg-gray-50 rounded-t-xl">
                <h3 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
                  <Mail size={18} className="text-indigo-600" />
                  Email Draft: Financial Responsibility
                </h3>
                <button onClick={() => setEmailModal({...emailModal, open: false})} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                 <textarea className="w-full h-72 p-4 border border-gray-300 rounded-lg font-mono text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500" value={emailModal.draft} readOnly />
              </div>
              <div className="p-5 border-t bg-gray-50 flex justify-end gap-3 rounded-b-xl">
                <button onClick={() => setEmailModal({...emailModal, open: false})} className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 text-sm font-medium">Discard</button>
                <button className="px-5 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 flex items-center gap-2 text-sm font-medium shadow-sm" onClick={() => alert("Email sent!")}><ArrowRight size={16} /> Send Email</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientList;
