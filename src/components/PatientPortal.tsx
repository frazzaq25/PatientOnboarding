
import React from 'react';
import { Calendar, FileText, Clock, DollarSign, LogOut } from 'lucide-react';

interface PatientPortalProps {
  onLogout: () => void;
}

const PatientPortal: React.FC<PatientPortalProps> = ({ onLogout }) => {
  return (
    <div className="min-h-screen bg-gray-50">
       <header className="bg-emerald-700 text-white shadow-md">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
             <span className="font-bold text-xl">TheraFlow Patient Portal</span>
             <button onClick={onLogout} className="flex items-center gap-2 text-sm bg-emerald-800 px-3 py-1.5 rounded hover:bg-emerald-900"><LogOut size={16}/> Logout</button>
          </div>
       </header>
       <main className="max-w-5xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Calendar className="text-emerald-600"/> Upcoming Appointments</h3>
                <div className="space-y-3">
                   <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                      <div>
                         <p className="font-bold text-emerald-900">Speech Therapy</p>
                         <p className="text-sm text-emerald-700">Tomorrow, 10:00 AM</p>
                      </div>
                      <button className="px-3 py-1 bg-white text-emerald-700 text-xs font-bold rounded border border-emerald-200">Reschedule</button>
                   </div>
                </div>
             </div>
             <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><FileText className="text-blue-600"/> Documents & Forms</h3>
                <p className="text-sm text-gray-500">No pending forms.</p>
             </div>
          </div>
          <div className="space-y-6">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><DollarSign className="text-amber-600"/> Balance</h3>
                <div className="text-3xl font-bold text-slate-800">$25.00</div>
                <p className="text-xs text-gray-500 mb-4">Co-pay due for last visit</p>
                <button className="w-full py-2 bg-indigo-600 text-white rounded font-medium hover:bg-indigo-700">Pay Now</button>
             </div>
          </div>
       </main>
    </div>
  );
};

export default PatientPortal;
