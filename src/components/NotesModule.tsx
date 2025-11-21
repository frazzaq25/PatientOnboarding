
import React, { useState, useEffect } from 'react';
import { NoteTemplate, ClinicalNote, Patient, ServiceType, NoteFieldType, FieldWidth, NoteSection, CptCode, BilledCpt, Appointment } from '../types';
import { Plus, Settings, Trash2, Type, CheckSquare, List, AlignJustify, X, DollarSign, Search, Filter, Calendar, Clock, User, FileText, Edit, ArrowLeft } from 'lucide-react';

interface NotesModuleProps {
  templates: NoteTemplate[];
  notes: ClinicalNote[];
  patients: Patient[];
  cptCodes?: CptCode[];
  initialContext?: Appointment | null;
  onSaveTemplate: (template: NoteTemplate) => void;
  onUpdateTemplate: (template: NoteTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
  onSaveNote: (note: ClinicalNote) => void;
}

const NotesModule: React.FC<NotesModuleProps> = ({ 
  templates, notes, patients, cptCodes = [], initialContext, 
  onSaveTemplate, onUpdateTemplate, onDeleteTemplate, onSaveNote 
}) => {
  const [view, setView] = useState<'list' | 'templates' | 'write' | 'builder' | 'wizard'>('list');
  
  // Filter State
  const [filterPatient, setFilterPatient] = useState('');
  const [filterProvider, setFilterProvider] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterTime, setFilterTime] = useState('');

  // Note Writer State
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | undefined>(undefined);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [noteContent, setNoteContent] = useState<Record<string, any>>({});
  const [selectedCodes, setSelectedCodes] = useState<BilledCpt[]>([]);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [currentNoteId, setCurrentNoteId] = useState<string | null>(null);

  // Builder State
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [builderTemplate, setBuilderTemplate] = useState<Partial<NoteTemplate>>({
    name: '',
    serviceType: 'General',
    sections: [],
    headerText: '',
    footerText: ''
  });
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  useEffect(() => {
    if (initialContext) {
      setSelectedPatientId(initialContext.patientId);
      setSelectedAppointmentId(initialContext.id);
      setSelectedDate(initialContext.startDate);
      setSelectedTime(initialContext.startTime);
      setView('wizard');
    }
  }, [initialContext]);

  const filteredNotes = notes.filter(note => {
     const patient = patients.find(p => p.id === note.patientId);
     const patientName = patient ? `${patient.firstName} ${patient.lastName}`.toLowerCase() : '';
     const providerName = note.providerName.toLowerCase();
     const date = note.dateCreated.split('T')[0];
     return patientName.includes(filterPatient.toLowerCase()) && providerName.includes(filterProvider.toLowerCase()) && (!filterDate || date === filterDate);
  });

