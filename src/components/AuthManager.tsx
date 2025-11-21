import React, { useState } from 'react';
import { Authorization, Patient, CptCodeRequest, PatientStatus } from '../types';
import { Shield, Plus, Search, Filter, AlertCircle, CheckCircle, XCircle, Clock, Calendar, FileText } from 'lucide-react';

interface AuthManagerProps {
  patients: Patient[];
  auths: Authorization[];
  onUpdateAuth: (auth: Authorization) => void;
  onUpdatePatientStatus: (patientId: string, status: PatientStatus) => void;
}

const AuthManager: React.FC<AuthManagerProps> = ({ patients, auths, onUpdateAuth, onUpdatePatientStatus }) => {
  const [selectedAuth, setSelectedAuth] = useState<Authorization | null>(null);
  
  // Filter patients who need auth or have active auths
  const authPatients = patients.filter(p => 
    p.insurance.authRequired || 
    p.status === PatientStatus.AUTH_REQUIRED || 
    p.status === PatientStatus.AUTH_REQUESTED
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Denied': return 'bg-red-100 text-red-700 border-red-200';
      case 'Pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'In Review': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleAddCpt = () => {
    if (selectedAuth) {
      const newCode: CptCodeRequest = { code: '', unitsRequested: 0, unitsApproved: 0, description: '' };
      onUpdateAuth({
        ...selectedAuth,
        requestedCodes: [...selectedAuth.requestedCodes, newCode]
      });
      setSelectedAuth({
        ...selectedAuth,
        requestedCodes: [...selectedAuth.requestedCodes, newCode]
      });
    }
  };

  const updateCpt = (index: number, field: keyof CptCodeRequest, value: any) => {
    if (selectedAuth) {
      const updatedCodes = [...selectedAuth.requestedCodes];
      updatedCodes[index] = { ...updatedCodes[index], [field]: value };
      const updatedAuth = { ...selectedAuth, requestedCodes: updatedCodes };
      setSelectedAuth(updatedAuth);
      onUpdateAuth(updatedAuth);
    }
  };

  const inputClass = "w-full border border-gray-300 rounded px-2 py-1 focus:ring-indigo-500 bg-white text-slate-900";

  return (
    <div className="flex h-[calc(100vh-140px)] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Left: Patient/Auth List */}
      <div className="w-1/3 border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <Shield size={18} className="text-indigo-600" /> Authorization Queue
          </h2>
          <div className="mt-3 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input 
              type="text" 
              placeholder="Search patient or insurance..."
              className="w-full pl-9 p-2 text-sm border border-gray-300 rounded-md bg-white text-slate-900"
            />
          </div>
        </div>
        <div className="overflow-y-auto flex-1">
          {auths.map(auth => {
            const patient = patients.find(p => p.id === auth.patientId);
            return (
              <div 
                key={auth.id} 
                onClick={() => setSelectedAuth(auth)}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedAuth?.id === auth.id ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-semibold text-slate-800">{patient?.firstName} {patient?.lastName}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getStatusColor(auth.status)}`}>
                    {auth.status}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mb-2">{auth.insuranceName}</div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Clock size={12} /> Due: {auth.nextFollowUp}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Auth Details */}
      <div className="flex-1 bg-white flex flex-col">
        {selectedAuth ? (
          <>
            <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50/30">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Auth #{selectedAuth.authNumber || 'Pending'}</h3>
                <p className="text-sm text-gray-500">Request Date: {selectedAuth.dateRequested}</p>
              </div>
              <div className="flex gap-2">
                 <select 
                  className="border border-gray-300 rounded-md text-sm px-3 py-1.5 bg-white text-slate-900"
                  value={selectedAuth.status}
                  onChange={(e) => {
                    const newStatus = e.target.value as any;
                    const updated = { ...selectedAuth, status: newStatus };
                    onUpdateAuth(updated);
                    setSelectedAuth(updated);
                    if(newStatus === 'Approved') {
                       onUpdatePatientStatus(selectedAuth.patientId, PatientStatus.READY_FOR_SERVICE);
                    }
                  }}
                 >
                   <option value="Pending">Pending</option>
                   <option value="In Review">In Review</option>
                   <option value="Approved">Approved</option>
                   <option value="Denied">Denied</option>
                 </select>
                 <button className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700">
                   Save Changes
                 </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-8">
              {/* Dates & Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    className={inputClass}
                    value={selectedAuth.startDate || ''}
                    onChange={e => {
                        const upd = {...selectedAuth, startDate: e.target.value};
                        setSelectedAuth(upd);
                        onUpdateAuth(upd);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input 
                    type="date" 
                    className={inputClass}
                    value={selectedAuth.endDate || ''}
                    onChange={e => {
                        const upd = {...selectedAuth, endDate: e.target.value};
                        setSelectedAuth(upd);
                        onUpdateAuth(upd);
                    }}
                  />
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Auth Reference Number</label>
                  <input 
                    type="text" 
                    className={inputClass}
                    value={selectedAuth.authNumber || ''}
                    onChange={e => {
                        const upd = {...selectedAuth, authNumber: e.target.value};
                        setSelectedAuth(upd);
                        onUpdateAuth(upd);
                    }}
                  />
                </div>
              </div>

              {/* CPT Codes */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-semibold text-slate-800">CPT Codes Breakdown</h4>
                  <button onClick={handleAddCpt} className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
                    <Plus size={14} /> Add Code
                  </button>
                </div>
                <table className="w-full border border-gray-200 rounded-lg overflow-hidden text-sm">
                  <thead className="bg-gray-50 text-gray-500 font-medium text-left">
                    <tr>
                      <th className="p-3">CPT Code</th>
                      <th className="p-3">Description</th>
                      <th className="p-3">Req. Units</th>
                      <th className="p-3">Appr. Units</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedAuth.requestedCodes.map((cpt, idx) => (
                      <tr key={idx}>
                        <td className="p-2">
                          <input 
                            className={inputClass}
                            value={cpt.code}
                            onChange={(e) => updateCpt(idx, 'code', e.target.value)}
                            placeholder="97151"
                          />
                        </td>
                        <td className="p-2">
                           <input 
                            className={inputClass}
                            value={cpt.description}
                            onChange={(e) => updateCpt(idx, 'description', e.target.value)}
                            placeholder="Assessment..."
                          />
                        </td>
                        <td className="p-2">
                           <input 
                            type="number"
                            className="w-20 border border-gray-300 rounded px-2 py-1 focus:ring-indigo-500 bg-white text-slate-900"
                            value={cpt.unitsRequested}
                            onChange={(e) => updateCpt(idx, 'unitsRequested', Number(e.target.value))}
                          />
                        </td>
                        <td className="p-2">
                           <input 
                            type="number"
                            className="w-20 border border-green-300 bg-green-50 rounded px-2 py-1 focus:ring-green-500 text-slate-900"
                            value={cpt.unitsApproved}
                            onChange={(e) => updateCpt(idx, 'unitsApproved', Number(e.target.value))}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Documents */}
              <div>
                 <h4 className="font-semibold text-slate-800 mb-2">Authorization Documents</h4>
                 <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer">
                    <p className="text-sm text-gray-500">Drag and drop auth letters, clinical notes here.</p>
                 </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <Shield size={48} className="mb-4 text-gray-200" />
            <p className="text-lg font-medium">Select an authorization request to view details</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthManager;