import React, { useState } from 'react';
import { Provider, SystemUser, InsurancePayer, CptCode, DiagnosisCode, Role, ProviderRate, InsuranceRate, PatientRate, PayrollEntry, Visit, Patient } from '../types';
import { User, UserPlus, Shield, Key, Briefcase, Plus, Trash2, Edit2, FileSpreadsheet, Download, Database, Activity, Save, ArrowLeft, Printer, DollarSign, X } from 'lucide-react';

interface SystemConfigProps {
  providers: Provider[];
  users: SystemUser[];
  payers: InsurancePayer[];
  patients: Patient[]; 
  cptCodes: CptCode[];
  dxCodes: DiagnosisCode[];
  roles: Role[];
  onAddProvider: (p: Provider) => void;
  onAddUser: (u: SystemUser) => void;
  onAddPayer: (p: InsurancePayer) => void;
  onAddCpt: (c: CptCode) => void;
  onAddDx: (d: DiagnosisCode) => void;
  onUpdateRole: (r: Role) => void;
}

const SystemConfig: React.FC<SystemConfigProps> = ({ 
  providers, users, payers, patients, cptCodes, dxCodes, roles,
  onAddProvider, onAddUser, onAddPayer, onAddCpt, onAddDx, onUpdateRole 
}) => {
  const [activeTab, setActiveTab] = useState<'providers' | 'users' | 'roles' | 'payers' | 'cpt' | 'dx' | 'payroll'>('providers');
  
  // CPT Expansion & Modals
  const [expandedCpt, setExpandedCpt] = useState<string | null>(null);
  const [showRateModal, setShowRateModal] = useState<{type: 'provider' | 'insurance' | 'patient', cptId: string, isEdit?: boolean} | null>(null);
  const [rateForm, setRateForm] = useState({ entityId: '', amount: 0 });
  
  // Forms
  const [showAddCpt, setShowAddCpt] = useState(false);
  const [newCpt, setNewCpt] = useState<Partial<CptCode>>({ defaultBilledAmount: 0, insuranceAllowedAmounts: [], patientAllowedAmounts: [], providerRates: [] });
  
  const [showAddProvider, setShowAddProvider] = useState(false);
  const [newProvider, setNewProvider] = useState<Partial<Provider>>({});

  const [showAddPayer, setShowAddPayer] = useState(false);
  const [newPayer, setNewPayer] = useState<Partial<InsurancePayer>>({});

  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState<Partial<SystemUser>>({});

  const [showAddDx, setShowAddDx] = useState(false);
  const [newDx, setNewDx] = useState<Partial<DiagnosisCode>>({});

  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [newRoleName, setNewRoleName] = useState('');

  // Payroll
  const [payrollPeriod, setPayrollPeriod] = useState({ start: '', end: '' });
  const [payrollResults, setPayrollResults] = useState<PayrollEntry[]>([]);
  const [showPayrollResults, setShowPayrollResults] = useState(false);

  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);

  const inputClass = "w-full p-2 border border-gray-300 rounded text-sm bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500";

  // --- HANDLERS ---

  const handleSaveRate = () => {
    if (!showRateModal || !rateForm.entityId) return;

    const cpt = cptCodes.find(c => c.id === showRateModal.cptId);
    if (!cpt) return;

    // Create a DEEP COPY to ensure React detects state change and API gets fresh object
    const updatedCpt = { 
        ...cpt,
        providerRates: [...(cpt.providerRates || [])],
        insuranceAllowedAmounts: [...(cpt.insuranceAllowedAmounts || [])],
        patientAllowedAmounts: [...(cpt.patientAllowedAmounts || [])]
    };
    
    if (showRateModal.type === 'provider') {
        const providerName = providers.find(p => p.id === rateForm.entityId)?.name || 'Unknown';
        // Remove existing if updating
        updatedCpt.providerRates = updatedCpt.providerRates.filter(r => r.providerId !== rateForm.entityId);
        updatedCpt.providerRates.push({ providerId: rateForm.entityId, providerName, rate: Number(rateForm.amount) });
    } else if (showRateModal.type === 'insurance') {
        const payerName = payers.find(p => p.payerId === rateForm.entityId)?.name || 'Unknown';
        updatedCpt.insuranceAllowedAmounts = updatedCpt.insuranceAllowedAmounts.filter(r => r.payerId !== rateForm.entityId);
        updatedCpt.insuranceAllowedAmounts.push({ payerId: rateForm.entityId, payerName, amount: Number(rateForm.amount) });
    } else if (showRateModal.type === 'patient') {
        const pat = patients.find(p => p.id === rateForm.entityId);
        const patientName = pat ? `${pat.firstName} ${pat.lastName}` : 'Unknown';
        updatedCpt.patientAllowedAmounts = updatedCpt.patientAllowedAmounts.filter(r => r.patientId !== rateForm.entityId);
        updatedCpt.patientAllowedAmounts.push({ patientId: rateForm.entityId, patientName, amount: Number(rateForm.amount) });
    }
    
    onAddCpt(updatedCpt); // Triggers API Update
    
    setShowRateModal(null);
    setRateForm({ entityId: '', amount: 0 });
  };

  const handleDeleteRate = (cptId: string, type: 'provider' | 'insurance' | 'patient', entityId: string) => {
    if (!confirm("Are you sure you want to delete this rate?")) return;
    const cpt = cptCodes.find(c => c.id === cptId);
    if (!cpt) return;

    const updatedCpt = { ...cpt }; // Shallow copy is okay here as we replace arrays

    if (type === 'provider') {
       updatedCpt.providerRates = (cpt.providerRates || []).filter(r => r.providerId !== entityId);
    } else if (type === 'insurance') {
       updatedCpt.insuranceAllowedAmounts = (cpt.insuranceAllowedAmounts || []).filter(r => r.payerId !== entityId);
    } else if (type === 'patient') {
       updatedCpt.patientAllowedAmounts = (cpt.patientAllowedAmounts || []).filter(r => r.patientId !== entityId);
    }
    onAddCpt(updatedCpt); // Triggers API Update
  };

  const handleEditRate = (cptId: string, type: 'provider' | 'insurance' | 'patient', entityId: string, amount: number) => {
    setRateForm({ entityId, amount });
    setShowRateModal({ type, cptId, isEdit: true });
  };

  const handleSaveCpt = () => {
      if(newCpt.code && newCpt.description) {
          onAddCpt({
              id: Math.random().toString(36).substr(2, 9),
              code: newCpt.code,
              description: newCpt.description,
              serviceType: newCpt.serviceType as any,
              defaultBilledAmount: Number(newCpt.defaultBilledAmount),
              insuranceAllowedAmounts: [],
              patientAllowedAmounts: [],
              providerRates: []
          } as CptCode);
          setShowAddCpt(false);
          setNewCpt({ defaultBilledAmount: 0 });
      }
  };

  const handleSaveProvider = () => {
      if (newProvider.name && newProvider.npi) {
          onAddProvider({
              id: Math.random().toString(36).substr(2, 9),
              name: newProvider.name,
              npi: newProvider.npi,
              email: newProvider.email || '',
              phone: newProvider.phone || '',
              specialty: newProvider.specialty || 'General',
              activePayers: [],
              credentialingDocs: []
          } as Provider);
          setShowAddProvider(false);
          setNewProvider({});
      }
  };

  const handleSavePayer = () => {
      if (newPayer.name && newPayer.payerId) {
          onAddPayer({
              id: Math.random().toString(36).substr(2, 9),
              name: newPayer.name,
              payerId: newPayer.payerId,
              defaultTimelyFiling: Number(newPayer.defaultTimelyFiling) || 90
          } as InsurancePayer);
          setShowAddPayer(false);
          setNewPayer({});
      }
  };

  const handleSaveUser = () => {
      if (newUser.name && newUser.email && newUser.password) {
          onAddUser({
              id: Math.random().toString(36).substr(2, 9),
              name: newUser.name,
              email: newUser.email,
              password: newUser.password,
              role: newUser.role || 'Staff',
              status: 'Active'
          } as SystemUser);
          setShowAddUser(false);
          setNewUser({});
      } else {
          alert("Name, Email, and Password are required.");
      }
  };
  
  const handleSaveDx = () => {
      if(newDx.code && newDx.description) {
          onAddDx({
              id: Math.random().toString(36).substr(2, 9),
              code: newDx.code,
              description: newDx.description,
              effectiveDate: newDx.effectiveDate || new Date().toISOString().split('T')[0]
          } as DiagnosisCode);
          setShowAddDx(false);
          setNewDx({});
      }
  };

  const handleCreateRole = () => {
    if (newRoleName) {
       const newRole: Role = {
         id: Math.random().toString(36).substr(2, 9),
         name: newRoleName,
         permissions: []
       };
       onUpdateRole(newRole);
       setNewRoleName('');
    }
  };

  const handleUpload = (type: 'CPT' | 'DX') => {
      alert(`${type} Codes uploaded successfully from template! (Mock)`);
  };

  const handleDownloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,Code,Description,Rate,ServiceType\n97151,Assessment,120.00,ABA Therapy";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "cpt_template.csv");
    document.body.appendChild(link);
    link.click();
  };

  const runPayroll = () => {
     const mockPayroll: PayrollEntry[] = providers.map(prov => ({
         providerId: prov.id,
         providerName: prov.name,
         totalVisits: Math.floor(Math.random() * 20) + 5,
         totalPayable: Math.floor(Math.random() * 2000) + 500,
         details: [
             { date: '2023-11-01', patient: 'Liam Johnson', cpt: '97151', rate: 65.00 },
             { date: '2023-11-02', patient: 'Emma Smith', cpt: '97153', rate: 55.00 }
         ]
     }));
     setPayrollResults(mockPayroll);
     setShowPayrollResults(true);
  };

  const TabButton = ({ id, label, icon: Icon }: any) => (
    <button onClick={() => setActiveTab(id)} className={`px-4 py-3 font-medium text-sm flex items-center gap-2 whitespace-nowrap ${activeTab === id ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50/50' : 'text-gray-500 hover:text-gray-700'}`}><Icon size={16} /> {label}</button>
  );

  // Render Provider Detail View (Same as before)
  if (selectedProvider && activeTab === 'providers') {
    return (
       <div className="space-y-6">
          <button onClick={() => setSelectedProvider(null)} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 mb-4">
             <ArrowLeft size={18} /> Back to List
          </button>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
             <h2 className="text-2xl font-bold text-slate-800 mb-6">{selectedProvider.name} <span className="text-gray-400 text-lg font-normal">| Provider Details</span></h2>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                   <h3 className="font-bold text-indigo-900 border-b border-indigo-100 pb-2">Credentialing Info</h3>
                   <div className="grid grid-cols-2 gap-4">
                      <div><label className="text-xs font-bold text-gray-500 uppercase">NPI</label><input className={inputClass} defaultValue={selectedProvider.npi} /></div>
                      <div><label className="text-xs font-bold text-gray-500 uppercase">Tax ID</label><input className={inputClass} defaultValue={selectedProvider.taxId} /></div>
                      <div><label className="text-xs font-bold text-gray-500 uppercase">CAQH ID</label><input className={inputClass} defaultValue={selectedProvider.caqhId} /></div>
                      <div><label className="text-xs font-bold text-gray-500 uppercase">PECOS ID</label><input className={inputClass} defaultValue={selectedProvider.pecosId} /></div>
                      <div className="col-span-2"><label className="text-xs font-bold text-gray-500 uppercase">State License #</label><input className={inputClass} defaultValue={selectedProvider.stateLicense} /></div>
                   </div>
                </div>

                <div className="space-y-4">
                   <h3 className="font-bold text-indigo-900 border-b border-indigo-100 pb-2">Payer Enrollment</h3>
                   <div className="h-48 overflow-y-auto border border-gray-200 rounded p-2 bg-gray-50">
                      {payers.map(payer => (
                         <label key={payer.id} className="flex items-center gap-2 p-2 hover:bg-white rounded cursor-pointer">
                            <input type="checkbox" className="h-4 w-4 text-indigo-600 rounded bg-white" />
                            <span className="text-sm text-gray-700">{payer.name} ({payer.payerId})</span>
                         </label>
                      ))}
                   </div>
                </div>
             </div>

             <div className="mt-8">
                <h3 className="font-bold text-indigo-900 border-b border-indigo-100 pb-2 mb-4">Credentialing Documents</h3>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer">
                   <Download className="mx-auto text-gray-400 mb-2" size={32} />
                   <p className="text-sm text-gray-500">Upload License, DEA, Board Certifications, CV</p>
                </div>
             </div>
             
             <div className="mt-6 flex justify-end">
                <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700">Save Changes</button>
             </div>
          </div>
       </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">System Configuration</h1>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[600px] flex flex-col">
        <div className="flex border-b border-gray-200 overflow-x-auto">
           <TabButton id="providers" label="Providers" icon={Briefcase} />
           <TabButton id="users" label="Users" icon={User} />
           <TabButton id="roles" label="Roles & Permissions" icon={Key} />
           <TabButton id="payers" label="Insurance Payers" icon={Shield} />
           <TabButton id="cpt" label="CPT Codes" icon={Database} />
           <TabButton id="dx" label="DX Codes" icon={Activity} />
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          
          {/* PROVIDERS */}
          {activeTab === 'providers' && (
            <div className="space-y-4">
               <div className="flex justify-between items-center">
                 <h3 className="text-lg font-semibold text-slate-800">Clinical Providers</h3>
                 <button onClick={() => setShowAddProvider(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-2">
                   <Plus size={16} /> Add Provider
                 </button>
               </div>
               
               {showAddProvider && (
                 <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <input className={inputClass} placeholder="Provider Name" value={newProvider.name || ''} onChange={e => setNewProvider({...newProvider, name: e.target.value})} />
                    <input className={inputClass} placeholder="NPI Number" value={newProvider.npi || ''} onChange={e => setNewProvider({...newProvider, npi: e.target.value})} />
                    <input className={inputClass} placeholder="Specialty" value={newProvider.specialty || ''} onChange={e => setNewProvider({...newProvider, specialty: e.target.value})} />
                    <input className={inputClass} placeholder="Email" value={newProvider.email || ''} onChange={e => setNewProvider({...newProvider, email: e.target.value})} />
                    <div className="flex gap-2">
                       <button onClick={handleSaveProvider} className="flex-1 bg-green-600 text-white rounded text-sm">Save</button>
                       <button onClick={() => setShowAddProvider(false)} className="flex-1 bg-gray-200 text-gray-700 rounded text-sm">Cancel</button>
                    </div>
                 </div>
               )}

               <table className="w-full text-left text-sm border-collapse">
                 <thead className="bg-gray-100 text-gray-600">
                   <tr><th className="p-3 rounded-tl-lg">Name</th><th className="p-3">NPI</th><th className="p-3">Specialty</th><th className="p-3">Contact</th><th className="p-3 rounded-tr-lg text-right">Actions</th></tr>
                 </thead>
                 <tbody className="divide-y divide-gray-100">
                   {providers.map(p => (
                     <tr key={p.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedProvider(p)}>
                       <td className="p-3 font-medium text-indigo-600">{p.name}</td>
                       <td className="p-3 font-mono text-xs">{p.npi}</td>
                       <td className="p-3"><span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs">{p.specialty}</span></td>
                       <td className="p-3 text-gray-500">{p.email}</td>
                       <td className="p-3 text-right flex justify-end gap-2">
                          <button className="text-gray-400 hover:text-indigo-600"><Edit2 size={14} /></button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </div>
          )}

          {/* USERS */}
          {activeTab === 'users' && (
            <div className="space-y-4">
               <div className="flex justify-between items-center">
                 <h3 className="text-lg font-semibold text-slate-800">System Users</h3>
                 <button onClick={() => setShowAddUser(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-2">
                   <UserPlus size={16} /> Add User
                 </button>
               </div>

               {showAddUser && (
                 <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <input className={inputClass} placeholder="Full Name" value={newUser.name || ''} onChange={e => setNewUser({...newUser, name: e.target.value})} />
                    <input className={inputClass} placeholder="Email Address" value={newUser.email || ''} onChange={e => setNewUser({...newUser, email: e.target.value})} />
                    <input className={inputClass} placeholder="Password" type="password" value={newUser.password || ''} onChange={e => setNewUser({...newUser, password: e.target.value})} />
                    <select className={inputClass} value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as any})}>
                       <option value="">Select Role</option>
                       {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                    </select>
                    <div className="flex gap-2">
                       <button onClick={handleSaveUser} className="flex-1 bg-green-600 text-white rounded text-sm">Create</button>
                       <button onClick={() => setShowAddUser(false)} className="flex-1 bg-gray-200 text-gray-700 rounded text-sm">Cancel</button>
                    </div>
                 </div>
               )}

               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 {users.map(user => (
                   <div key={user.id} className="border border-gray-200 rounded-lg p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                        <span className="mt-1 inline-block px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded border border-slate-200">
                          {user.role}
                        </span>
                      </div>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {/* ROLES & PERMISSIONS */}
          {activeTab === 'roles' && (
             <div className="flex h-[500px] border border-gray-200 rounded-lg overflow-hidden">
                <div className="w-64 border-r border-gray-200 bg-gray-50 p-4">
                  <h3 className="font-semibold text-slate-800 mb-4">Roles</h3>
                  <div className="space-y-2 mb-4">
                    {roles.map(role => (
                      <button 
                        key={role.id}
                        onClick={() => setSelectedRole(role)}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm ${selectedRole?.id === role.id ? 'bg-indigo-100 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                      >
                        {role.name}
                      </button>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-gray-200">
                     <input className="w-full text-xs border p-2 rounded mb-2 bg-white text-slate-900" placeholder="New Role Name" value={newRoleName} onChange={e => setNewRoleName(e.target.value)} />
                     <button onClick={handleCreateRole} className="w-full bg-indigo-600 text-white text-xs py-1.5 rounded hover:bg-indigo-700">Create Role</button>
                  </div>
                </div>
                <div className="flex-1 p-6 bg-white overflow-y-auto">
                  {selectedRole ? (
                    <div>
                      <h3 className="font-bold text-lg text-slate-800 mb-4">Permissions for {selectedRole.name}</h3>
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-2 font-medium text-gray-500">Module</th>
                            <th className="text-center py-2 font-medium text-gray-500">View</th>
                            <th className="text-center py-2 font-medium text-gray-500">Edit</th>
                            <th className="text-center py-2 font-medium text-gray-500">Delete</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {selectedRole.permissions.map((perm, idx) => (
                            <tr key={perm.module}>
                              <td className="py-3 font-medium text-slate-700">{perm.module}</td>
                              <td className="py-3 text-center"><input type="checkbox" checked={perm.canView} readOnly className="rounded text-indigo-600 bg-white" /></td>
                              <td className="py-3 text-center"><input type="checkbox" checked={perm.canEdit} readOnly className="rounded text-indigo-600 bg-white" /></td>
                              <td className="py-3 text-center"><input type="checkbox" checked={perm.canDelete} readOnly className="rounded text-indigo-600 bg-white" /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400">
                      <Key size={40} className="mb-2" />
                      <p>Select a role to configure permissions.</p>
                    </div>
                  )}
                </div>
             </div>
          )}

          {/* CPT CODES */}
          {activeTab === 'cpt' && (
             <div className="space-y-4">
                <div className="flex justify-between items-center bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                   <div>
                     <h4 className="font-bold text-indigo-900">Bulk Upload</h4>
                     <p className="text-xs text-indigo-700">Upload Excel (.csv) file to update fee schedules.</p>
                   </div>
                   <div className="flex gap-2">
                     <button onClick={handleDownloadTemplate} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-indigo-200 text-indigo-700 rounded text-sm hover:bg-indigo-50">
                       <Download size={14} /> Download Template
                     </button>
                     <button onClick={() => alert('File Uploaded!')} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700">
                       <FileSpreadsheet size={14} /> Upload CSV
                     </button>
                   </div>
                </div>

                {/* Manual CPT Add */}
                <div className="flex justify-end">
                    <button onClick={() => setShowAddCpt(true)} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700"><Plus size={14} /> Add Manual CPT</button>
                </div>

                {showAddCpt && (
                    <div className="bg-gray-50 p-4 rounded border border-gray-200 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3 mb-3 animate-in slide-in-from-top-2">
                        <input className={inputClass} placeholder="Code (e.g. 97151)" value={newCpt.code} onChange={e => setNewCpt({...newCpt, code: e.target.value})} />
                        <input className={inputClass} placeholder="Description" value={newCpt.description} onChange={e => setNewCpt({...newCpt, description: e.target.value})} />
                        <input className={inputClass} type="number" placeholder="Default Rate ($)" value={newCpt.defaultBilledAmount} onChange={e => setNewCpt({...newCpt, defaultBilledAmount: Number(e.target.value)})} />
                        <div className="flex gap-2 justify-end"><button onClick={() => setShowAddCpt(false)} className="text-xs text-gray-500 hover:text-gray-700 px-3 py-1">Cancel</button><button onClick={handleSaveCpt} className="bg-green-600 text-white text-xs px-3 py-1.5 rounded hover:bg-green-700">Save Code</button></div>
                    </div>
                )}

                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-gray-100 text-gray-600">
                    <tr><th className="p-3">Code</th><th className="p-3">Description</th><th className="p-3">Service Type</th><th className="p-3 text-right">Default Rate</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {cptCodes.map(c => (
                      <React.Fragment key={c.code}>
                      <tr className="hover:bg-gray-50 cursor-pointer" onClick={() => setExpandedCpt(expandedCpt === c.code ? null : c.code)}>
                        <td className="p-3 font-mono font-medium text-slate-700">{c.code}</td>
                        <td className="p-3">{c.description}</td>
                        <td className="p-3"><span className="text-xs bg-gray-100 px-2 py-1 rounded">{c.serviceType}</span></td>
                        <td className="p-3 text-right font-mono">${c.defaultBilledAmount}</td>
                      </tr>
                      {expandedCpt === c.code && (
                        <tr>
                           <td colSpan={4} className="p-4 bg-gray-50 border-t border-gray-200">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-top-2">
                                 {/* Provider Rates */}
                                 <div className="bg-white p-3 rounded border border-gray-200 shadow-sm">
                                    <div className="flex justify-between items-center mb-2 border-b pb-2"><h5 className="font-bold text-xs uppercase text-slate-600">Provider Rates</h5><button onClick={() => setShowRateModal({type: 'provider', cptId: c.id})} className="text-indigo-600 hover:text-indigo-800 bg-indigo-50 p-1 rounded"><Plus size={14}/></button></div>
                                    <div className="space-y-1 max-h-32 overflow-y-auto">
                                       {c.providerRates?.map((pr, idx) => (
                                          <div key={idx} className="flex justify-between items-center text-xs border-b border-gray-50 pb-1">
                                              <div><span className="text-slate-700 font-medium">{pr.providerName}</span><span className="ml-2 font-mono text-green-600 font-bold">${pr.rate}</span></div>
                                              <div className="flex gap-1">
                                                <button onClick={() => handleEditRate(c.id, 'provider', pr.providerId, pr.rate)} className="text-gray-400 hover:text-indigo-600"><Edit2 size={12}/></button>
                                                <button onClick={() => handleDeleteRate(c.id, 'provider', pr.providerId)} className="text-gray-400 hover:text-red-500"><Trash2 size={12}/></button>
                                              </div>
                                          </div>
                                       ))}
                                       {(!c.providerRates || c.providerRates.length === 0) && <div className="text-center text-xs text-gray-400 py-2">No specific rates set.</div>}
                                    </div>
                                 </div>
                                 {/* Insurance Allowed */}
                                 <div className="bg-white p-3 rounded border border-gray-200 shadow-sm">
                                    <div className="flex justify-between items-center mb-2 border-b pb-2"><h5 className="font-bold text-xs uppercase text-slate-600">Insurance Allowed</h5><button onClick={() => setShowRateModal({type: 'insurance', cptId: c.id})} className="text-indigo-600 hover:text-indigo-800 bg-indigo-50 p-1 rounded"><Plus size={14}/></button></div>
                                    <div className="space-y-1 max-h-32 overflow-y-auto">
                                       {c.insuranceAllowedAmounts?.map((ir, idx) => (
                                          <div key={idx} className="flex justify-between items-center text-xs border-b border-gray-50 pb-1">
                                              <div><span className="text-slate-700 font-medium">{ir.payerName}</span><span className="ml-2 font-mono text-blue-600 font-bold">${ir.amount}</span></div>
                                              <div className="flex gap-1">
                                                <button onClick={() => handleEditRate(c.id, 'insurance', ir.payerId, ir.amount)} className="text-gray-400 hover:text-indigo-600"><Edit2 size={12}/></button>
                                                <button onClick={() => handleDeleteRate(c.id, 'insurance', ir.payerId)} className="text-gray-400 hover:text-red-500"><Trash2 size={12}/></button>
                                              </div>
                                          </div>
                                       ))}
                                       {(!c.insuranceAllowedAmounts || c.insuranceAllowedAmounts.length === 0) && <div className="text-center text-xs text-gray-400 py-2">No specific rates set.</div>}
                                    </div>
                                 </div>
                                 {/* Patient Allowed */}
                                 <div className="bg-white p-3 rounded border border-gray-200 shadow-sm">
                                    <div className="flex justify-between items-center mb-2 border-b pb-2"><h5 className="font-bold text-xs uppercase text-slate-600">Patient Specific</h5><button onClick={() => setShowRateModal({type: 'patient', cptId: c.id})} className="text-indigo-600 hover:text-indigo-800 bg-indigo-50 p-1 rounded"><Plus size={14}/></button></div>
                                    <div className="space-y-1 max-h-32 overflow-y-auto">
                                       {c.patientAllowedAmounts?.map((pr, idx) => (
                                          <div key={idx} className="flex justify-between items-center text-xs border-b border-gray-50 pb-1">
                                              <div><span className="text-slate-700 font-medium truncate w-24">{pr.patientName}</span><span className="ml-2 font-mono text-purple-600 font-bold">${pr.amount}</span></div>
                                              <div className="flex gap-1">
                                                <button onClick={() => handleEditRate(c.id, 'patient', pr.patientId, pr.amount)} className="text-gray-400 hover:text-indigo-600"><Edit2 size={12}/></button>
                                                <button onClick={() => handleDeleteRate(c.id, 'patient', pr.patientId)} className="text-gray-400 hover:text-red-500"><Trash2 size={12}/></button>
                                              </div>
                                          </div>
                                       ))}
                                       {(!c.patientAllowedAmounts || c.patientAllowedAmounts.length === 0) && <div className="text-center text-xs text-gray-400 py-2">No overrides set.</div>}
                                    </div>
                                 </div>
                              </div>
                           </td>
                        </tr>
                      )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
             </div>
          )}
           
           {activeTab === 'dx' && (
              <div className="p-4 text-center text-gray-500">Diagnosis Codes Management</div>
           )}
           {activeTab === 'payers' && (
              <div className="p-4 text-center text-gray-500">Insurance Payer Management</div>
           )}
        </div>
      </div>

      {/* Rate Modal */}
      {showRateModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
                 <h3 className="text-lg font-bold text-slate-800 mb-4">{showRateModal.isEdit ? 'Edit' : 'Add'} {showRateModal.type.charAt(0).toUpperCase() + showRateModal.type.slice(1)} Rate</h3>
                 <div className="space-y-4">
                     <div>
                         <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Select Entity</label>
                         <select className={inputClass} value={rateForm.entityId} onChange={e => setRateForm({...rateForm, entityId: e.target.value})} disabled={!!showRateModal.isEdit}>
                             <option value="">Select...</option>
                             {showRateModal.type === 'provider' && providers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                             {showRateModal.type === 'insurance' && payers.map(p => <option key={p.payerId} value={p.payerId}>{p.name}</option>)}
                             {showRateModal.type === 'patient' && patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
                         </select>
                     </div>
                     <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Rate ($)</label><input type="number" className={inputClass} value={rateForm.amount} onChange={e => setRateForm({...rateForm, amount: Number(e.target.value)})} /></div>
                 </div>
                 <div className="mt-6 flex gap-2 justify-end"><button onClick={() => setShowRateModal(null)} className="px-4 py-2 text-gray-600 bg-gray-100 rounded text-sm">Cancel</button><button onClick={handleSaveRate} className="px-4 py-2 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700">Save Rate</button></div>
             </div>
         </div>
      )}
    </div>
  );
};

export default SystemConfig;