  // --- Helper Functions (Builder/Template) Same as before ... 
  // (Omitting repetitive builder functions for brevity, assuming they exist from previous file, just key changes below)
  const handleEditTemplate = (template: NoteTemplate) => { setEditingTemplateId(template.id); setBuilderTemplate(template); setView('builder'); };
  const handleCreateTemplate = () => { setEditingTemplateId(null); setBuilderTemplate({ name: '', serviceType: 'General', sections: [], headerText: '', footerText: '' }); setView('builder'); };
  const addSection = () => {
    const newSection: NoteSection = { id: Math.random().toString(36).substr(2, 9), title: 'New Section', fields: [] };
    setBuilderTemplate({ ...builderTemplate, sections: [...(builderTemplate.sections || []), newSection] });
    setActiveSectionId(newSection.id);
  };
  const updateSectionTitle = (sectionId: string, title: string) => {
     const sections = builderTemplate.sections?.map(s => s.id === sectionId ? {...s, title} : s);
     setBuilderTemplate({...builderTemplate, sections});
  };
  const removeSection = (sectionId: string) => {
    const sections = builderTemplate.sections?.filter(s => s.id !== sectionId);
    setBuilderTemplate({...builderTemplate, sections});
    if (activeSectionId === sectionId) setActiveSectionId(null);
  };
  const addFieldToSection = (sectionId: string, type: NoteFieldType) => {
    const newField = {
      id: Math.random().toString(36).substr(2, 9),
      label: 'New Field',
      type,
      width: '100%' as FieldWidth,
      required: false,
      options: (type === 'select' || type === 'multicheckbox') ? ['Option 1', 'Option 2'] : undefined
    };
    const sections = builderTemplate.sections?.map(s => {
      if (s.id === sectionId) return { ...s, fields: [...s.fields, newField] };
      return s;
    });
    setBuilderTemplate({ ...builderTemplate, sections });
  };
  const updateField = (sectionId: string, fieldIndex: number, key: string, value: any) => {
    const sections = builderTemplate.sections?.map(s => {
      if (s.id === sectionId) {
        const fields = [...s.fields];
        fields[fieldIndex] = { ...fields[fieldIndex], [key]: value };
        return { ...s, fields };
      }
      return s;
    });
    setBuilderTemplate({ ...builderTemplate, sections });
  };
  const removeField = (sectionId: string, fieldIndex: number) => {
    const sections = builderTemplate.sections?.map(s => {
      if (s.id === sectionId) {
        const fields = [...s.fields];
        fields.splice(fieldIndex, 1);
        return { ...s, fields };
      }
      return s;
    });
    setBuilderTemplate({ ...builderTemplate, sections });
  };
  const addOption = (sectionId: string, fieldIndex: number) => {
    const sections = builderTemplate.sections?.map(s => {
      if (s.id === sectionId) {
        const fields = [...s.fields];
        const currentOpts = fields[fieldIndex].options || [];
        fields[fieldIndex] = { ...fields[fieldIndex], options: [...currentOpts, `Option ${currentOpts.length + 1}`] };
        return { ...s, fields };
      }
      return s;
    });
    setBuilderTemplate({ ...builderTemplate, sections });
  };
  const removeOption = (sectionId: string, fieldIndex: number, optionIndex: number) => {
    const sections = builderTemplate.sections?.map(s => {
      if (s.id === sectionId) {
        const fields = [...s.fields];
        const currentOpts = [...(fields[fieldIndex].options || [])];
        currentOpts.splice(optionIndex, 1);
        fields[fieldIndex] = { ...fields[fieldIndex], options: currentOpts };
        return { ...s, fields };
      }
      return s;
    });
    setBuilderTemplate({ ...builderTemplate, sections });
  };
  const updateOption = (sectionId: string, fieldIndex: number, optionIndex: number, value: string) => {
    const sections = builderTemplate.sections?.map(s => {
      if (s.id === sectionId) {
        const fields = [...s.fields];
        const currentOpts = [...(fields[fieldIndex].options || [])];
        currentOpts[optionIndex] = value;
        fields[fieldIndex] = { ...fields[fieldIndex], options: currentOpts };
        return { ...s, fields };
      }
      return s;
    });
    setBuilderTemplate({ ...builderTemplate, sections });
  };
  const saveTemplate = () => {
    if (builderTemplate.name && builderTemplate.sections?.length) {
      const templateData: NoteTemplate = {
        id: editingTemplateId || Math.random().toString(36).substr(2, 9),
        name: builderTemplate.name,
        serviceType: builderTemplate.serviceType as ServiceType,
        sections: builderTemplate.sections,
        headerText: builderTemplate.headerText,
        footerText: builderTemplate.footerText
      };
      if (editingTemplateId) { onUpdateTemplate(templateData); } else { onSaveTemplate(templateData); }
      setView('templates');
      setEditingTemplateId(null);
      setBuilderTemplate({ name: '', serviceType: 'General', sections: [], headerText: '', footerText: '' });
    }
  };

