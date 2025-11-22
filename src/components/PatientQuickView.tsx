import React, { useState } from 'react';
import { Patient } from '../types';
import { X, User, Shield, DollarSign, MapPin, Phone } from 'lucide-react';

interface PatientQuickViewProps {
  patient: Patient;
  onClose: () => void;
}

const PatientQuickView: React.FC<PatientQuickViewProps> = ({ patient, onClose }) => {
  const [activeTab, setActiveTab] = useState<'basics' | 'insurance' | 'financial'>('basics');

  const TabButton = ({ id, label, icon: Icon }: any) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
    >
      <Icon size={16} /> {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors">
            <X size={20} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center text-xl font-bold shadow-lg border-2 border-slate-800">
              {patient.firstName[0]}{patient.lastName[0]}
            </div>
            <div>
              <h3 className="text-lg font-bold">{patient.firstName} {patient.lastName}</h3>
              <p className="text-indigo-200 text-xs font-mono">ID: {patient.id}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          <TabButton id="basics" label="Basics" icon={User} />
          <TabButton id="insurance" label="Insurance" icon={Shield} />
          <TabButton id="financial" label="Financial" icon={DollarSign} />
        </div>

        {/* Content */}
        <div className="p-6 min-h-[250px]">
          {activeTab === 'basics' && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="text-gray-400 mt-0.5" size={16} />
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Address</p>
                  <p className="text-sm text-slate-700">
                    {patient.address?.street}<br/>
                    {patient.address?.city}, {patient.address?.state} {patient.address?.zipCode}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="text-gray-400 mt-0.5" size={16} />
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Contact</p>
                  <p className="text-sm text-slate-700">{patient.phone}</p>
                  <p className="text-xs text-gray-500">{patient.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">DOB</p>
                  <p className="text-sm text-slate-700">{patient.dateOfBirth}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Gender</p>
                  <p className="text-sm text-slate-700">{patient.sex}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'insurance' && (
            <div className="space-y-4">
              <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                <p className="text-xs font-bold text-indigo-900 uppercase mb-1">Primary Payer</p>
                <p className="text-lg font-bold text-indigo-700">{patient.insurance.providerName}</p>
                <p className="text-sm text-indigo-600">ID: {patient.insurance.payerId}</p>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Policy Number</p>
                  <p className="text-sm font-mono text-slate-700">{patient.insurance.policyNumber}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Policy Holder</p>
                  <p className="text-sm text-slate-700">{patient.insurance.policyHolderName} ({patient.insurance.relationToPatient})</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Auth Required?</p>
                  <span className={`text-xs px-2 py-0.5 rounded ${patient.insurance.authRequired ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {patient.insurance.authRequired ? 'YES' : 'NO'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'financial' && (
            <div className="space-y-5">
              <div className="text-center p-4 border-2 border-dashed border-emerald-200 bg-emerald-50 rounded-xl">
                <p className="text-xs font-bold text-emerald-800 uppercase mb-1">Estimated Responsibility</p>
                <p className="text-3xl font-bold text-emerald-600">${patient.eligibility.estimatedPatientCost}</p>
                <p className="text-xs text-emerald-700 mt-1">Per Session</p>
              </div>
              
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-2 bg-gray-50 rounded border border-gray-100">
                  <p className="text-[10px] text-gray-500 uppercase">Copay</p>
                  <p className="font-medium">${patient.insurance.copay}</p>
                </div>
                <div className="p-2 bg-gray-50 rounded border border-gray-100">
                  <p className="text-[10px] text-gray-500 uppercase">Co-insurance</p>
                  <p className="font-medium">{patient.insurance.coinsurancePercentage}%</p>
                </div>
                <div className="p-2 bg-gray-50 rounded border border-gray-100">
                  <p className="text-[10px] text-gray-500 uppercase">Deductible</p>
                  <p className="font-medium">${patient.insurance.deductibleIndividual}</p>
                </div>
                <div className="p-2 bg-gray-50 rounded border border-gray-100">
                  <p className="text-[10px] text-gray-500 uppercase">OOP Max</p>
                  <p className="font-medium">${patient.insurance.oopMaxIndividual}</p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-gray-50 border-t border-gray-200 text-center">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-800 font-medium">Close Quick View</button>
        </div>
      </div>
    </div>
  );
};

export default PatientQuickView;