
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Users, UserPlus, Settings, Bell, Search, FileText, Shield, LogOut, Calendar as CalendarIcon, Activity, DollarSign } from 'lucide-react';
import Dashboard from './components/Dashboard';
import PatientList from './components/PatientList';
import IntakeForm from './components/IntakeForm';
import PatientDetails from './components/PatientDetails';
import AuthManager from './components/AuthManager';
import DocumentCenter from './components/DocumentCenter';
import SystemConfig from './components/SystemConfig';
import CalendarModule from './components/CalendarModule';
import NotesModule from './components/NotesModule';
import VisitsModule from './components/VisitsModule';
import BillingModule from './components/BillingModule';
import Login from './components/Login';
import PatientPortal from './components/PatientPortal';
import PatientQuickView from './components/PatientQuickView'; 
import TelehealthSession from './components/TelehealthSession'; 
import { apiService } from './services/apiService'; 
import { useToast } from './components/ToastSystem'; 
import { Patient, PatientStatus, ServiceType, Authorization, Provider, SystemUser, InsurancePayer, CptCode, DiagnosisCode, Role, Appointment, NoteTemplate, ClinicalNote, Visit, Claim, AppointmentStatus, VisitStatus } from './types';

function useStickyState<T>(defaultValue: T, key: string): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const stickyValue = window.localStorage.getItem(key);
    return stickyValue !== null ? JSON.parse(stickyValue) : defaultValue;
  });
  useEffect(() => { window.localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}

const App: React.FC = () => {
  const { addToast } = useToast(); 
  
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => localStorage.getItem('tf_isLoggedIn') === 'true');
  const [userType, setUserType] = useState<'provider' | 'patient'>(() => (localStorage.getItem('tf_userType') as 'provider' | 'patient') || 'provider');

  const [activeView, setActiveView] = useState<'dashboard' | 'calendar' | 'patients' | 'notes' | 'visits' | 'billing' | 'intake' | 'details' | 'auth' | 'docs' | 'config' | 'telehealth'>('dashboard');
  const [patientFilter, setPatientFilter] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  // --- DATA STATE ---
  const [patients, setPatients] = useState<Patient[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [payers, setPayers] = useState<InsurancePayer[]>([]);
  const [cptCodes, setCptCodes] = useState<CptCode[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clinicalNotes, setClinicalNotes] = useState<ClinicalNote[]>([]);
  const [users, setUsers] = useState<SystemUser[]>([]);
  
  // --- LOCAL STATE ---
  const [auths, setAuths] = useStickyState<Authorization[]>([], 'tf_auths');
  const [visits, setVisits] = useStickyState<Visit[]>([], 'tf_visits');
  const [claims, setClaims] = useStickyState<Claim[]>([], 'tf_claims');
  const [dxCodes, setDxCodes] = useStickyState<DiagnosisCode[]>([{ id: 'dx1', code: 'F84.0', description: 'Autism Spectrum Disorder', effectiveDate: '2023-01-01' }], 'tf_dxCodes');
  const [roles, setRoles] = useStickyState<Role[]>([{ id: 'r1', name: 'Admin', permissions: [] }], 'tf_roles');
  const [noteTemplates, setNoteTemplates] = useStickyState<NoteTemplate[]>([], 'tf_templates');

  const [noteContext, setNoteContext] = useState<Appointment | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [quickViewPatientId, setQuickViewPatientId] = useState<string | null>(null);
  const [activeTelehealthAppointment, setActiveTelehealthAppointment] = useState<Appointment | null>(null);

  // --- INITIAL LOAD ---
  useEffect(() => {
    if (isLoggedIn && userType === 'provider') {
        setIsLoading(true);
        const loadData = async () => {
            try {
                const [pats, provs, pay, cpts, apts, notes, sysUsers] = await Promise.all([
                    apiService.getPatients(), apiService.getProviders(), apiService.getPayers(),
                    apiService.getCpts(), apiService.getAppointments(), apiService.getNotes(), apiService.getUsers()
                ]);
                setPatients(pats); setProviders(provs); setPayers(pay);
                setCptCodes(cpts); setAppointments(apts); setClinicalNotes(notes); setUsers(sysUsers);
            } catch (error) { console.error("Failed to load system data", error); } finally { setIsLoading(false); }
        };
        loadData();
    }
  }, [isLoggedIn, userType]);

  // --- HANDLERS ---
  const handleSavePatient = async (patient: Patient) => {
    if (editingPatient) { try { const updated = await apiService.updatePatient(patient); setPatients(patients.map(p => p.id === updated.id ? updated : p)); setActiveView('patients'); } catch(e) { addToast("Error updating patient", 'error'); } } 
    else { try { const created = await apiService.createPatient(patient); setPatients([created, ...patients]); setActiveView('patients'); } catch(e) { addToast("Error creating patient", 'error'); } }
  };
  const handleAddAppointment = async (apt: Appointment) => { try { const created = await apiService.createAppointment(apt); setAppointments([...appointments, created]); addToast("Appointment scheduled", 'success'); } catch(e) { addToast("Error scheduling", 'error'); } };
  const handleUpdateAppointmentStatus = async (id: string, status: AppointmentStatus, date?: string) => {
      const apt = appointments.find(a => a.id === id);
      if (!apt) return;
      if (apt.isRecurring && date) {
          const updatedParent = { ...apt, exceptionDates: [...(apt.exceptionDates || []), date] };
          const { _id, ...rest } = apt as any; 
          const newInstance = { ...rest, id: `APT-EX-${Date.now()}`, startDate: date, endDate: date, status: status, isRecurring: false, recurrencePattern: undefined, recurrenceEndDate: undefined, recurrenceCustomDates: [], exceptionDates: [] } as Appointment;
          try { await apiService.updateAppointment(updatedParent); await apiService.createAppointment(newInstance); setAppointments(prev => prev.map(a => a.id === id ? updatedParent : a).concat(newInstance)); } catch (e) { addToast("Error splitting recurring", 'error'); }
      } else {
          try { const updated = { ...apt, status }; await apiService.updateAppointment(updated); setAppointments(prev => prev.map(a => a.id === id ? updated : a)); } catch (e) { addToast("Error updating status", 'error'); }
      }
  };
  
  const handleStartTelehealth = (apt: Appointment) => { setActiveTelehealthAppointment(apt); setActiveView('telehealth'); };
  const handleEndTelehealth = async (transcription: string) => {
      if (activeTelehealthAppointment) {
          const updated = { ...activeTelehealthAppointment, status: 'Notes Added' as AppointmentStatus, transcription };
          await apiService.updateAppointment(updated);
          setAppointments(appointments.map(a => a.id === updated.id ? updated : a));
          setActiveView('calendar');
          setActiveTelehealthAppointment(null);
          addToast("Call ended. Transcript saved.", 'success');
      }
  };

  const handleUpdateCpt = async (c: CptCode) => { try { const updated = await apiService.saveCpt(c); const exists = cptCodes.find(code => code.code === updated.code); if (exists) { setCptCodes(prev => prev.map(code => code.code === updated.code ? updated : code)); } else { setCptCodes(prev => [...prev, updated]); } } catch(e) { addToast("Error saving CPT", 'error'); } };
  const handleAddProvider = async (p: Provider) => { try { const created = await apiService.createProvider(p); setProviders(prev => [...prev, created]); } catch(e) { addToast("Error saving provider", 'error'); } };
  const handleAddPayer = async (p: InsurancePayer) => { try { const created = await apiService.createPayer(p); setPayers(prev => [...prev, created]); } catch(e) { addToast("Error saving payer", 'error'); } };
  const handleAddUser = async (u: SystemUser) => { try { const created = await apiService.createUser(u); setUsers(prev => [...prev, created]); } catch(e) { addToast("Error saving user", 'error'); } };
  const handleSaveNote = async (note: ClinicalNote) => { try { const saved = await apiService.createNote(note); setClinicalNotes(prev => [...prev, saved]); if (saved.isSigned && saved.billedCodes && saved.billedCodes.length > 0) { const totalCharges = saved.billedCodes.reduce((acc, curr) => acc + (curr.units * curr.rate), 0); const newVisit: Visit = { id: `VISIT-${Math.random().toString(36).substr(2, 9)}`, dateOfService: saved.dateCreated, patientId: saved.patientId, patientName: patients.find(p => p.id === saved.patientId)?.firstName || 'Unknown', providerId: 'P-MOCK', providerName: saved.providerName, noteId: saved.id, diagnosisCodes: patients.find(p => p.id === saved.patientId)?.diagnosisCodes || [], cptCodes: saved.billedCodes, totalCharges: totalCharges, status: 'Pending' }; setVisits(prev => [...prev, newVisit]); } setNoteContext(null); if (note.appointmentId) { const appt = appointments.find(a => a.id === note.appointmentId); if (appt) handleUpdateAppointmentStatus(appt.id, 'Notes Added', note.dateCreated.split('T')[0]); } } catch(e) { addToast("Error saving note", 'error'); } };
  const handleLockVisit = (id: string) => { setVisits(prev => prev.map(v => v.id === id ? { ...v, status: 'Locked' } : v)); addToast("Visit locked", 'success'); };
  const handleCreateClaim = (visitIds: string[]) => { const relevantVisits = visits.filter(v => visitIds.includes(v.id)); const total = relevantVisits.reduce((acc, curr) => acc + curr.totalCharges, 0); const newClaim: Claim = { id: `CLM-${Math.floor(Math.random() * 90000) + 10000}`, dateCreated: new Date().toISOString(), status: 'Draft', visitIds: visitIds, totalAmount: total, payerId: 'BCBS01' }; setClaims(prev => [...prev, newClaim]); setVisits(prev => prev.map(v => visitIds.includes(v.id) ? { ...v, status: 'Billed', claimId: newClaim.id, billedDate: new Date().toISOString() } : v)); addToast("Claim generated", 'success'); };
  const handleUpdateVisitStatus = (visitId: string, status: VisitStatus) => { setVisits(prev => prev.map(v => v.id === visitId ? { ...v, status } : v)); };
  const handleUpdateVisit = (updatedVisit: Visit) => { setVisits(prev => prev.map(v => v.id === updatedVisit.id ? updatedVisit : v)); addToast("Visit details updated.", 'success'); };

  if (!isLoggedIn) { return <Login onLogin={(email, type) => { localStorage.setItem('tf_isLoggedIn', 'true'); localStorage.setItem('tf_userType', type); setIsLoggedIn(true); setUserType(type); }} />; }
  if (userType === 'patient') { return <PatientPortal onLogout={() => { localStorage.removeItem('tf_isLoggedIn'); setIsLoggedIn(false); }} />; }

  return (
    <div className="min-h-screen bg-gray-100 font-sans flex flex-col relative">
      {quickViewPatientId && <PatientQuickView patient={patients.find(p => p.id === quickViewPatientId)!} onClose={() => setQuickViewPatientId(null)} />}

      <header className="bg-slate-900 text-white shadow-lg z-50 sticky top-0">
        <div className="max-w-[1600px] mx-auto px-4 h-16 flex items-center justify-between">
           <div className="flex items-center gap-2 mr-8 cursor-pointer" onClick={() => setActiveView('dashboard')}><div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-lg flex items-center justify-center font-bold text-white">TF</div><span className="text-xl font-bold tracking-tight">TheraFlow</span></div>
           <nav className="hidden xl:flex items-center gap-1 flex-1">
              {[{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }, { id: 'calendar', label: 'Calendar', icon: CalendarIcon }, { id: 'patients', label: 'Patients', icon: Users }, { id: 'notes', label: 'Notes', icon: FileText }, { id: 'visits', label: 'Visits', icon: Activity }, { id: 'billing', label: 'Billing', icon: DollarSign }, { id: 'auth', label: 'Authorization', icon: Shield, badge: auths.filter(a => a.status === 'Pending').length }, { id: 'docs', label: 'Doc Center', icon: FileText }, { id: 'config', label: 'System', icon: Settings }].map(item => (<button key={item.id} onClick={() => { setActiveView(item.id as any); setPatientFilter(undefined); setNoteContext(null); }} className={`px-3 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeView === item.id ? 'bg-slate-800 text-white shadow-inner' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}><item.icon size={16} /> {item.label}</button>))}
           </nav>
           <div className="flex items-center gap-4"><button onClick={() => { localStorage.removeItem('tf_isLoggedIn'); setIsLoggedIn(false); }} className="p-2 text-slate-400 hover:text-white transition-colors" title="Logout"><LogOut size={20} /></button><div className="h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold">AD</div></div>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
        {isLoading && <div className="text-center py-4 text-indigo-600 font-medium">Loading system data...</div>}
        {activeView === 'dashboard' && <Dashboard patients={patients} visits={visits} onFilterSelect={(s) => { setPatientFilter(s); setActiveView('patients'); }} onPatientSelect={(p) => { setSelectedPatient(p); setActiveView('details'); }} />}
        {activeView === 'calendar' && <CalendarModule appointments={appointments} patients={patients} providers={providers} onAddAppointment={handleAddAppointment} onUpdateStatus={handleUpdateAppointmentStatus} onNavigateToNotes={(a) => { setNoteContext(a); setActiveView('notes'); }} onStartTelehealth={handleStartTelehealth} />}
        {activeView === 'telehealth' && activeTelehealthAppointment && <TelehealthSession appointment={activeTelehealthAppointment} patient={patients.find(p => p.id === activeTelehealthAppointment.patientId)} onEndCall={handleEndTelehealth} />}
        {activeView === 'notes' && <NotesModule templates={noteTemplates} notes={clinicalNotes} patients={patients} cptCodes={cptCodes} initialContext={noteContext} onSaveTemplate={(t) => setNoteTemplates(prev => [...prev, t])} onUpdateTemplate={(t) => setNoteTemplates(prev => prev.map(temp => temp.id === t.id ? t : temp))} onDeleteTemplate={(id) => setNoteTemplates(prev => prev.filter(t => t.id !== id))} onSaveNote={handleSaveNote} />}
        {activeView === 'visits' && <VisitsModule visits={visits} cptCodes={cptCodes} onLockVisit={handleLockVisit} onQuickViewPatient={setQuickViewPatientId} onUpdateVisit={handleUpdateVisit} />} 
        {activeView === 'billing' && <BillingModule billingVisits={visits.filter(v => v.status !== 'Pending')} claims={claims} cptCodes={cptCodes} patients={patients} providers={providers} onCreateClaim={handleCreateClaim} onUpdateStatus={handleUpdateVisitStatus} onQuickViewPatient={setQuickViewPatientId} onUpdateVisit={handleUpdateVisit} />}
        {activeView === 'patients' && <div className="space-y-4"><div className="flex justify-end"><button onClick={() => { setEditingPatient(null); setActiveView('intake'); }} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-indigo-700"><UserPlus size={16} /> Add New Patient</button></div><PatientList patients={patients} initialFilter={patientFilter} onStatusChange={(id, s) => { const p = patients.find(pa => pa.id === id); if(p) handleSavePatient({...p, status: s}); }} onUpdateFollowUp={() => {}} onViewPatient={(p) => { setSelectedPatient(p); setActiveView('details'); }} /></div>}
        {activeView === 'intake' && <IntakeForm initialData={editingPatient || undefined} payers={payers} dxCodes={dxCodes} onSave={(p) => { handleSavePatient(p).then(() => {}); }} onCancel={() => setActiveView('patients')} />}
        {activeView === 'details' && selectedPatient && <PatientDetails patient={selectedPatient} onBack={() => { setActiveView('patients'); setSelectedPatient(null); }} onUpdate={(u) => { handleSavePatient(u); setSelectedPatient(u); }} onEdit={() => { setEditingPatient(selectedPatient); setActiveView('intake'); }} />}
        {activeView === 'auth' && <AuthManager patients={patients} auths={auths} onUpdateAuth={(a) => setAuths(prev => prev.map(au => au.id === a.id ? a : au))} onUpdatePatientStatus={(pid, s) => { const p = patients.find(pa => pa.id === pid); if(p) handleSavePatient({...p, status: s}); }} />}
        {activeView === 'docs' && <DocumentCenter patients={patients} />}
        {activeView === 'config' && <SystemConfig providers={providers} users={users} payers={payers} patients={patients} cptCodes={cptCodes} dxCodes={dxCodes} roles={roles} onAddProvider={handleAddProvider} onAddUser={handleAddUser} onAddPayer={handleAddPayer} onAddCpt={handleUpdateCpt} onAddDx={d => setDxCodes(prev => [...prev, d])} onUpdateRole={r => { if(roles.find(role => role.id === r.id)) { setRoles(prev => prev.map(role => role.id === r.id ? r : role)); } else { setRoles(prev => [...prev, r]); } }} />}
      </main>
    </div>
  );
};

export default App;
