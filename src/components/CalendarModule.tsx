import React, { useState, useMemo } from 'react';
import { Appointment, AppointmentStatus, Patient, ServiceType, Provider, CalendarSettingsConfig } from '../types';
import { 
  Calendar as CalendarIcon, Clock, User, Briefcase, Plus, CheckCircle2, 
  XCircle, FileText, ChevronLeft, ChevronRight, Heart, Repeat, List, 
  Grid, Settings, Filter, Trash2, Settings2, CalendarDays, RefreshCw, AlertTriangle, Edit, Lock, Video
} from 'lucide-react';

interface CalendarModuleProps {
  appointments: Appointment[];
  patients: Patient[];
  providers: Provider[];
  onAddAppointment: (apt: Appointment) => void;
  // Updated to accept date for specific instance updates
  onUpdateStatus: (id: string, status: AppointmentStatus, date?: string) => void;
  onNavigateToNotes: (appointment: Appointment) => void;
  onStartTelehealth?: (appointment: Appointment) => void;
}

const CalendarModule: React.FC<CalendarModuleProps> = ({ 
  appointments, patients, providers, onAddAppointment, onUpdateStatus, onNavigateToNotes, onStartTelehealth 
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentView, setCurrentView] = useState<'week' | 'month' | 'day'>('week');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showTypesModal, setShowTypesModal] = useState(false);
  
  const [editingInstance, setEditingInstance] = useState<{apt: Appointment, date: string} | null>(null);
  const [editForm, setEditForm] = useState<Partial<Appointment>>({});

  const [settings, setSettings] = useState<CalendarSettingsConfig>({
    startHour: 8, endHour: 18, allowOverlap: false, syncGoogle: false, syncOutlook: false
  });

  const [filterProvider, setFilterProvider] = useState('All');
  const [filterPatient, setFilterPatient] = useState('All');
  const [eventTypes, setEventTypes] = useState<string[]>(['Initial Assessment', 'Follow-up', 'Therapy Session', 'Meeting', 'Parent Training']);
  const [newEventType, setNewEventType] = useState('');
  const [overlapWarning, setOverlapWarning] = useState<string | null>(null);

  // Add Appointment Form State
  const [newApt, setNewApt] = useState<Partial<Appointment>>({
    startDate: selectedDate, endDate: selectedDate, startTime: '09:00', endTime: '10:00', 
    status: 'Scheduled', isRecurring: false, recurrencePattern: 'Weekly', serviceType: 'Therapy Session',
    recurrenceCustomDates: []
  });

  // --- Helpers ---
  const getWeekDays = (dateStr: string) => {
    const curr = new Date(dateStr);
    const week = [];
    curr.setDate(curr.getDate() - curr.getDay());
    for (let i = 0; i < 7; i++) {
      week.push(new Date(curr).toISOString().split('T')[0]);
      curr.setDate(curr.getDate() + 1);
    }
    return week;
  };

  const getMonthDays = (dateStr: string) => {
    const date = new Date(dateStr);
    const month = date.getMonth();
    const year = date.getFullYear();
    const days = [];
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    for(let i=0; i<firstDay.getDay(); i++) days.push(null);
    for(let i=1; i<=lastDay.getDate(); i++) days.push(new Date(year, month, i).toISOString().split('T')[0]);
    return days;
  };

  const timeSlots = useMemo(() => Array.from({ length: settings.endHour - settings.startHour + 1 }, (_, i) => `${(i + settings.startHour).toString().padStart(2, '0')}:00`), [settings]);

  const getAppointmentsForDate = (date: string) => {
    return appointments.filter(apt => {
      if (filterProvider !== 'All' && apt.providerId !== filterProvider) return false;
      if (filterPatient !== 'All' && apt.patientId !== filterPatient) return false;
      
      // Hide if this specific date is already an exception (handled by a separate appointment object)
      if (apt.exceptionDates && apt.exceptionDates.includes(date)) return false;

      if (!apt.isRecurring && apt.startDate === date) return true;
      
      if (apt.isRecurring) {
        if (apt.recurrencePattern === 'Custom') {
           return apt.recurrenceCustomDates?.includes(date) || apt.startDate === date;
        }

        if (apt.recurrenceEndDate) {
          const start = new Date(apt.startDate);
          const current = new Date(date);
          const end = new Date(apt.recurrenceEndDate);
          if (current >= start && current <= end) {
            if (apt.recurrencePattern === 'Daily') return true;
            if (apt.recurrencePattern === 'Weekly' && start.getDay() === current.getDay()) return true;
            if (apt.recurrencePattern === 'Monthly' && start.getDate() === current.getDate()) return true;
          }
        }
      }
      return false;
    });
  };

  const checkOverlap = (start: string, end: string, date: string, providerId: string): boolean => {
    if (settings.allowOverlap) return false;
    const dayAppts = getAppointmentsForDate(date);
    return dayAppts.some(apt => 
      apt.providerId === providerId &&
      ((start >= apt.startTime && start < apt.endTime) || (end > apt.startTime && end <= apt.endTime))
    );
  };

  const handleSave = () => {
    if (newApt.patientId && newApt.providerId && newApt.startDate && newApt.startTime) {
      if (checkOverlap(newApt.startTime, newApt.endTime || newApt.startTime, newApt.startDate, newApt.providerId)) {
        setOverlapWarning("Warning: Overlap detected.");
        if(!settings.allowOverlap) return;
      }

      const patient = patients.find(p => p.id === newApt.patientId);
      onAddAppointment({
        id: `APT-${Math.random().toString(36).substr(2, 9)}`,
        patientId: newApt.patientId!,
        patientName: patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown',
        providerId: newApt.providerId!,
        serviceType: newApt.serviceType || 'Therapy Session',
        startDate: newApt.startDate!,
        endDate: newApt.endDate || newApt.startDate!,
        startTime: newApt.startTime!,
        endTime: newApt.endTime || newApt.startTime!,
        status: 'Scheduled',
        notes: '',
        isRecurring: newApt.isRecurring,
        recurrencePattern: newApt.recurrencePattern,
        recurrenceEndDate: newApt.recurrenceEndDate,
        recurrenceCustomDates: newApt.recurrenceCustomDates || [],
        exceptionDates: []
      });
      setShowAddModal(false);
      setOverlapWarning(null);
      setNewApt({ startDate: selectedDate, endDate: selectedDate, startTime: '09:00', endTime: '10:00', isRecurring: false, recurrencePattern: 'Weekly', recurrenceCustomDates: [] });
    }
  };

  const handleOpenEdit = (apt: Appointment, date: string) => {
      setEditingInstance({ apt, date });
      setEditForm({ ...apt }); 
  };

  const handleSaveChanges = () => {
      if (editingInstance && editForm) {
          // Pass the specific date so App.tsx knows to create an exception
          onUpdateStatus(editingInstance.apt.id, editForm.status as AppointmentStatus, editingInstance.date);
          setEditingInstance(null);
      }
  };

  const handleToggleCustomDate = (day: string) => {
     const current = newApt.recurrenceCustomDates || [];
     if (current.includes(day)) {
        setNewApt({ ...newApt, recurrenceCustomDates: current.filter(d => d !== day) });
     } else {
        setNewApt({ ...newApt, recurrenceCustomDates: [...current, day] });
     }
  };

  const addEventType = () => {
    if (newEventType && !eventTypes.includes(newEventType)) {
      setEventTypes([...eventTypes, newEventType]);
      setNewEventType('');
    }
  };

  const deleteEventType = (type: string) => {
    setEventTypes(eventTypes.filter(t => t !== type));
  };

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case 'Scheduled': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Seen': return 'bg-green-100 text-green-700 border-green-200';
      case 'No Show': return 'bg-red-100 text-red-700 border-red-200';
      case 'Notes Added': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const inputClass = "w-full p-2 border border-gray-300 rounded text-sm focus:ring-indigo-500 bg-white text-slate-900";

  // --- Render Custom Date Picker ---
  const renderCustomDatePicker = () => {
     const days = getMonthDays(newApt.startDate || selectedDate); 
     const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
     return (
        <div className="border border-gray-200 rounded p-2 bg-gray-50 mt-2">
           <p className="text-xs font-bold text-gray-500 mb-2 text-center">Select Recurring Dates</p>
           <div className="grid grid-cols-7 gap-1">
              {weekDays.map(d => <div key={d} className="text-center text-[10px] font-bold">{d}</div>)}
              {days.map((d, i) => {
                 if(!d) return <div key={i}></div>;
                 const isSelected = newApt.recurrenceCustomDates?.includes(d);
                 return (
                    <div 
                       key={i} 
                       onClick={() => handleToggleCustomDate(d)}
                       className={`text-center text-xs py-1 cursor-pointer rounded ${isSelected ? 'bg-indigo-600 text-white' : 'hover:bg-gray-200 text-gray-700'}`}
                    >
                       {new Date(d).getDate()}
                    </div>
                 )
              })}
           </div>
        </div>
     );
  };

  // --- Render Views ---
  const renderWeekView = () => {
    const weekDays = getWeekDays(selectedDate);
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
        <div className="min-w-[1000px]">
           <div className="grid grid-cols-8 border-b border-gray-200 bg-gray-50">
              <div className="p-4 text-center text-gray-500 border-r">Time</div>
              {weekDays.map(day => (
                 <div key={day} className={`p-4 text-center border-r font-bold ${day === selectedDate ? 'text-indigo-600 bg-indigo-50' : 'text-slate-700'}`}>
                    {new Date(day).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })}
                 </div>
              ))}
           </div>
           {timeSlots.map(time => (
              <div key={time} className="grid grid-cols-8 border-b border-gray-100 h-28">
                 <div className="p-2 text-xs text-center border-r text-gray-400">{time}</div>
                 {weekDays.map(day => {
                    const dayAppts = getAppointmentsForDate(day).filter(a => a.startTime.startsWith(time.split(':')[0]));
                    return (
                       <div key={day} className="border-r p-1 relative group hover:bg-gray-50 transition-colors">
                          {dayAppts.map(apt => (
                             <div key={apt.id} onClick={() => handleOpenEdit(apt, day)} className={`text-xs p-1.5 rounded mb-1 border-l-4 shadow-sm cursor-pointer bg-white border-indigo-500 relative z-10 hover:shadow-md transition-all group/item`}>
                                <div className="font-bold truncate flex items-center gap-1"><User size={10}/> {apt.patientName}</div>
                                <div className="text-gray-500">{apt.startTime} - {apt.endTime}</div>
                                {apt.isRecurring && <div className="absolute top-1 right-1 text-indigo-400"><Repeat size={10}/></div>}
                                <div className={`mt-1 px-1 rounded border w-fit ${getStatusColor(apt.status)}`}>{apt.status}</div>
                                <div className="absolute top-0 right-0 h-full w-8 hidden group-hover:flex flex-col justify-center items-center bg-slate-50/90 rounded-r border-l">
                                   {/* FIX: Passed 'day' to onUpdateStatus to enable recurrence splitting */}
                                   <button onClick={(e) => { e.stopPropagation(); onUpdateStatus(apt.id, 'Seen', day); }} title="Mark Seen" className="p-1 hover:bg-green-100 text-green-600 rounded"><CheckCircle2 size={12}/></button>
                                   <button onClick={(e) => { e.stopPropagation(); onNavigateToNotes(apt); }} title="Add Notes" className="p-1 hover:bg-indigo-100 text-indigo-600 rounded"><FileText size={12}/></button>
                                   {onStartTelehealth && <button onClick={(e) => { e.stopPropagation(); onStartTelehealth(apt); }} title="Start Telehealth" className="p-1 hover:bg-blue-100 text-blue-600 rounded"><Video size={12}/></button>}
                                </div>
                             </div>
                          ))}
                          <button onClick={() => { setNewApt({...newApt, startDate: day, startTime: time}); setShowAddModal(true); }} className="absolute inset-0 w-full h-full opacity-0 hover:opacity-100 flex items-center justify-center text-indigo-600 bg-indigo-50/30 z-0"><Plus size={14} /></button>
                       </div>
                    );
                 })}
              </div>
           ))}
        </div>
      </div>
    );
  };

  const renderMonthView = () => {
    const days = getMonthDays(selectedDate);
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
          {weekDays.map(d => (
             <div key={d} className="p-3 text-center text-xs font-bold text-gray-500 uppercase">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day, idx) => {
             if(!day) return <div key={idx} className="h-32 bg-gray-50/30 border-b border-r border-gray-100"></div>;
             const dayAppts = getAppointmentsForDate(day);
             const isToday = day === new Date().toISOString().split('T')[0];
             return (
               <div key={day} className={`h-32 border-b border-r border-gray-100 p-2 relative group hover:bg-gray-50 ${isToday ? 'bg-indigo-50/30' : ''}`}>
                 <div className={`text-right text-xs font-medium mb-1 ${isToday ? 'text-indigo-600' : 'text-gray-500'}`}>
                   {new Date(day).getDate()}
                 </div>
                 <div className="space-y-1 overflow-y-auto max-h-[80px]">
                   {dayAppts.slice(0, 3).map(apt => (
                      <div key={apt.id} className="text-[10px] bg-indigo-100 text-indigo-800 px-1 py-0.5 rounded truncate border border-indigo-200 cursor-pointer" onClick={() => onNavigateToNotes(apt)}>
                        {apt.startTime} {apt.patientName.split(' ')[0]}
                      </div>
                   ))}
                   {dayAppts.length > 3 && (
                     <div className="text-[10px] text-gray-400 pl-1">+{dayAppts.length - 3} more</div>
                   )}
                 </div>
                 <button 
                    onClick={() => { setNewApt({...newApt, startDate: day, endDate: day}); setShowAddModal(true); }}
                    className="absolute top-1 left-1 p-1 rounded-full text-gray-300 hover:text-indigo-600 hover:bg-indigo-100 opacity-0 group-hover:opacity-100 transition-all"
                 >
                    <Plus size={14} />
                 </button>
               </div>
             );
          })}
        </div>
      </div>
    );
  };

  const renderDayView = () => {
    const dayAppts = getAppointmentsForDate(selectedDate).sort((a,b) => a.startTime.localeCompare(b.startTime));
    return (
       <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
         <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
               <CalendarDays className="text-indigo-600" /> Agenda for {new Date(selectedDate).toLocaleDateString()}
            </h3>
            <button 
               onClick={() => { setNewApt({...newApt, startDate: selectedDate, endDate: selectedDate}); setShowAddModal(true); }}
               className="bg-indigo-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-indigo-700 flex items-center gap-1"
            >
               <Plus size={14} /> Add Event
            </button>
         </div>
         <div className="space-y-4">
            {dayAppts.length > 0 ? dayAppts.map(apt => (
               <div key={apt.id} className="flex gap-4 p-4 border border-gray-100 rounded-lg hover:border-indigo-200 hover:shadow-sm transition-all bg-white">
                  <div className="flex flex-col items-center justify-center w-16 bg-gray-50 rounded text-gray-600 p-2">
                     <span className="font-bold text-sm">{apt.startTime}</span>
                     <span className="text-xs text-gray-400">{apt.endTime}</span>
                  </div>
                  <div className="flex-1">
                     <div className="flex justify-between items-start">
                        <div>
                           <h4 className="font-bold text-slate-800">{apt.patientName}</h4>
                           <p className="text-sm text-indigo-600">{apt.serviceType}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs border ${getStatusColor(apt.status)}`}>{apt.status}</span>
                     </div>
                     <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><User size={12} /> {providers.find(p => p.id === apt.providerId)?.name}</span>
                        {apt.isRecurring && <span className="flex items-center gap-1 text-orange-600"><Repeat size={12} /> Recurring {apt.recurrencePattern}</span>}
                     </div>
                  </div>
                  <div className="flex flex-col gap-2 justify-center">
                      {/* FIX: Passed selectedDate to onUpdateStatus */}
                      <button onClick={() => onUpdateStatus(apt.id, 'Seen', selectedDate)} className="p-1.5 text-green-600 bg-green-50 rounded hover:bg-green-100"><CheckCircle2 size={16}/></button>
                      <button onClick={() => onNavigateToNotes(apt)} className="p-1.5 text-indigo-600 bg-indigo-50 rounded hover:bg-indigo-100"><FileText size={16}/></button>
                      {onStartTelehealth && <button onClick={() => onStartTelehealth(apt)} className="p-1.5 text-blue-600 bg-blue-50 rounded hover:bg-blue-100"><Video size={16}/></button>}
                  </div>
               </div>
            )) : (
               <div className="text-center py-12 text-gray-400">No appointments scheduled for this day.</div>
            )}
         </div>
       </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-white p-1 rounded-lg border border-gray-300 shadow-sm flex items-center">
            <button className="p-1.5 hover:bg-gray-100 rounded-md" onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() - 7); setSelectedDate(d.toISOString().split('T')[0]); }}><ChevronLeft size={20}/></button>
            <span className="px-4 font-semibold text-slate-700 flex items-center gap-2 min-w-[180px] justify-center"><CalendarIcon size={16} className="text-indigo-500"/>{new Date(selectedDate).toLocaleDateString()}</span>
            <button className="p-1.5 hover:bg-gray-100 rounded-md" onClick={() => { const d = new Date(selectedDate); d.setDate(d.getDate() + 7); setSelectedDate(d.toISOString().split('T')[0]); }}><ChevronRight size={20}/></button>
          </div>
          <div className="flex bg-gray-200 p-1 rounded-lg">
             <button onClick={() => setCurrentView('day')} className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${currentView === 'day' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Day</button>
             <button onClick={() => setCurrentView('week')} className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${currentView === 'week' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Week</button>
             <button onClick={() => setCurrentView('month')} className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${currentView === 'month' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Month</button>
          </div>
        </div>
        <div className="flex gap-2">
           <button onClick={() => setShowSettingsModal(true)} className="p-2 bg-white border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-indigo-600"><Settings size={18} /></button>
           <button onClick={() => setShowTypesModal(true)} className="p-2 bg-white border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-indigo-600" title="Manage Event Types"><List size={18} /></button>
           <button onClick={() => setShowAddModal(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-sm hover:bg-indigo-700 flex items-center gap-2 font-medium"><Plus size={18} /> Add Event</button>
        </div>
      </div>

      {currentView === 'week' && renderWeekView()}
      {currentView === 'month' && renderMonthView()}
      {currentView === 'day' && renderDayView()}

      {/* Edit Modal */}
      {editingInstance && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in">
                <div className="flex justify-between items-start mb-4">
                   <div><h3 className="text-xl font-bold text-slate-800">Edit Appointment</h3><p className="text-sm text-gray-500">{new Date(editingInstance.date).toLocaleDateString()}</p></div>
                   <button onClick={() => setEditingInstance(null)} className="text-gray-400 hover:text-gray-600"><XCircle size={20}/></button>
                </div>
                {editingInstance.apt.status === 'Notes Added' ? (
                   <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 mb-4 flex items-start gap-3">
                      <Lock className="text-indigo-600 mt-0.5" size={18} />
                      <div><p className="text-sm font-bold text-indigo-900">Locked</p><p className="text-xs text-indigo-700">Notes added. Cannot edit.</p></div>
                   </div>
                ) : (
                   <div className="space-y-4">
                      <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label><select className={inputClass} value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value as any})}><option value="Scheduled">Scheduled</option><option value="Arrived">Arrived</option><option value="Seen">Seen</option><option value="No Show">No Show</option><option value="Cancelled">Cancelled</option></select></div>
                      <div className="grid grid-cols-2 gap-4">
                         <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Start</label><input type="time" className={inputClass} value={editForm.startTime} onChange={e => setEditForm({...editForm, startTime: e.target.value})} /></div>
                         <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">End</label><input type="time" className={inputClass} value={editForm.endTime} onChange={e => setEditForm({...editForm, endTime: e.target.value})} /></div>
                      </div>
                      {editingInstance.apt.isRecurring && <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded border border-amber-100"><AlertTriangle size={12} className="inline mr-1" />Editing this instance will detach it from the series.</div>}
                   </div>
                )}
                <div className="mt-6 flex justify-end gap-2">
                   {editingInstance.apt.status !== 'Notes Added' && <button onClick={handleSaveChanges} className="px-4 py-2 bg-indigo-600 text-white rounded font-medium">Save Changes</button>}
                   <button onClick={() => setEditingInstance(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded">Close</button>
                </div>
            </div>
         </div>
      )}

      {/* Add Modal - Existing Code */}
      {showAddModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
               <h3 className="text-lg font-bold text-slate-800 mb-4">New Appointment</h3>
               <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                     <div><label className="text-xs font-bold text-gray-500">Date</label><input type="date" className={inputClass} value={newApt.startDate} onChange={e => setNewApt({...newApt, startDate: e.target.value, endDate: e.target.value})} /></div>
                     <div className="grid grid-cols-2 gap-2">
                        <div><label className="text-xs font-bold text-gray-500">Start</label><input type="time" className={inputClass} value={newApt.startTime} onChange={e => setNewApt({...newApt, startTime: e.target.value})} /></div>
                        <div><label className="text-xs font-bold text-gray-500">End</label><input type="time" className={inputClass} value={newApt.endTime} onChange={e => setNewApt({...newApt, endTime: e.target.value})} /></div>
                     </div>
                  </div>
                  <div><label className="text-xs font-bold text-gray-500">Patient</label><select className={inputClass} onChange={e => setNewApt({...newApt, patientId: e.target.value})}><option value="">Select...</option>{patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select></div>
                  <div><label className="text-xs font-bold text-gray-500">Provider</label><select className={inputClass} onChange={e => setNewApt({...newApt, providerId: e.target.value})}><option value="">Select...</option>{providers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
                  <div className="border-t border-gray-100 pt-4">
                     <div className="flex items-center gap-2 mb-4"><input type="checkbox" id="rec" checked={newApt.isRecurring} onChange={e => setNewApt({...newApt, isRecurring: e.target.checked})} /><label htmlFor="rec" className="text-sm font-medium text-slate-700">Recurring Appointment</label></div>
                     {newApt.isRecurring && (
                       <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 space-y-3">
                          <div>
                             <label className="block text-xs font-bold text-indigo-800 uppercase mb-1">Frequency</label>
                             <select className={inputClass} value={newApt.recurrencePattern} onChange={e => setNewApt({...newApt, recurrencePattern: e.target.value as any})}>
                                <option value="Weekly">Weekly</option>
                                <option value="Daily">Daily</option>
                                <option value="Monthly">Monthly</option>
                                <option value="Custom">Custom Days</option>
                             </select>
                          </div>
                          {newApt.recurrencePattern === 'Custom' && renderCustomDatePicker()}
                          {newApt.recurrencePattern !== 'Custom' && <div><label className="block text-xs font-bold text-indigo-800 uppercase mb-1">End Date</label><input type="date" className={inputClass} onChange={e => setNewApt({...newApt, recurrenceEndDate: e.target.value})} /></div>}
                       </div>
                     )}
                  </div>
               </div>
               <div className="mt-6 flex justify-end gap-2"><button onClick={() => setShowAddModal(false)} className="px-3 py-2 text-gray-600 bg-gray-100 rounded">Cancel</button><button onClick={handleSave} className="px-3 py-2 bg-indigo-600 text-white rounded">Schedule</button></div>
            </div>
         </div>
      )}
      
      {/* Settings/Types Modals (Same as before) */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Settings2 size={18}/> Calendar Settings</h3>
              <div className="space-y-4">
                 <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Start Hour</label><input type="number" className={inputClass} value={settings.startHour} onChange={e => setSettings({...settings, startHour: Number(e.target.value)})} /></div>
                 <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">End Hour</label><input type="number" className={inputClass} value={settings.endHour} onChange={e => setSettings({...settings, endHour: Number(e.target.value)})} /></div>
                 <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-700">Allow Overlap</span><input type="checkbox" checked={settings.allowOverlap} onChange={e => setSettings({...settings, allowOverlap: e.target.checked})} /></div>
              </div>
              <div className="mt-6 flex justify-end"><button onClick={() => setShowSettingsModal(false)} className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm">Close</button></div>
           </div>
        </div>
      )}
      
      {showTypesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><List size={18}/> Manage Event Types</h3>
              <div className="flex gap-2 mb-4"><input className={inputClass} placeholder="New Type..." value={newEventType} onChange={e => setNewEventType(e.target.value)} /><button onClick={addEventType} className="bg-green-600 text-white px-3 rounded-lg hover:bg-green-700"><Plus size={20}/></button></div>
              <div className="max-h-[300px] overflow-y-auto space-y-2">{eventTypes.map(type => (<div key={type} className="flex justify-between items-center p-3 bg-gray-50 border border-gray-200 rounded-lg"><span className="text-sm font-medium text-slate-700">{type}</span><button onClick={() => deleteEventType(type)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={16}/></button></div>))}</div>
              <div className="mt-6 flex justify-end"><button onClick={() => setShowTypesModal(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md text-sm hover:bg-gray-300">Close</button></div>
           </div>
        </div>
      )}
    </div>
  );
};

export default CalendarModule;