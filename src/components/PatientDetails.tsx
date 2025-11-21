import React, { useState } from 'react';
import { Patient, PatientStatus, Document, LogEntry } from '../types';
import { 
  ArrowLeft, Calendar, Mail, Phone, Shield, 
  FileText, DollarSign, Clock, Plus, CheckCircle, 
  AlertCircle, Download, Trash2, Save, Edit, Filter, Paperclip, UploadCloud,
  ToggleLeft, ToggleRight
} from 'lucide-react';

interface PatientDetailsProps {
  patient: Patient;
  onBack: () => void;
  onUpdate: (updatedPatient: Patient) => void;
  onEdit: () => void;
}

const PatientDetails: React.FC<PatientDetailsProps> = ({ patient, onBack, onUpdate, onEdit }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'eligibility' | 'documents' | 'auth' | 'portal'>('overview');
  const [noteInput, setNoteInput] = useState('');
  const [eligibilityForm, setEligibilityForm] = useState(patient.eligibility);
  const [logFilter, setLogFilter] = useState<'All' | 'Notes' | 'System'>('All');

  // Document Upload Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [uploadType, setUploadType] = useState<string>('Other');
  const [uploadLabel, setUploadLabel] = useState<string>('');
  
  const calculateEstimate = () => {
    const planDeductible = eligibilityForm.planDeductible > 0 ? eligibilityForm.planDeductible : patient.insurance.deductibleIndividual;
    const planCopay = eligibilityForm.planCopay > 0 ? eligibilityForm.planCopay : patient.insurance.copay;
    const planCoinsurance = eligibilityForm.planCoinsurance > 0 ? eligibilityForm.planCoinsurance : patient.insurance.coinsurancePercentage;
    const planOopMax = eligibilityForm.planOopMax > 0 ? eligibilityForm.planOopMax : patient.insurance.oopMaxIndividual;

    const { deductibleAccumulated, allowedAmountEstimate, oopAccumulated } = eligibilityForm;

    const remainingDeductible = Math.max(0, planDeductible - deductibleAccumulated);
    const amountToDeductible = Math.min(allowedAmountEstimate, remainingDeductible);
    const remainingAllowed = Math.max(0, allowedAmountEstimate - amountToDeductible);

    let sessionCost = amountToDeductible;

    if (remainingAllowed > 0) {
      if (planCopay > 0) {
        sessionCost += planCopay;
      } else {
        sessionCost += remainingAllowed * (planCoinsurance / 100);
      }
    }

    const remainingOop = Math.max(0, planOopMax - oopAccumulated);
    const finalCost = Math.min(sessionCost, remainingOop);

    setEligibilityForm({ ...eligibilityForm, estimatedPatientCost: Math.round(finalCost * 100) / 100 });
  };

  const handleSaveEligibility = () => {
    const sysLog: LogEntry = {
      id: Math.random().toString(), date: new Date().toISOString(), author: 'System',
      text: `Eligibility verification updated. Estimated Responsibility: $${eligibilityForm.estimatedPatientCost}`,
      type: 'Financial', isSystemLog: true
    };
    
    onUpdate({
      ...patient,
      eligibility: { ...eligibilityForm, isVerified: true, verifiedDate: new Date().toISOString().split('T')[0] },
      logs: [sysLog, ...patient.logs]
    });
  };

  const handleAddNote = () => {
    if (!noteInput.trim()) return;
    const newNote: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      text: noteInput,
      author: 'Admin',
      type: activeTab === 'auth' ? 'Auth' : 'General',
      isSystemLog: false
    };
    onUpdate({ ...patient, logs: [newNote, ...patient.logs] });
    setNoteInput('');
  };

  const initiateUpload = (e: React.ChangeEvent<HTMLInputElement>, defaultType: string = 'Other') => {
    if (e.target.files && e.target.files.length > 0) {
       setPendingFile(e.target.files[0]);
       setUploadType(defaultType);
       setShowUploadModal(true);
    }
  };

  const confirmUpload = () => {
    if (pendingFile) {
        const objUrl = URL.createObjectURL(pendingFile);
        const newDoc: Document = {
            id: Math.random().toString(36).substr(2, 9),
            name: pendingFile.name,
            type: uploadType as any,
            category: activeTab === 'auth' ? 'Auth' : (activeTab === 'eligibility' ? 'Financial' : 'Clinical'),
            label: uploadLabel,
            dateUploaded: new Date().toISOString().split('T')[0],
            size: `${(pendingFile.size / 1024 / 1024).toFixed(2)} MB`,
            url: objUrl,
            patientId: patient.id,
            patientName: `${patient.firstName} ${patient.lastName}`
        };
        onUpdate({ ...patient, documents: [...patient.documents, newDoc] });
        setShowUploadModal(false);
        setPendingFile(null);
        setUploadLabel('');
    }
  };

  const filteredLogs = patient.logs.filter(log => {
      if (logFilter === 'All') return true;
      if (logFilter === 'System') return log.isSystemLog;
      if (logFilter === 'Notes') return !log.isSystemLog;
      return true;
  });

  const inputClass = "w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 bg-white text-slate-900";

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-800">{patient.firstName} {patient.lastName}</h1>
                <span className="px-3 py-1 rounded-md text-xs font-bold bg-slate-800 text-white font-mono">ID: {patient.id}</span>
              </div>
              <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                <span className="flex items-center gap-1"><Calendar size={14} /> {patient.dateOfBirth}</span>
                <span className="flex items-center gap-1"><Mail size={14} /> {patient.email}</span>
                <span className="flex items-center gap-1"><Phone size={14} /> {patient.phone}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select value={patient.status} onChange={(e) => onUpdate({ ...patient, status: e.target.value as PatientStatus })} className="bg-white border border-gray-300 text-slate-700 text-sm rounded-lg p-2.5 font-medium">
              {Object.values(PatientStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button onClick={onEdit} className="bg-white border border-gray-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-2">
              <Edit size={16} /> Edit
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200 bg-white px-6 rounded-t-xl shadow-sm">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'eligibility', 'documents', 'auth', 'portal'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab as any)} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize transition-colors ${activeTab === tab ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {tab === 'auth' ? 'Auth & Activity' : tab} {tab === 'portal' ? 'Settings' : ''}
            </button>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'overview' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2"><FileText className="text-indigo-500" size={20} /> Clinical Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                   <div><p className="text-xs text-gray-500 uppercase font-semibold">Services Requested</p><div className="flex flex-wrap gap-2 mt-1">{patient.servicesRequested.map(s => <span key={s} className="px-2 py-1 bg-white border border-gray-200 rounded text-sm text-slate-700">{s}</span>)}</div></div>
                   <div><p className="text-xs text-gray-500 uppercase font-semibold">Diagnosis Codes</p><div className="flex flex-wrap gap-2 mt-1">{patient.diagnosisCodes.map(d => <span key={d} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">{d}</span>)}</div></div>
                   <div className="md:col-span-2"><p className="text-xs text-gray-500 uppercase font-semibold">Symptoms / Notes</p><p className="text-sm text-slate-700 mt-1">{patient.symptoms}</p></div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2"><Shield className="text-emerald-500" size={20} /> Insurance Snapshot</h3>
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200"><tbody className="divide-y divide-gray-200">
                      <tr><td className="px-6 py-4 text-sm font-medium text-gray-500 w-1/3">Provider</td><td className="px-6 py-4 text-sm text-gray-900 font-semibold">{patient.insurance.providerName}</td></tr>
                      <tr><td className="px-6 py-4 text-sm font-medium text-gray-500">Policy #</td><td className="px-6 py-4 text-sm text-gray-900">{patient.insurance.policyNumber}</td></tr>
                       <tr><td className="px-6 py-4 text-sm font-medium text-gray-500">Deductible (Indiv)</td><td className="px-6 py-4 text-sm text-gray-900">${patient.insurance.deductibleIndividual}</td></tr>
                    </tbody></table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'eligibility' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2"><DollarSign className="text-emerald-500" size={20} /> Benefits Verification & Cost Estimation</h3>
                <div className="flex gap-2">
                  <label className="flex items-center gap-2 text-xs font-medium bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded border border-indigo-200 hover:bg-indigo-100 cursor-pointer"><UploadCloud size={14} /> Upload Proof<input type="file" className="hidden" onChange={(e) => initiateUpload(e, 'Eligibility')} /></label>
                  {patient.eligibility.isVerified ? <span className="flex items-center gap-1 text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100"><CheckCircle size={14} /> Verified</span> : <span className="flex items-center gap-1 text-sm text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-100"><AlertCircle size={14} /> Not Verified</span>}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-slate-700 border-b pb-2">Verification Inputs</h4>
                  <div className="grid grid-cols-2 gap-2">
                     <div><label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Plan Deductible</label><input type="number" className={inputClass} value={eligibilityForm.planDeductible || 0} onChange={e => setEligibilityForm({...eligibilityForm, planDeductible: Number(e.target.value)})} /></div>
                     <div><label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Plan Copay</label><input type="number" className={inputClass} value={eligibilityForm.planCopay || 0} onChange={e => setEligibilityForm({...eligibilityForm, planCopay: Number(e.target.value)})} /></div>
                     <div><label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Coinsurance (%)</label><input type="number" className={inputClass} value={eligibilityForm.planCoinsurance || 0} onChange={e => setEligibilityForm({...eligibilityForm, planCoinsurance: Number(e.target.value)})} /></div>
                     <div><label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">OOP Max</label><input type="number" className={inputClass} value={eligibilityForm.planOopMax || 0} onChange={e => setEligibilityForm({...eligibilityForm, planOopMax: Number(e.target.value)})} /></div>
                  </div>
                  <div><label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Accumulated Deductible</label><input type="number" className={inputClass} value={eligibilityForm.deductibleAccumulated} onChange={e => setEligibilityForm({...eligibilityForm, deductibleAccumulated: Number(e.target.value)})} /></div>
                  <div><label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Accumulated OOP</label><input type="number" className={inputClass} value={eligibilityForm.oopAccumulated} onChange={e => setEligibilityForm({...eligibilityForm, oopAccumulated: Number(e.target.value)})} /></div>
                  <div><label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Allowed Amount Est.</label><input type="number" className={inputClass} value={eligibilityForm.allowedAmountEstimate} onChange={e => setEligibilityForm({...eligibilityForm, allowedAmountEstimate: Number(e.target.value)})} /></div>
                  <button onClick={calculateEstimate} className="w-full py-2 bg-indigo-50 text-indigo-700 font-medium rounded-md hover:bg-indigo-100 transition-colors text-sm border border-indigo-200">Calculate Patient Responsibility</button>
                </div>
                <div className="space-y-4 bg-slate-50 p-4 rounded-lg border border-slate-100 h-fit">
                  <h4 className="font-medium text-slate-700 border-b pb-2 border-slate-200">Responsibility Breakdown</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm"><span className="text-gray-500">Allowed Amount</span><span className="font-mono">${eligibilityForm.allowedAmountEstimate.toFixed(2)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-gray-500">Deductible Rem.</span><span className="font-mono text-orange-600">${Math.max(0, eligibilityForm.planDeductible - eligibilityForm.deductibleAccumulated).toFixed(2)}</span></div>
                    <div className="flex justify-between items-center pt-2"><span className="text-sm font-bold text-slate-700">Patient Owes</span><span className="text-2xl font-bold text-emerald-600">${eligibilityForm.estimatedPatientCost.toFixed(2)}</span></div>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end"><button onClick={handleSaveEligibility} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 text-sm font-medium"><Save size={16} /> Save Verification</button></div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-slate-800">Patient Documents</h3>
                <label className="flex items-center gap-2 text-sm text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-md hover:bg-indigo-100 transition-colors cursor-pointer border border-indigo-100"><Paperclip size={16} /> Upload Document<input type="file" className="hidden" onChange={(e) => initiateUpload(e)} /></label>
              </div>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200"><thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th></tr></thead><tbody className="bg-white divide-y divide-gray-200">
                    {patient.documents.length > 0 ? patient.documents.map((doc) => (
                        <tr key={doc.id} className="hover:bg-gray-50"><td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{doc.name}</td><td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.type}</td><td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.dateUploaded}</td><td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"><button className="text-indigo-600 hover:text-indigo-900 mr-3"><Download size={16} /></button><button className="text-red-600 hover:text-red-900"><Trash2 size={16} /></button></td></tr>
                      )) : <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500 text-sm">No documents uploaded yet.</td></tr>}
                  </tbody></table>
              </div>
            </div>
          )}

          {activeTab === 'auth' && (
             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                 <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-semibold text-slate-800">Activity Log & Notes</h3><div className="flex bg-gray-100 p-0.5 rounded-lg"><button onClick={() => setLogFilter('All')} className={`px-3 py-1 text-xs font-medium rounded-md ${logFilter === 'All' ? 'bg-white shadow-sm text-slate-800' : 'text-gray-500'}`}>All</button><button onClick={() => setLogFilter('Notes')} className={`px-3 py-1 text-xs font-medium rounded-md ${logFilter === 'Notes' ? 'bg-white shadow-sm text-slate-800' : 'text-gray-500'}`}>Notes</button><button onClick={() => setLogFilter('System')} className={`px-3 py-1 text-xs font-medium rounded-md ${logFilter === 'System' ? 'bg-white shadow-sm text-slate-800' : 'text-gray-500'}`}>System</button></div></div>
                 <div className="flex gap-2 mb-6"><input type="text" className={inputClass} placeholder="Add a manual note..." value={noteInput} onChange={e => setNoteInput(e.target.value)} /><button onClick={handleAddNote} className="bg-slate-800 text-white px-4 py-2 rounded-md text-sm hover:bg-slate-900">Add Note</button></div>
                 <div className="space-y-6">{filteredLogs.map((log, idx) => (<div key={log.id} className="flex gap-4 relative">{idx !== filteredLogs.length - 1 && <div className="absolute top-8 left-3.5 w-0.5 h-full bg-gray-200 -z-10"></div>}<div className={`w-8 h-8 rounded-full flex items-center justify-center text-white flex-shrink-0 ${log.isSystemLog ? 'bg-gray-400' : 'bg-indigo-500'}`}>{log.isSystemLog ? <Shield size={14} /> : <FileText size={14} />}</div><div className="flex-1"><div className="flex justify-between items-start"><p className="text-sm font-medium text-slate-900">{log.author} <span className="text-gray-400 font-normal">• {log.type}</span></p><span className="text-xs text-gray-400">{new Date(log.date).toLocaleDateString()}</span></div><p className={`text-sm mt-1 p-3 rounded-md border ${log.isSystemLog ? 'bg-gray-50 text-gray-500 border-gray-100 italic' : 'bg-indigo-50 text-slate-700 border-indigo-100'}`}>{log.text}</p></div></div>))}</div>
             </div>
          )}

          {activeTab === 'portal' && (
             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Patient Portal Configuration</h3>
                <div className="space-y-6">
                   <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div><h4 className="font-bold text-slate-800">Portal Access</h4><p className="text-xs text-gray-500">Allow patient to log in to the system.</p></div>
                      <button className="text-emerald-600"><ToggleRight size={32}/></button>
                   </div>
                   <div className="space-y-4">
                      <h4 className="text-sm font-bold text-gray-500 uppercase border-b pb-2">Permissions</h4>
                      <div className="flex items-center justify-between"><span className="text-sm text-slate-700">Book Appointments</span><input type="checkbox" className="w-5 h-5 text-indigo-600 rounded" defaultChecked /></div>
                      <div className="flex items-center justify-between"><span className="text-sm text-slate-700">View Clinical Documents</span><input type="checkbox" className="w-5 h-5 text-indigo-600 rounded" /></div>
                       <div className="flex items-center justify-between"><span className="text-sm text-slate-700">View Claims/Billing</span><input type="checkbox" className="w-5 h-5 text-indigo-600 rounded" defaultChecked /></div>
                   </div>
                   <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end"><button className="bg-indigo-600 text-white px-4 py-2 rounded text-sm font-medium">Save Settings</button></div>
                </div>
             </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl shadow-lg p-6 text-white">
            <h3 className="font-semibold mb-2">Patient Responsibility</h3>
            <p className="text-indigo-200 text-xs mb-4">Est. cost per session</p>
            <div className="text-3xl font-bold mb-1">${patient.eligibility.estimatedPatientCost}</div>
            <p className="text-xs text-indigo-200 mb-4">{patient.eligibility.isVerified ? 'Based on verified benefits' : 'Estimate (Unverified)'}</p>
            <button onClick={() => setActiveTab('eligibility')} className="w-full py-2 bg-white/10 hover:bg-white/20 rounded text-sm font-medium transition-colors border border-white/20">Update Financials</button>
          </div>
        </div>
      </div>

      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Upload Document</h3>
            <div className="mb-4 p-3 bg-gray-50 rounded border border-gray-200 text-sm flex items-center gap-2"><FileText size={16} className="text-gray-400" /><span className="font-medium truncate">{pendingFile?.name}</span></div>
            <div className="space-y-4 mb-6">
               <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Document Type</label><select className={inputClass} value={uploadType} onChange={e => setUploadType(e.target.value)}><option value="Other">Other</option><option value="Insurance Card">Insurance Card</option><option value="Referral">Referral</option><option value="Evaluation">Evaluation</option><option value="Auth Letter">Auth Letter</option><option value="Eligibility">Eligibility Proof</option></select></div>
               <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Label (Optional)</label><input className={inputClass} value={uploadLabel} onChange={e => setUploadLabel(e.target.value)} placeholder="e.g. 2024 Benefits" /></div>
            </div>
            <div className="flex gap-3 justify-end"><button onClick={() => setShowUploadModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded">Cancel</button><button onClick={confirmUpload} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700">Confirm Upload</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDetails;