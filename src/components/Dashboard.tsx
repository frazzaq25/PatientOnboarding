import React from 'react';
import { Patient, PatientStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, FileCheck, AlertCircle, DollarSign, Clock, CheckCircle2 } from 'lucide-react';

interface DashboardProps {
  patients: Patient[];
  onFilterSelect: (status: string) => void;
  onPatientSelect: (patient: Patient) => void;
}

const COLORS = ['#405189', '#0ab39c', '#f7b84b', '#f06548'];

const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode; color: string; onClick: () => void }> = ({ title, value, icon, color, onClick }) => (
  <div onClick={onClick} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 flex items-center hover:shadow-md transition-shadow cursor-pointer hover:border-indigo-200 group">
    <div className={`p-3 rounded-lg ${color} bg-opacity-10 mr-4 group-hover:scale-110 transition-transform`}>
      {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: `w-6 h-6 ${color.replace('bg-', 'text-')}` })}
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ patients, onFilterSelect, onPatientSelect }) => {
  // Aggregate Data
  const statusCounts = patients.reduce((acc, curr) => {
    acc[curr.status] = (acc[curr.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const serviceCounts = patients.reduce((acc, curr) => {
    curr.servicesRequested.forEach(service => {
      acc[service] = (acc[service] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  const serviceData = Object.keys(serviceCounts).map(key => ({
    name: key,
    value: serviceCounts[key]
  }));

  const statusData = [
    { name: 'New', count: statusCounts[PatientStatus.NEW] || 0 },
    { name: 'Auth Required', count: statusCounts[PatientStatus.AUTH_REQUIRED] || 0 },
    { name: 'Active', count: statusCounts[PatientStatus.ACTIVE] || 0 },
    { name: 'Pending', count: (statusCounts[PatientStatus.AUTH_REQUESTED] || 0) + (statusCounts[PatientStatus.ELIGIBILITY_CHECK] || 0) }
  ];

  // Filter tasks due today or earlier
  const today = new Date().toISOString().split('T')[0];
  const dueTasks = patients.filter(p => 
    (p.status === PatientStatus.AUTH_REQUIRED || p.status === PatientStatus.AUTH_REQUESTED) &&
    p.nextFollowUpDate && p.nextFollowUpDate <= today
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-gray-500 text-sm">Welcome to TheraFlow Analytics</p>
        </div>
        <div className="mt-4 md:mt-0">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 border border-green-200">
            <span className="w-2 h-2 rounded-full bg-green-50 mr-2"></span>
            System Operational
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Patients" 
          value={patients.length} 
          icon={<Users />} 
          color="bg-indigo-600"
          onClick={() => onFilterSelect('All')}
        />
        <StatCard 
          title="Auth Pending" 
          value={(statusCounts[PatientStatus.AUTH_REQUESTED] || 0) + (statusCounts[PatientStatus.AUTH_REQUIRED] || 0)} 
          icon={<AlertCircle />} 
          color="bg-amber-500" 
          onClick={() => onFilterSelect(PatientStatus.AUTH_REQUIRED)}
        />
        <StatCard 
          title="Ready for Service" 
          value={statusCounts[PatientStatus.READY_FOR_SERVICE] || 0} 
          icon={<FileCheck />} 
          color="bg-emerald-500" 
          onClick={() => onFilterSelect(PatientStatus.READY_FOR_SERVICE)}
        />
        <StatCard 
          title="Active Therapy" 
          value={statusCounts[PatientStatus.ACTIVE] || 0} 
          icon={<DollarSign />} 
          color="bg-cyan-500" 
          onClick={() => onFilterSelect(PatientStatus.ACTIVE)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts Column */}
        <div className="lg:col-span-2 grid grid-cols-1 gap-6">
          {/* Service Distribution */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Patients by Therapy Service</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={serviceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                    label
                  >
                    {serviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    itemStyle={{ color: '#1e293b' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Status Overview */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Patient Status Overview</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12, fill: '#64748b'}} />
                  <Tooltip 
                    cursor={{fill: '#f1f5f9'}} 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="count" fill="#405189" radius={[0, 4, 4, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Tasks / Reminders Column */}
        <div className="lg:col-span-1">
           <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
             <div className="p-6 border-b border-gray-200 bg-gray-50/50 rounded-t-xl">
               <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                 <Clock className="text-amber-500" size={20} />
                 Daily Tasks
               </h3>
               <p className="text-xs text-gray-500 mt-1">Auth follow-ups due today.</p>
             </div>
             <div className="flex-1 overflow-y-auto p-0">
               {dueTasks.length > 0 ? (
                 <div className="divide-y divide-gray-100">
                   {dueTasks.map(task => (
                     <div key={task.id} onClick={() => onPatientSelect(task)} className="p-4 hover:bg-gray-50 transition-colors group cursor-pointer">
                       <div className="flex justify-between items-start mb-1">
                         <span className="font-medium text-slate-800 group-hover:text-indigo-600">{task.firstName} {task.lastName}</span>
                         <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                           {task.authFollowUpFreq || 'Daily'}
                         </span>
                       </div>
                       <div className="text-sm text-gray-600 mb-2">
                         {task.insurance.providerName}
                       </div>
                       <div className="flex items-center gap-2 text-xs text-gray-500">
                         <AlertCircle size={12} />
                         <span>Status: {task.status}</span>
                       </div>
                       <button className="mt-3 w-full py-2 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-md hover:bg-indigo-100 transition-colors opacity-0 group-hover:opacity-100">
                         Open Patient Details
                       </button>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="p-8 text-center text-gray-400 flex flex-col items-center justify-center h-64">
                   <div className="bg-green-50 p-4 rounded-full mb-4">
                      <CheckCircle2 size={32} className="text-green-500" />
                   </div>
                   <p className="font-medium text-slate-600">All caught up!</p>
                   <p className="text-xs mt-1">No authorization follow-ups pending for today.</p>
                 </div>
               )}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;