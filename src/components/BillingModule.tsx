import React, { useState } from 'react';
import { Visit, Claim, CptCode, Patient, Provider, VisitStatus, BilledCpt } from '../types';
import { FileText, CheckSquare, Download, DollarSign, Printer, Filter, Calculator, AlertTriangle, CheckCircle, Lock, Eye, Edit, MoreHorizontal, X, Plus, Trash2 } from 'lucide-react';

interface BillingModuleProps {
  billingVisits: Visit[]; 
  claims: Claim[];
  cptCodes: CptCode[];   
  patients: Patient[];   
  providers: Provider[]; 
  onCreateClaim: (visitIds: string[]) => void;
  onUpdateStatus: (visitId: string, status: VisitStatus) => void;
  onQuickViewPatient: (patientId: string) => void;
  onUpdateVisit: (updatedVisit: Visit) => void; 
}

const BillingModule: React.FC<BillingModuleProps> = ({ 
  billingVisits, claims, cptCodes, patients, providers, onCreateClaim, onUpdateStatus, onQuickViewPatient, onUpdateVisit 
}) => {
  const [selectedVisitIds, setSelectedVisitIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'entries' | 'claims'>('entries');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  
  // Edit Modal State
  const [editingVisit, setEditingVisit] = useState<Visit | null>(null);
  const [editFormCodes, setEditFormCodes] = useState<BilledCpt[]>([]);

  // --- FINANCIAL CALCULATION ENGINE ---
  const getVisitFinancials = (visit: Visit) => {
    let totalBilled = 0;
    let totalAllowed = 0;
    let totalProviderPay = 0;

    const patient = patients.find(p => p.id === visit.patientId);
    const payerId = patient?.insurance.payerId;

    visit.cptCodes.forEach(billedCpt => {
      const config = cptCodes.find(c => c.code === billedCpt.code);
      if (!config) {
         totalBilled += billedCpt.rate * billedCpt.units;
         totalAllowed += billedCpt.rate * billedCpt.units;
         return;
      }

      const lineBilled = config.defaultBilledAmount * billedCpt.units;
      totalBilled += lineBilled;

      let lineRate = config.defaultBilledAmount; 
      const patientRate = config.patientAllowedAmounts?.find(r => r.patientId === visit.patientId);
      const insuranceRate = config.insuranceAllowedAmounts?.find(r => r.payerId === payerId);

      if (patientRate) lineRate = patientRate.amount;
      else if (insuranceRate) lineRate = insuranceRate.amount;

      totalAllowed += lineRate * billedCpt.units;

      const provRateSpecific = config.providerRates?.find(r => r.providerId === visit.providerId && r.payerId === payerId);
      const provRateGlobal = config.providerRates?.find(r => r.providerId === visit.providerId && !r.payerId);
      const finalProvRate = provRateSpecific ? provRateSpecific.rate : (provRateGlobal ? provRateGlobal.rate : 0);
      
      totalProviderPay += finalProvRate * billedCpt.units;
    });

    return { totalBilled, totalAllowed, totalProviderPay };
  };

  // --- EDIT HANDLERS ---
  const handleOpenEdit = (visit: Visit) => {
     setEditingVisit(visit);
     // Deep copy the codes array to avoid mutating state directly
     setEditFormCodes(visit.cptCodes.map(c => ({...c}))); 
  };

  const handleSaveEdit = () => {
     if (editingVisit) {
        // Recalculate total charges based on new codes (using the rate stored on the line item for display)
        // In a real app, you might want to re-fetch the official rate from config here too
        const newTotal = editFormCodes.reduce((acc, c) => acc + (c.rate * c.units), 0);
        
        const updatedVisit = { 
            ...editingVisit, 
            cptCodes: editFormCodes,
            totalCharges: newTotal 
        };
        
        onUpdateVisit(updatedVisit);
        setEditingVisit(null);
     }
  };

  const handleAddCodeToEdit = (code: string) => {
     const config = cptCodes.find(c => c.code === code);
     if (config) {
        setEditFormCodes([...editFormCodes, { code: config.code, units: 1, rate: config.defaultBilledAmount }]);
     } else {
        // Fallback for manual entry if code not in config
        setEditFormCodes([...editFormCodes, { code: code, units: 1, rate: 0 }]);
     }
  };

  const handleRemoveCodeFromEdit = (index: number) => {
     const newCodes = [...editFormCodes];
     newCodes.splice(index, 1);
     setEditFormCodes(newCodes);
  };

  const handleUpdateCodeInEdit = (index: number, field: keyof BilledCpt, value: number) => {
     const newCodes = [...editFormCodes];
     newCodes[index] = { ...newCodes[index], [field]: value };
     setEditFormCodes(newCodes);
  };

  // --- CMS 1500 GENERATOR ---
  const handleGenerateCMS1500 = (visit: Visit) => {
    const patient = patients.find(p => p.id === visit.patientId);
    const provider = providers.find(p => p.id === visit.providerId);
    const printWindow = window.open('', '_blank');
    if (!printWindow) return alert("Please allow popups to print CMS-1500");

    const html = `
      <html>
        <head>
          <title>CMS-1500 - ${visit.id}</title>
          <style>
            body { font-family: 'Courier New', monospace; font-size: 12px; color: #d0021b; -webkit-print-color-adjust: exact; }
            .container { width: 800px; margin: 0 auto; position: relative; height: 1100px; background: url('https://www.cms1500.com/cms1500.jpg') no-repeat; background-size: contain; }
            .field { position: absolute; color: black; font-weight: bold; }
            .box-2 { top: 130px; left: 50px; }
            .box-24 { top: 580px; left: 50px; width: 700px; }
            .line-item { display: flex; margin-bottom: 10px; }
            .col { margin-right: 20px; }
            @media print { .container { background: none; } }
          </style>
        </head>
        <body>
          <div class="container">
             <div class="field box-2">${patient?.lastName}, ${patient?.firstName}</div>
             <div class="field box-24">
                ${visit.cptCodes.map(c => `
                  <div class="line-item">
                    <span class="col" style="width:80px">${visit.dateOfService}</span>
                    <span class="col" style="width:80px">${c.code}</span>
                    <span class="col" style="width:80px">$${c.rate.toFixed(2)}</span>
                    <span class="col" style="width:40px">${c.units}</span>
                    <span class="col" style="width:80px">${provider?.npi}</span>
                  </div>
                `).join('')}
             </div>
          </div>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  // --- HANDLERS ---

  const handleToggleSelect = (id: string) => {
    if(selectedVisitIds.includes(id)) {
       setSelectedVisitIds(selectedVisitIds.filter(v => v !== id));
    } else {
       setSelectedVisitIds([...selectedVisitIds, id]);
    }
  };

  const handleCreateClaim = () => {
     if(selectedVisitIds.length > 0) {
        onCreateClaim(selectedVisitIds);
        setSelectedVisitIds([]);
     }
  };

  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  const filteredVisits = billingVisits.filter(v => {
     if (filterStatus === 'All') return true;
     if (filterStatus === 'Unbilled') return v.status === 'Locked';
     return v.status === filterStatus;
  });

  const handleDownloadEDI = (claimId: string) => {
     const element = document.createElement("a");
     const file = new Blob(['ISA*00*...'], {type: 'text/plain'});
     element.href = URL.createObjectURL(file);
     element.download = `claim_${claimId}_837.txt`;
     document.body.appendChild(element);
     element.click();
  };

  const getStatusBadge = (status: VisitStatus) => {
      switch(status) {
          case 'Locked': return <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs border border-indigo-200 font-medium">Unbilled (Ready)</span>;
          case 'Billed': return <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs border border-green-200 font-medium">Billed</span>;
          case 'Missing Information': return <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-xs border border-red-200 font-medium">Missing Info</span>;
          case 'Paid': return <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-xs border border-emerald-200 font-medium">Paid</span>;
          default: return <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs">{status}</span>;
      }
  };

  const inputClass = "w-full p-2 border border-gray-300 rounded text-sm bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-800">Billing & Claims</h1>
           <p className="text-sm text-gray-500">Manage billing entries and generate claims.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[600px] flex flex-col">
         <div className="flex border-b border-gray-200">
            <button onClick={() => setActiveTab('entries')} className={`px-6 py-3 font-medium text-sm ${activeTab === 'entries' ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:bg-gray-50'}`}>Billing Entries ({billingVisits.length})</button>
            <button onClick={() => setActiveTab('claims')} className={`px-6 py-3 font-medium text-sm ${activeTab === 'claims' ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:bg-gray-50'}`}>Generated Claims ({claims.length})</button>
         </div>

         {activeTab === 'entries' && (
            <div className="p-6">
               <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                  <div className="flex items-center gap-4">
                     <div className="bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100 text-indigo-900 text-sm font-medium">{selectedVisitIds.length} selected</div>
                     <button onClick={handleCreateClaim} disabled={selectedVisitIds.length === 0} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 shadow-sm"><FileText size={16} /> Generate Claim</button>
                  </div>
                  <div className="flex items-center gap-2">
                     <Filter size={16} className="text-gray-400" />
                     <select className="p-2 border border-gray-300 rounded text-sm w-48 focus:ring-indigo-500 bg-white text-slate-900" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                        <option value="All">All Statuses</option><option value="Unbilled">Unbilled (Ready)</option><option value="Billed">Billed</option><option value="Missing Information">Missing Information</option><option value="Paid">Paid</option>
                     </select>
                  </div>
               </div>
               
               <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                     <thead className="bg-gray-100 text-gray-600 uppercase text-xs font-bold">
                        <tr>
                           <th className="p-3 w-10"><input type="checkbox" onChange={(e) => { if(e.target.checked) setSelectedVisitIds(filteredVisits.filter(v => v.status === 'Locked').map(v => v.id)); else setSelectedVisitIds([]); }} checked={selectedVisitIds.length > 0 && selectedVisitIds.length === filteredVisits.filter(v => v.status === 'Locked').length} /></th>
                           <th className="p-3">Status</th>
                           <th className="p-3">Date</th>
                           <th className="p-3">Patient</th>
                           <th className="p-3">Codes</th>
                           <th className="p-3 text-right bg-gray-200/50">Billed</th>
                           <th className="p-3 text-right bg-indigo-50 text-indigo-800">Allowed</th>
                           <th className="p-3 text-right bg-emerald-50 text-emerald-800">Prov. Pay</th>
                           <th className="p-3 text-right">Actions</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                        {filteredVisits.map(v => {
                           const { totalBilled, totalAllowed, totalProviderPay } = getVisitFinancials(v);
                           const isSelectable = v.status === 'Locked';
                           return (
                              <tr key={v.id} className={`hover:bg-gray-50 ${isSelectable ? 'cursor-pointer' : ''}`} onClick={() => isSelectable && handleToggleSelect(v.id)}>
                                 <td className="p-3">{isSelectable ? <input type="checkbox" checked={selectedVisitIds.includes(v.id)} readOnly /> : <Lock size={14} className="text-gray-300"/>}</td>
                                 <td className="p-3">{getStatusBadge(v.status)}{v.status === 'Billed' && v.billedDate && <div className="text-[10px] text-gray-400 mt-1">{new Date(v.billedDate).toLocaleDateString()}</div>}</td>
                                 <td className="p-3 text-gray-600">{new Date(v.dateOfService).toLocaleDateString()}</td>
                                 <td className="p-3 font-medium"><button onClick={(e) => { e.stopPropagation(); onQuickViewPatient(v.patientId); }} className="hover:underline text-indigo-700 font-bold text-left">{v.patientName}</button><div className="text-[10px] text-gray-400">ID: {v.patientId}</div></td>
                                 <td className="p-3"><div className="flex flex-wrap gap-1">{v.cptCodes.map((c, idx) => (<span key={idx} className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-[10px] font-mono text-slate-600">{c.code} x{c.units}</span>))}</div></td>
                                 <td className="p-3 text-right font-mono text-slate-500 bg-gray-50/50">{fmt(totalBilled)}</td>
                                 <td className="p-3 text-right font-mono font-bold text-indigo-700 bg-indigo-50/30">{fmt(totalAllowed)}</td>
                                 <td className="p-3 text-right font-mono text-emerald-600 bg-emerald-50/30">{fmt(totalProviderPay)}</td>
                                 <td className="p-3 text-right">
                                    <div className="flex justify-end gap-1">
                                       <button onClick={(e) => { e.stopPropagation(); handleGenerateCMS1500(v); }} className="p-1.5 text-gray-600 border border-gray-200 rounded hover:bg-gray-100" title="Print CMS-1500"><Printer size={14}/></button>
                                       <button onClick={(e) => { e.stopPropagation(); handleOpenEdit(v); }} className="p-1.5 text-indigo-600 border border-indigo-100 bg-indigo-50 rounded hover:bg-indigo-100" title="Edit Entry"><Edit size={14}/></button>
                                       {v.status !== 'Billed' && v.status !== 'Paid' && (
                                          <button onClick={(e) => { e.stopPropagation(); onUpdateStatus(v.id, v.status === 'Missing Information' ? 'Locked' : 'Missing Information'); }} className={`p-1.5 rounded border ${v.status === 'Missing Information' ? 'text-green-600 border-green-200 bg-green-50' : 'text-red-500 border-red-200 hover:bg-red-50'}`} title={v.status === 'Missing Information' ? "Mark Ready" : "Mark Missing Info"}>{v.status === 'Missing Information' ? <CheckCircle size={14}/> : <AlertTriangle size={14}/>}</button>
                                       )}
                                    </div>
                                 </td>
                              </tr>
                           );
                        })}
                        {filteredVisits.length === 0 && <tr><td colSpan={9} className="text-center py-12 text-gray-400">No billing entries found matching criteria.</td></tr>}
                     </tbody>
                  </table>
               </div>
            </div>
         )}

         {activeTab === 'claims' && (
            <div className="p-6">
               <table className="w-full text-left text-sm">
                  <thead className="bg-gray-100 text-gray-600">
                     <tr><th className="p-3">Claim ID</th><th className="p-3">Date Created</th><th className="p-3">Visits</th><th className="p-3">Total Billed</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                     {claims.map(c => (
                        <tr key={c.id} className="hover:bg-gray-50">
                           <td className="p-3 font-mono text-indigo-600 font-bold">{c.id}</td>
                           <td className="p-3">{new Date(c.dateCreated).toLocaleDateString()}</td>
                           <td className="p-3">{c.visitIds.length}</td>
                           <td className="p-3 font-mono font-bold">{fmt(c.totalAmount)}</td>
                           <td className="p-3"><span className="bg-green-100 text-green-800 px-2 py-0.5 rounded text-xs font-bold border border-green-200">{c.status}</span></td>
                           <td className="p-3 text-right flex justify-end gap-2">
                              <button onClick={() => handleDownloadCMS1500(c.id)} className="p-1.5 text-gray-600 border border-gray-300 rounded hover:bg-gray-100" title="CMS-1500"><Printer size={16} /></button>
                              <button onClick={() => handleDownloadEDI(c.id)} className="p-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700" title="EDI 837"><Download size={16} /></button>
                           </td>
                        </tr>
                     ))}
                     {claims.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-gray-400">No claims generated yet.</td></tr>}
                  </tbody>
               </table>
            </div>
         )}
      </div>

      {/* EDIT MODAL */}
      {editingVisit && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 animate-in fade-in zoom-in">
                <div className="flex justify-between items-center mb-4 border-b pb-3">
                   <div>
                      <h3 className="text-lg font-bold text-slate-800">Edit Billing Entry</h3>
                      <p className="text-xs text-gray-500">{editingVisit.patientName} - {new Date(editingVisit.dateOfService).toLocaleDateString()}</p>
                   </div>
                   <button onClick={() => setEditingVisit(null)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                </div>

                <div className="space-y-4 mb-6 max-h-[60vh] overflow-y-auto">
                   <div className="bg-indigo-50 p-3 rounded border border-indigo-100">
                      <label className="block text-xs font-bold text-indigo-800 mb-2 uppercase">Add CPT Code</label>
                      <select className={inputClass} onChange={e => { if(e.target.value) handleAddCodeToEdit(e.target.value); }}>
                         <option value="">Select Code to Add...</option>
                         {cptCodes.map(c => <option key={c.code} value={c.code}>{c.code} - {c.description}</option>)}
                      </select>
                   </div>

                   <table className="w-full text-sm">
                      <thead className="bg-gray-100 text-gray-600 text-xs font-bold">
                         <tr><th className="p-2 text-left">Code</th><th className="p-2">Units</th><th className="p-2 text-right">Rate</th><th className="p-2"></th></tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                         {editFormCodes.map((c, idx) => (
                            <tr key={idx}>
                               <td className="p-2 font-mono font-medium">{c.code}</td>
                               <td className="p-2"><input type="number" className="w-16 p-1 border rounded text-center" value={c.units} onChange={e => handleUpdateCodeInEdit(idx, 'units', Number(e.target.value))} /></td>
                               <td className="p-2 text-right"><input type="number" className="w-24 p-1 border rounded text-right" value={c.rate} onChange={e => handleUpdateCodeInEdit(idx, 'rate', Number(e.target.value))} /></td>
                               <td className="p-2 text-right"><button onClick={() => handleRemoveCodeFromEdit(idx)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 size={14}/></button></td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                   <button onClick={() => setEditingVisit(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded text-sm font-medium hover:bg-gray-200">Cancel</button>
                   <button onClick={handleSaveEdit} className="px-4 py-2 bg-indigo-600 text-white rounded text-sm font-medium hover:bg-indigo-700">Save Changes</button>
                </div>
             </div>
         </div>
      )}
    </div>
  );
};

export default BillingModule;