  // --- Note Logic ---
  const handleViewNote = (note: ClinicalNote) => {
     setSelectedPatientId(note.patientId);
     setSelectedTemplateId(note.templateId);
     setSelectedDate(note.dateCreated.split('T')[0]);
     setNoteContent(note.content);
     setSelectedCodes(note.billedCodes || []);
     setCurrentNoteId(note.id);
     setIsEditingNote(true);
     setView('write');
  };

  const saveNote = () => {
    const patient = patients.find(p => p.id === selectedPatientId);
    const template = templates.find(t => t.id === selectedTemplateId);
    if (patient && template) {
      onSaveNote({
        id: currentNoteId || Math.random().toString(36).substr(2, 9),
        patientId: patient.id,
        appointmentId: selectedAppointmentId,
        templateId: template.id,
        templateName: template.name,
        dateCreated: selectedDate, 
        providerName: 'Current User', 
        content: noteContent,
        billedCodes: selectedCodes,
        isSigned: true
      });
      setView('list');
      setNoteContent({});
      setSelectedCodes([]);
      setSelectedPatientId('');
      setSelectedTemplateId('');
      setIsEditingNote(false);
      setCurrentNoteId(null);
    }
  };

  // Note Input Change Handlers (Generic)
  const handleInputChange = (key: string, value: any) => setNoteContent(prev => ({ ...prev, [key]: value }));
  
  const handleAddCode = (code: string, rate: number) => {
    if(!selectedCodes.find(c => c.code === code)) {
      setSelectedCodes([...selectedCodes, { code, units: 1, rate }]);
    }
  };
  const updateCodeUnits = (code: string, units: number) => {
    setSelectedCodes(selectedCodes.map(c => c.code === code ? { ...c, units } : c));
  };
  const removeCode = (code: string) => {
    setSelectedCodes(selectedCodes.filter(c => c.code !== code));
  };

  const inputClass = "w-full p-2 border border-gray-300 rounded text-sm bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400";
  const getWidthClass = (width: FieldWidth | undefined) => { switch(width) { case '50%': return 'w-1/2'; case '33%': return 'w-1/3'; case '25%': return 'w-1/4'; default: return 'w-full'; } };

