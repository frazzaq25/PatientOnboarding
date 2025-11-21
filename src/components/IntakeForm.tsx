import React, { useState } from 'react';
import { Patient, InsuranceDetails, ServiceType, PatientStatus, InsurancePayer, DiagnosisCode, BillingSettings } from '../types';
import { Save, Upload, Plus, X, Search, User, Mail, Phone, Calendar, MapPin, Heart, Activity, FileText, Hash, AlertCircle, Globe, Users, Shield, DollarSign } from 'lucide-react';

interface IntakeFormProps {
  initialData?: Patient;
  payers: InsurancePayer[];
  dxCodes: DiagnosisCode[];
  onSave: (patient: Patient) => void;
  onCancel: () => void;
}

const initialInsurance: InsuranceDetails = {
  providerName: '',
  payerId: '',
  policyNumber: '',
  policyHolderName: '',
  relationToPatient: 'Self',
  copay: 0,
  coinsurancePercentage: 0,
  deductibleIndividual: 0,
  deductibleFamily: 0,
  oopMaxIndividual: 0,
  oopMaxFamily: 0,
  policyType: 'Calendar Year',
  authRequired: false,
};

const initialBilling: BillingSettings = {
  acceptAssignment: true,
  submissionReason: '1 - Original',
  isEmploymentAccident: false,
  isAutoAccident: false,
  isOtherAccident: false,
  outsideLab: false
};

const IntakeForm: React.FC<IntakeFormProps> = ({ initialData, payers, dxCodes, onSave, onCancel }) => {
  const [activeTab, setActiveTab] = useState<'demo' | 'medical' | 'insurance'>('demo');
  
  const [formData, setFormData] = useState<Partial<Patient>>({
    firstName: initialData?.firstName || '',
    lastName: initialData?.lastName || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    sex: initialData?.sex || 'Other',
    dateOfBirth: initialData?.dateOfBirth || '',
    address: initialData?.address || { street: '', city: '', state: '', zipCode: '' },
    emergencyContact: initialData?.emergencyContact || { name: '', relationship: '', phone: '' },
    primaryLanguage: initialData?.primaryLanguage || 'English',
    servicesRequested: initialData?.servicesRequested || [],
    diagnosisCodes: initialData?.diagnosisCodes || [],
    symptoms: initialData?.symptoms || '',
    status: initialData?.status || PatientStatus.NEW,
    mrn: initialData?.mrn || ''
  });
  
  const [insuranceData, setInsuranceData] = useState<InsuranceDetails>(initialData?.insurance || initialInsurance);
  const [billingData, setBillingData] = useState<BillingSettings>(initialData?.billingSettings || initialBilling);
  const [dxSearch, setDxSearch] = useState('');

  const handleServiceToggle = (service: ServiceType) => {
    const current = formData.servicesRequested || [];
    if (current.includes(service)) {
      setFormData({ ...formData, servicesRequested: current.filter(s => s !== service) });
    } else {
      setFormData({ ...formData, servicesRequested: [...current, service] });
    }
  };

  const addDiagnosis = (code: string) => {
    if (!formData.diagnosisCodes?.includes(code)) {
      setFormData({ 
        ...formData, 
        diagnosisCodes: [...(formData.diagnosisCodes || []), code] 
      });
    }
    setDxSearch('');
  };

  const removeDiagnosis = (codeToRemove: string) => {
    setFormData({
      ...formData,
      diagnosisCodes: (formData.diagnosisCodes || []).filter(c => c !== codeToRemove)
    });
  };

  const handlePayerSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const payerId = e.target.value;
    const payer = payers.find(p => p.payerId === payerId);
    if (payer) {
      setInsuranceData({ ...insuranceData, providerName: payer.name, payerId: payer.payerId });
    }
  };

  const updateAddress = (field: string, value: string) => {
    setFormData({
      ...formData,
      address: { ...formData.address!, [field]: value }
    });
  };

  const updateEmergency = (field: string, value: string) => {
    setFormData({
      ...formData,
      emergencyContact: { ...formData.emergencyContact!, [field]: value }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = initialData?.id || `PT-${Math.floor(Math.random() * 9000) + 1000}`;
    
    const patientToSave: Patient = {
      id: id,
      mrn: formData.mrn || id,
      dateAdded: initialData?.dateAdded || new Date().toISOString(),
      
      ...formData as Patient,
      insurance: insuranceData,
      billingSettings: billingData,
      diagnosisCodes: formData.diagnosisCodes || [],
      
      documents: initialData?.documents || [],
      eligibility: initialData?.eligibility || {
        isVerified: false,
        deductibleAccumulated: 0,
        oopAccumulated: 0,
        allowedAmountEstimate: 100,
        estimatedPatientCost: 0,
        notes: '',
        planDeductible: insuranceData.deductibleIndividual,
        planCopay: insuranceData.copay,
        planCoinsurance: insuranceData.coinsurancePercentage,
        planOopMax: insuranceData.oopMaxIndividual
      },
      logs: initialData?.logs || [{
        id: '1',
        date: new Date().toISOString(),
        author: 'System',
        text: 'Patient created.',
        type: 'System',
        isSystemLog: true
      }],
      
      authSubmissionDate: initialData?.authSubmissionDate,
      authFollowUpFreq: initialData?.authFollowUpFreq,
      nextFollowUpDate: initialData?.nextFollowUpDate
    };
    
    onSave(patientToSave);
  };

  const TabButton = ({ id, label, icon: Icon }: { id: string; label: string, icon: any }) => (
    <button
      type="button"
      onClick={() => setActiveTab(id as any)}
      className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
        activeTab === id 
          ? 'border-indigo-600 text-indigo-600 bg-indigo-50' 
          : 'border-transparent text-gray-500 hover:text-gray-700'
      }`}
    >
      <Icon size={16} />
      {label}
    </button>
  );

  const inputClass = "w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-900 placeholder-gray-400 shadow-sm text-sm";
  const iconClass = "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4";

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden max-w-5xl mx-auto my-4">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <User className="text-indigo-600" />
          {initialData ? 'Edit Patient Profile' : 'New Patient Intake'}
        </h2>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700 bg-white p-1.5 rounded-full border border-gray-200 hover:bg-gray-100">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="flex border-b border-gray-200 px-6 overflow-x-auto bg-white">
          <TabButton id="demo" label="Demographics" icon={User} />
          <TabButton id="medical" label="Clinical Info" icon={Activity} />
          <TabButton id="insurance" label="Insurance & Billing" icon={FileText} />
        </div>

        <div className="p-8 min-h-[500px] bg-white">
          {/* DEMOGRAPHICS TAB */}
          {activeTab === 'demo' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">First Name</label>
                  <div className="relative">
                    <User className={iconClass} />
                    <input required type="text" className={inputClass} value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} placeholder="First Name" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Last Name</label>
                  <div className="relative">
                     <User className={iconClass} />
                     <input required type="text" className={inputClass} value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} placeholder="Last Name" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Sex at Birth</label>
                  <div className="relative">
                    <Users className={iconClass} />
                    <select className={inputClass} value={formData.sex} onChange={e => setFormData({...formData, sex: e.target.value as any})}>
                       <option value="Male">Male</option>
                       <option value="Female">Female</option>
                       <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Date of Birth</label>
                   <div className="relative">
                      <Calendar className={iconClass} />
                      <input required type="date" className={inputClass} value={formData.dateOfBirth} onChange={e => setFormData({...formData, dateOfBirth: e.target.value})} />
                   </div>
                 </div>
                 <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">MRN (Optional)</label>
                   <div className="relative">
                      <Hash className={iconClass} />
                      <input type="text" className={inputClass} value={formData.mrn} onChange={e => setFormData({...formData, mrn: e.target.value})} placeholder="Medical Record Number" />
                   </div>
                 </div>
                 <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Primary Language</label>
                   <div className="relative">
                      <Globe className={iconClass} />
                      <input type="text" className={inputClass} value={formData.primaryLanguage} onChange={e => setFormData({...formData, primaryLanguage: e.target.value})} placeholder="English, Spanish..." />
                   </div>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone Number</label>
                   <div className="relative">
                      <Phone className={iconClass} />
                      <input required type="tel" className={inputClass} value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="(555) 000-0000" />
                   </div>
                 </div>
                 <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email Address</label>
                   <div className="relative">
                      <Mail className={iconClass} />
                      <input required type="email" className={inputClass} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="email@example.com" />
                   </div>
                 </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                 <h3 className="text-sm font-bold text-indigo-900 mb-4 uppercase tracking-wider">Patient Address</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <div className="md:col-span-2">
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Street Address</label>
                       <div className="relative">
                          <MapPin className={iconClass} />
                          <input type="text" className={inputClass} value={formData.address?.street} onChange={e => updateAddress('street', e.target.value)} placeholder="123 Main St" />
                       </div>
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">City</label>
                       <div className="relative">
                          <MapPin className={iconClass} />
                          <input type="text" className={inputClass} value={formData.address?.city} onChange={e => updateAddress('city', e.target.value)} placeholder="City" />
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                         <label className="block text-xs font-bold text-gray-500 uppercase mb-1">State</label>
                         <input type="text" className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 text-sm placeholder-gray-400" value={formData.address?.state} onChange={e => updateAddress('state', e.target.value)} placeholder="CA" />
                       </div>
                       <div>
                         <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Zip Code</label>
                         <input type="text" className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 text-sm placeholder-gray-400" value={formData.address?.zipCode} onChange={e => updateAddress('zipCode', e.target.value)} placeholder="90210" />
                       </div>
                    </div>
                 </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                 <h3 className="text-sm font-bold text-indigo-900 mb-4 uppercase tracking-wider">Emergency Contact</h3>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Name</label>
                       <div className="relative">
                          <User className={iconClass} />
                          <input type="text" className={inputClass} value={formData.emergencyContact?.name} onChange={e => updateEmergency('name', e.target.value)} placeholder="Contact Name" />
                       </div>
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Relationship</label>
                       <div className="relative">
                          <Users className={iconClass} />
                          <input type="text" className={inputClass} value={formData.emergencyContact?.relationship} onChange={e => updateEmergency('relationship', e.target.value)} placeholder="Parent, Spouse..." />
                       </div>
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone</label>
                       <div className="relative">
                          <Phone className={iconClass} />
                          <input type="tel" className={inputClass} value={formData.emergencyContact?.phone} onChange={e => updateEmergency('phone', e.target.value)} placeholder="(555) 555-5555" />
                       </div>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* MEDICAL TAB */}
          {activeTab === 'medical' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">Services Requested</label>
                <div className="flex flex-wrap gap-3">
                  {Object.values(ServiceType).map(service => (
                    <button
                      key={service}
                      type="button"
                      onClick={() => handleServiceToggle(service)}
                      className={`px-4 py-2 rounded-full text-sm font-medium border shadow-sm transition-all flex items-center gap-2 ${
                        formData.servicesRequested?.includes(service)
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {formData.servicesRequested?.includes(service) && <Heart size={14} className="fill-current" />}
                      {service}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Diagnosis Codes (ICD-10)</label>
                <div className="relative mb-2">
                  <Search className={iconClass} />
                  <input 
                    type="text" 
                    placeholder="Search DX codes (e.g., F84)..."
                    className={inputClass}
                    value={dxSearch}
                    onChange={e => setDxSearch(e.target.value)}
                  />
                  {dxSearch && (
                    <div className="absolute top-full left-0 w-full bg-white border border-gray-200 shadow-lg rounded-md z-10 max-h-40 overflow-y-auto mt-1">
                      {dxCodes
                        .filter(d => d.code.toLowerCase().includes(dxSearch.toLowerCase()) || d.description.toLowerCase().includes(dxSearch.toLowerCase()))
                        .map(d => (
                          <div 
                            key={d.code} 
                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm flex justify-between"
                            onClick={() => addDiagnosis(d.code)}
                          >
                            <span className="font-bold text-indigo-600">{d.code}</span>
                            <span className="text-gray-600 truncate ml-2">{d.description}</span>
                          </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.diagnosisCodes?.map((code, idx) => (
                    <span key={idx} className="flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 text-sm font-medium rounded-full border border-indigo-100">
                      {code}
                      <button type="button" onClick={() => removeDiagnosis(code)} className="text-indigo-400 hover:text-indigo-900"><X size={14} /></button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Symptoms & Condition Details</label>
                <textarea rows={6} className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 text-sm placeholder-gray-400" value={formData.symptoms} onChange={e => setFormData({...formData, symptoms: e.target.value})} placeholder="Describe the patient's current condition, referral reason, and history..." />
              </div>
            </div>
          )}

          {/* INSURANCE & BILLING TAB */}
          {activeTab === 'insurance' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Insurance Payer</label>
                   <div className="relative">
                     <Shield className={iconClass} />
                     <select 
                       className={inputClass}
                       value={insuranceData.payerId}
                       onChange={handlePayerSelect}
                     >
                       <option value="">Select Payer...</option>
                       {payers.map(p => (
                         <option key={p.payerId} value={p.payerId}>{p.name} ({p.payerId})</option>
                       ))}
                     </select>
                   </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Policy Number</label>
                  <div className="relative">
                     <Hash className={iconClass} />
                     <input required type="text" className={inputClass} value={insuranceData.policyNumber} onChange={e => setInsuranceData({...insuranceData, policyNumber: e.target.value})} />
                  </div>
                </div>
                
                <div className="p-6 bg-gray-50 rounded-xl col-span-2 border border-gray-200">
                   <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase">Coverage Details</h3>
                   <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                     <div><label className="block text-xs font-bold text-gray-500 mb-1">Copay ($)</label><input type="number" className="w-full p-2 border rounded bg-white text-slate-900 text-sm" value={insuranceData.copay} onChange={e => setInsuranceData({...insuranceData, copay: Number(e.target.value)})} /></div>
                     <div><label className="block text-xs font-bold text-gray-500 mb-1">Co-insurance (%)</label><input type="number" className="w-full p-2 border rounded bg-white text-slate-900 text-sm" value={insuranceData.coinsurancePercentage} onChange={e => setInsuranceData({...insuranceData, coinsurancePercentage: Number(e.target.value)})} /></div>
                     <div><label className="block text-xs font-bold text-gray-500 mb-1">Deductible (Indiv)</label><input type="number" className="w-full p-2 border rounded bg-white text-slate-900 text-sm" value={insuranceData.deductibleIndividual} onChange={e => setInsuranceData({...insuranceData, deductibleIndividual: Number(e.target.value)})} /></div>
                     <div><label className="block text-xs font-bold text-gray-500 mb-1">OOP Max (Indiv)</label><input type="number" className="w-full p-2 border rounded bg-white text-slate-900 text-sm" value={insuranceData.oopMaxIndividual} onChange={e => setInsuranceData({...insuranceData, oopMaxIndividual: Number(e.target.value)})} /></div>
                   </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Policy Type</label>
                  <select className="w-full p-2.5 border border-gray-300 rounded-md bg-white text-slate-900 text-sm" value={insuranceData.policyType} onChange={e => setInsuranceData({...insuranceData, policyType: e.target.value as any})}>
                    <option value="Calendar Year">Calendar Year</option>
                    <option value="Contract Year">Contract Year</option>
                  </select>
                </div>
                 <div className="flex items-center pt-6">
                  <input id="authReq" type="checkbox" className="h-5 w-5 text-indigo-600 rounded border-gray-300 bg-white" checked={insuranceData.authRequired} onChange={e => setInsuranceData({...insuranceData, authRequired: e.target.checked})} />
                  <label htmlFor="authReq" className="ml-2 block text-sm text-gray-900 font-medium">Prior Authorization Required?</label>
                </div>
              </div>

              {/* BILLING SETTINGS */}
              <div className="border-t border-gray-200 pt-6">
                 <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                   <DollarSign className="text-emerald-600" size={20} /> Billing Settings (CMS-1500)
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                       <label className="flex items-center gap-2">
                          <input type="checkbox" className="text-indigo-600 rounded bg-white" checked={billingData.acceptAssignment} onChange={e => setBillingData({...billingData, acceptAssignment: e.target.checked})} />
                          <span className="text-sm font-medium text-gray-700">Accept Assignment (Box 27)</span>
                       </label>
                       
                       <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Submission Reason (Box 22)</label>
                          <select className={inputClass.replace('pl-9', 'pl-2')} value={billingData.submissionReason} onChange={e => setBillingData({...billingData, submissionReason: e.target.value as any})}>
                             <option value="1 - Original">1 - Original</option>
                             <option value="7 - Replacement">7 - Replacement</option>
                             <option value="8 - Void">8 - Void</option>
                          </select>
                       </div>
                       
                       <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Original Ref. No (Box 22)</label>
                          <input type="text" className={inputClass.replace('pl-9', 'pl-2')} value={billingData.originalRefNumber || ''} onChange={e => setBillingData({...billingData, originalRefNumber: e.target.value})} placeholder="Only for resubmission" />
                       </div>

                       <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Prior Authorization # (Box 23)</label>
                          <input type="text" className={inputClass.replace('pl-9', 'pl-2')} value={billingData.priorAuthNumber || ''} onChange={e => setBillingData({...billingData, priorAuthNumber: e.target.value})} placeholder="Override Auth Number" />
                       </div>
                    </div>
                    
                    <div className="space-y-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
                       <p className="text-xs font-bold text-gray-500 uppercase mb-2">Condition Related To (Box 10)</p>
                       
                       <label className="flex items-center gap-2">
                          <input type="checkbox" className="text-indigo-600 rounded bg-white" checked={billingData.isEmploymentAccident} onChange={e => setBillingData({...billingData, isEmploymentAccident: e.target.checked})} />
                          <span className="text-sm text-gray-700">Employment? (10a)</span>
                       </label>
                       
                       <div className="flex items-center gap-4">
                          <label className="flex items-center gap-2">
                            <input type="checkbox" className="text-indigo-600 rounded bg-white" checked={billingData.isAutoAccident} onChange={e => setBillingData({...billingData, isAutoAccident: e.target.checked})} />
                            <span className="text-sm text-gray-700">Auto Accident? (10b)</span>
                          </label>
                          {billingData.isAutoAccident && (
                            <input type="text" className="p-1 border rounded w-16 text-sm bg-white text-slate-900" placeholder="State" value={billingData.autoAccidentState || ''} onChange={e => setBillingData({...billingData, autoAccidentState: e.target.value})} />
                          )}
                       </div>

                       <label className="flex items-center gap-2">
                          <input type="checkbox" className="text-indigo-600 rounded bg-white" checked={billingData.isOtherAccident} onChange={e => setBillingData({...billingData, isOtherAccident: e.target.checked})} />
                          <span className="text-sm text-gray-700">Other Accident? (10c)</span>
                       </label>
                    </div>
                 </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-8 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 shadow-sm">Cancel</button>
          <button type="submit" className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 flex items-center gap-2 shadow-sm"><Save size={16} />{initialData ? 'Update Patient' : 'Save Patient'}</button>
        </div>
      </form>
    </div>
  );
};

export default IntakeForm;