  return (
    <div className="space-y-6">
      {/* LIST VIEW */}
      {view === 'list' && (
        <div className="space-y-6">
           <div className="flex justify-between items-center">
             <h2 className="text-2xl font-bold text-slate-800">Clinical Documentation</h2>
             <div className="flex gap-2">
               <button onClick={() => setView('templates')} className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2 shadow-sm">
                 <Settings size={16} /> Manage Templates
               </button>
               <button onClick={() => { setIsEditingNote(false); setView('wizard'); }} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 shadow-sm">
                 <Plus size={16} /> Write Note
               </button>
             </div>
           </div>
           
           {/* Advanced Filters */}
           <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                 <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Patient Name</label>
                 <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input className={inputClass.replace('p-2', 'pl-8 py-2')} placeholder="Search patient..." value={filterPatient} onChange={e => setFilterPatient(e.target.value)} />
                 </div>
              </div>
              <div>
                 <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Provider</label>
                 <div className="relative">
                    <User className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input className={inputClass.replace('p-2', 'pl-8 py-2')} placeholder="Provider name..." value={filterProvider} onChange={e => setFilterProvider(e.target.value)} />
                 </div>
              </div>
              <div>
                 <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Date of Service</label>
                 <div className="relative">
                    <Calendar className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input type="date" className={inputClass.replace('p-2', 'pl-8 py-2')} value={filterDate} onChange={e => setFilterDate(e.target.value)} />
                 </div>
              </div>
               <div>
                 <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Time</label>
                 <div className="relative">
                    <Clock className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input type="time" className={inputClass.replace('p-2', 'pl-8 py-2')} value={filterTime} onChange={e => setFilterTime(e.target.value)} />
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
             <table className="w-full text-left text-sm">
               <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Patient</th>
                    <th className="px-6 py-3">Template</th>
                    <th className="px-6 py-3">Provider</th>
                    <th className="px-6 py-3 text-center">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                  {filteredNotes.map(note => {
                    const patient = patients.find(p => p.id === note.patientId);
                    return (
                      <tr key={note.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => handleViewNote(note)}>
                        <td className="px-6 py-4">{new Date(note.dateCreated).toLocaleDateString()}</td>
                        <td className="px-6 py-4 font-medium text-slate-800">{patient?.firstName} {patient?.lastName}</td>
                        <td className="px-6 py-4 text-gray-600">{note.templateName}</td>
                        <td className="px-6 py-4 text-gray-600">{note.providerName}</td>
                        <td className="px-6 py-4 text-center"><span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium border border-green-200">Signed</span></td>
                        <td className="px-6 py-4 text-right"><button className="text-indigo-600 hover:text-indigo-900 text-xs font-medium">Edit/View</button></td>
                      </tr>
                    )
                  })}
                  {filteredNotes.length === 0 && (
                    <tr><td colSpan={6} className="text-center py-12 text-gray-400">No documentation found matching criteria.</td></tr>
                  )}
               </tbody>
             </table>
           </div>
        </div>
      )}

      {/* TEMPLATE MANAGEMENT VIEW */}
      {view === 'templates' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
             <div>
               <button onClick={() => setView('list')} className="text-gray-500 hover:text-indigo-600 flex items-center gap-1 text-sm mb-2"><ArrowLeft size={14}/> Back to Notes</button>
               <h2 className="text-2xl font-bold text-slate-800">Template Management</h2>
             </div>
             <button onClick={handleCreateTemplate} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 shadow-sm">
                <Plus size={16} /> Create New Template
             </button>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
             <table className="w-full text-left text-sm">
               <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold">
                  <tr>
                    <th className="px-6 py-3">Template Name</th>
                    <th className="px-6 py-3">Service Type</th>
                    <th className="px-6 py-3">Sections</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                  {templates.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-slate-800">{t.name}</td>
                      <td className="px-6 py-4"><span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs border border-blue-100">{t.serviceType}</span></td>
                      <td className="px-6 py-4 text-gray-500">{t.sections.length} sections</td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2">
                        <button onClick={() => handleEditTemplate(t)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded" title="Edit">
                          <Edit size={16} />
                        </button>
                        <button onClick={() => onDeleteTemplate(t.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {templates.length === 0 && (
                     <tr><td colSpan={4} className="text-center py-12 text-gray-400">No templates defined.</td></tr>
                  )}
               </tbody>
             </table>
          </div>
        </div>
      )}

      {/* NEW NOTE WIZARD */}
      {view === 'wizard' && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 animate-in fade-in zoom-in duration-200">
               <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <FileText className="text-indigo-600" />
                  Start New Clinical Note
               </h3>
               
               <div className="space-y-5">
                  <div>
                     <label className="block text-sm font-bold text-gray-700 mb-1">1. Select Patient</label>
                     <select 
                        className={inputClass} 
                        value={selectedPatientId} 
                        onChange={e => setSelectedPatientId(e.target.value)}
                        disabled={!!initialContext}
                     >
                        <option value="">Select Patient...</option>
                        {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
                     </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">2. Date of Service</label>
                        <input 
                           type="date" 
                           className={inputClass} 
                           value={selectedDate} 
                           onChange={e => setSelectedDate(e.target.value)} 
                        />
                     </div>
                     <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Time (Optional)</label>
                        <input 
                           type="time" 
                           className={inputClass} 
                           value={selectedTime} 
                           onChange={e => setSelectedTime(e.target.value)} 
                        />
                     </div>
                  </div>

                  <div>
                     <label className="block text-sm font-bold text-gray-700 mb-1">3. Select Template</label>
                     <select 
                        className={inputClass} 
                        value={selectedTemplateId} 
                        onChange={e => setSelectedTemplateId(e.target.value)}
                     >
                        <option value="">Select Template...</option>
                        {templates.map(t => <option key={t.id} value={t.id}>{t.name} ({t.serviceType})</option>)}
                     </select>
                  </div>
               </div>

               <div className="mt-8 flex justify-end gap-3">
                  <button onClick={() => setView('list')} className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                  <button 
                     onClick={() => { if (selectedPatientId && selectedTemplateId && selectedDate) setView('write'); }}
                     disabled={!selectedPatientId || !selectedDate || !selectedTemplateId}
                     className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm"
                  >
                     Start Documentation
                  </button>
               </div>
            </div>
         </div>
      )}

      {/* BUILDER VIEW */}
      {view === 'builder' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col h-[calc(100vh-150px)]">
           <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-xl">
             <h3 className="font-bold text-slate-800">{editingTemplateId ? 'Edit Template' : 'Create New Template'}</h3>
             <div className="flex gap-2">
                <button onClick={() => setView('templates')} className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-200 rounded">Cancel</button>
                <button onClick={saveTemplate} className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700">Save Template</button>
             </div>
           </div>
           <div className="flex flex-1 overflow-hidden">
              <div className="w-64 bg-gray-50 border-r border-gray-200 p-4 space-y-2 overflow-y-auto">
                 <p className="text-xs font-bold text-gray-500 uppercase mb-2">Elements</p>
                 {!activeSectionId ? (
                    <div className="text-sm text-gray-400 italic p-2 border border-dashed border-gray-300 rounded text-center">
                       Select a section to add fields
                    </div>
                 ) : (
                   <>
                     <button onClick={() => addFieldToSection(activeSectionId, 'text')} className="w-full text-left p-2 bg-white border border-gray-200 rounded hover:bg-indigo-50 flex items-center gap-2 text-sm text-slate-700"><Type size={16}/> Text Input</button>
                     <button onClick={() => addFieldToSection(activeSectionId, 'textarea')} className="w-full text-left p-2 bg-white border border-gray-200 rounded hover:bg-indigo-50 flex items-center gap-2 text-sm text-slate-700"><AlignJustify size={16}/> Text Area</button>
                     <button onClick={() => addFieldToSection(activeSectionId, 'multicheckbox')} className="w-full text-left p-2 bg-white border border-gray-200 rounded hover:bg-indigo-50 flex items-center gap-2 text-sm text-slate-700"><CheckSquare size={16}/> Multi-Checkbox</button>
                     <button onClick={() => addFieldToSection(activeSectionId, 'select')} className="w-full text-left p-2 bg-white border border-gray-200 rounded hover:bg-indigo-50 flex items-center gap-2 text-sm text-slate-700"><List size={16}/> Dropdown</button>
                   </>
                 )}
              </div>
              <div className="flex-1 p-8 overflow-y-auto bg-gray-100">
                 <div className="bg-white shadow-lg rounded-lg max-w-4xl mx-auto p-8 min-h-[500px]">
                    <div className="mb-6 grid grid-cols-2 gap-4">
                       <input 
                         className="text-2xl font-bold border-b border-gray-300 bg-white text-slate-900 focus:border-indigo-500 outline-none w-full placeholder-gray-300"
                         placeholder="Template Name"
                         value={builderTemplate.name}
                         onChange={e => setBuilderTemplate({...builderTemplate, name: e.target.value})}
                       />
                       <select 
                         className={inputClass}
                         value={builderTemplate.serviceType}
                         onChange={e => setBuilderTemplate({...builderTemplate, serviceType: e.target.value as any})}
                       >
                          <option value="General">General</option>
                          {Object.values(ServiceType).map(s => <option key={s} value={s}>{s}</option>)}
                       </select>
                    </div>
                    <div className="mb-6">
                       <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Header Content (Fixed)</label>
                       <textarea className={inputClass} rows={2} placeholder="e.g. Clinic Name..." value={builderTemplate.headerText} onChange={e => setBuilderTemplate({...builderTemplate, headerText: e.target.value})} />
                    </div>
                    <div className="space-y-6">
                       {builderTemplate.sections?.map((section) => (
                          <div key={section.id} className={`border-2 rounded-lg transition-all ${activeSectionId === section.id ? 'border-indigo-500 shadow-md bg-white' : 'border-gray-200 border-dashed hover:border-indigo-300 bg-white'}`} onClick={() => setActiveSectionId(section.id)}>
                             <div className="bg-gray-50 p-3 border-b border-gray-200 flex justify-between items-center rounded-t-lg">
                                <input className="bg-transparent font-bold text-slate-700 outline-none uppercase tracking-wide w-full" value={section.title} onChange={e => updateSectionTitle(section.id, e.target.value)} />
                                <button onClick={(e) => { e.stopPropagation(); removeSection(section.id); }} className="text-gray-400 hover:text-red-500 ml-2"><Trash2 size={16} /></button>
                             </div>
                             <div className="p-4 flex flex-wrap">
                                {section.fields.map((field, idx) => (
                                   <div key={field.id} className={`p-2 ${getWidthClass(field.width)}`}>
                                      <div className="border border-gray-200 rounded p-3 relative group bg-white">
                                         <div className="flex gap-2 mb-3 items-start">
                                            <input className="font-medium bg-transparent border-b border-gray-300 outline-none w-full text-sm text-slate-800" value={field.label} onChange={e => updateField(section.id, idx, 'label', e.target.value)} />
                                            <select className="text-xs border rounded bg-white text-slate-900 p-1" value={field.width || '100%'} onChange={e => updateField(section.id, idx, 'width', e.target.value)}><option value="100%">Full</option><option value="50%">1/2</option><option value="33%">1/3</option><option value="25%">1/4</option></select>
                                            <button onClick={(e) => { e.stopPropagation(); removeField(section.id, idx); }} className="text-gray-400 hover:text-red-500"><Trash2 size={14}/></button>
                                         </div>
                                         {(field.type === 'select' || field.type === 'multicheckbox') && (
                                            <div className="mb-3 p-2 bg-gray-50 rounded border border-gray-100">
                                               <div className="space-y-2">
                                                  {field.options?.map((opt, optIdx) => (
                                                    <div key={optIdx} className="flex items-center gap-2">
                                                      <input className="flex-1 text-xs border border-gray-300 rounded p-1 bg-white text-slate-900" value={opt} onChange={e => updateOption(section.id, idx, optIdx, e.target.value)} />
                                                      <button onClick={(e) => { e.stopPropagation(); removeOption(section.id, idx, optIdx); }} className="text-gray-400 hover:text-red-500"><X size={12} /></button>
                                                    </div>
                                                  ))}
                                               </div>
                                               <button onClick={(e) => { e.stopPropagation(); addOption(section.id, idx); }} className="mt-2 text-xs text-indigo-600 font-medium flex items-center gap-1 hover:underline"><Plus size={12} /> Add Option</button>
                                            </div>
                                         )}
                                      </div>
                                   </div>
                                ))}
                             </div>
                          </div>
                       ))}
                       <button onClick={addSection} className="w-full py-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-indigo-500 hover:text-indigo-500 flex items-center justify-center gap-2 font-medium transition-colors"><Plus size={20} /> Add New Section</button>
                    </div>
                    <div className="mt-6">
                       <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Footer Content</label>
                       <textarea className={inputClass} rows={2} value={builderTemplate.footerText} onChange={e => setBuilderTemplate({...builderTemplate, footerText: e.target.value})} />
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* WRITE VIEW (Used for Editing too) */}
      {view === 'write' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 max-w-4xl mx-auto">
           <div className="p-6 border-b border-gray-200 bg-gray-50/50 rounded-t-xl">
             <div className="flex justify-between items-center mb-4">
               <h2 className="text-xl font-bold text-slate-800">{isEditingNote ? 'Edit Clinical Note' : 'New Clinical Note'}</h2>
               <span className="text-sm bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full font-medium">{templates.find(t => t.id === selectedTemplateId)?.name}</span>
             </div>
             <div className="grid grid-cols-4 gap-6 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <div><p className="text-xs font-bold text-gray-400 uppercase mb-1">Client</p><p className="font-bold text-slate-800">{patients.find(p => p.id === selectedPatientId)?.firstName}</p></div>
                <div><p className="text-xs font-bold text-gray-400 uppercase mb-1">Date</p><p className="font-medium text-slate-800">{new Date(selectedDate).toLocaleDateString()}</p></div>
                <div><p className="text-xs font-bold text-gray-400 uppercase mb-1">Provider</p><p className="font-medium text-slate-800">Current User</p></div>
             </div>
           </div>

           <div className="p-8 min-h-[400px]">
              {templates.find(t => t.id === selectedTemplateId)?.sections.map(section => (
                <div key={section.id} className="border border-gray-200 rounded-lg overflow-hidden mb-6">
                   <div className="bg-indigo-50 px-4 py-2 border-b border-indigo-100"><h3 className="font-bold text-indigo-900 uppercase text-sm">{section.title}</h3></div>
                   <div className="p-4 flex flex-wrap">
                      {section.fields.map(field => (
                         <div key={field.id} className={`p-2 ${getWidthClass(field.width)}`}>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                            {field.type === 'text' && <input className={inputClass} value={noteContent[field.label] || ''} onChange={e => handleInputChange(field.label, e.target.value)} />}
                            {field.type === 'textarea' && <textarea className={inputClass} rows={3} value={noteContent[field.label] || ''} onChange={e => handleInputChange(field.label, e.target.value)} />}
                            {field.type === 'select' && <select className={inputClass} value={noteContent[field.label] || ''} onChange={e => handleInputChange(field.label, e.target.value)}><option value="">Select...</option>{field.options?.map(o => <option key={o} value={o}>{o}</option>)}</select>}
                         </div>
                      ))}
                   </div>
                </div>
              ))}
              
              {/* Billing Coding Section */}
              <div className="border border-emerald-200 rounded-lg overflow-hidden mt-8">
                 <div className="bg-emerald-50 px-4 py-2 border-b border-emerald-100 flex items-center gap-2">
                    <DollarSign size={16} className="text-emerald-700"/>
                    <h3 className="font-bold text-emerald-900 uppercase text-sm">Billing Codes (CPT)</h3>
                 </div>
                 <div className="p-4 bg-white">
                    <div className="flex gap-4 mb-4">
                       <select className={inputClass} onChange={e => {
                          if(e.target.value) handleAddCode(e.target.value, cptCodes.find(c => c.code === e.target.value)?.defaultBilledAmount || 0);
                       }}>
                          <option value="">Select CPT Code to Add...</option>
                          {cptCodes.map(c => <option key={c.code} value={c.code}>{c.code} - {c.description}</option>)}
                       </select>
                    </div>
                    
                    <div className="space-y-2">
                       {selectedCodes.map((c, idx) => (
                          <div key={c.code} className="flex items-center gap-4 bg-gray-50 p-2 rounded border border-gray-200">
                             <span className="font-bold text-slate-800 w-16">{c.code}</span>
                             <div className="flex items-center gap-2">
                                <label className="text-xs text-gray-500 font-bold">UNITS</label>
                                <input type="number" className="w-16 p-1 border rounded text-center bg-white text-slate-900" value={c.units} onChange={e => updateCodeUnits(c.code, Number(e.target.value))} />
                             </div>
                             <div className="flex-1 text-xs text-gray-500">Rate: ${c.rate}</div>
                             <button onClick={() => removeCode(c.code)} className="text-red-500 hover:text-red-700"><Trash2 size={14}/></button>
                          </div>
                       ))}
                       {selectedCodes.length === 0 && <p className="text-sm text-gray-400 italic">No codes selected for billing.</p>}
                    </div>
                 </div>
              </div>

           </div>
           <div className="p-6 border-t bg-gray-50 flex justify-end gap-3 rounded-b-xl">
              <button onClick={() => setView('list')} className="px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded hover:bg-gray-50">Cancel</button>
              <button onClick={saveNote} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Sign & Save</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default NotesModule;
