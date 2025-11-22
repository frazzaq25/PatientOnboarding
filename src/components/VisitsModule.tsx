import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Visit, VisitStatus, CptCode, BilledCpt } from '../types';
import { Calendar, Filter, Lock, CheckCircle, Search, User, ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown, X, FileText, ChevronDown, Bookmark, Plus, Trash, Edit, Save, Briefcase } from 'lucide-react';
import { useToast } from './ToastSystem';

interface VisitsModuleProps {
  visits: Visit[];
  cptCodes: CptCode[]; 
  onLockVisit: (visitId: string) => void;
  onQuickViewPatient?: (patientId: string) => void;
  onUpdateVisit: (visit: Visit) => void; 
}

type SortField = 'dateOfService' | 'patientName' | 'providerName' | 'totalCharges' | 'status';
type SortDirection = 'asc' | 'desc';
type SearchField = 'All' | 'Patient' | 'Provider' | 'Status' | 'Codes';

interface SearchTag {
  id: string;
  type: 'Client' | 'Provider';
  label: string;
  value: string; 
}

interface FilterState {
  status: string[];
  patient: string;
  provider: string;
  codes: string; 
  minCharges: string;
  maxCharges: string;
}

// --- COMPACT DATE RANGE PICKER (Reused) ---
interface DateRange { start: string; end: string; }

const DateRangePicker: React.FC<{ value: DateRange; onChange: (range: DateRange) => void; }> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempRange, setTempRange] = useState<DateRange>(value);
  const [activePreset, setActivePreset] = useState<string>('Custom Range');
  const [currentMonth, setCurrentMonth] = useState(new Date()); 
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => { if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDaysInMonth = (year: number, month: number) => { const date = new Date(year, month, 1); const days = []; while (date.getMonth() === month) { days.push(new Date(date)); date.setDate(date.getDate() + 1); } return days; };
  const handleDayClick = (date: Date) => { const dateStr = date.toISOString().split('T')[0]; if (!tempRange.start || (tempRange.start && tempRange.end)) setTempRange({ start: dateStr, end: '' }); else if (date < new Date(tempRange.start)) setTempRange({ start: dateStr, end: tempRange.start }); else setTempRange({ ...tempRange, end: dateStr }); setActivePreset('Custom Range'); };
  const isDaySelected = (date: Date) => { const d = date.toISOString().split('T')[0]; return d === tempRange.start || d === tempRange.end; };
  const isDayInRange = (date: Date) => { if (!tempRange.start || !tempRange.end) return false; const d = date.toISOString().split('T')[0]; return d > tempRange.start && d < tempRange.end; };

  const renderCalendar = (monthOffset: number) => {
      const viewDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + monthOffset, 1);
      const days = getDaysInMonth(viewDate.getFullYear(), viewDate.getMonth());
      const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
      return (
          <div className="w-56"> 
              <div className="flex justify-between items-center mb-2 px-1">
                  {monthOffset === 0 && <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))} className="p-0.5 hover:bg-indigo-50 text-indigo-600 rounded"><ChevronLeft size={14}/></button>}
                  <span className="text-xs font-bold text-slate-800">{viewDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                  {monthOffset === 1 && <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))} className="p-0.5 hover:bg-indigo-50 text-indigo-600 rounded"><ChevronRight size={14}/></button>}
                  {monthOffset === 0 && <div className="w-4"></div>} {monthOffset === 1 && <div className="w-4"></div>}
              </div>
              <div className="grid grid-cols-7 gap-0.5 text-center text-[9px] font-bold text-indigo-300 mb-1">{['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <div key={d}>{d}</div>)}</div>
              <div className="grid grid-cols-7 gap-0.5 text-center text-[10px]">{Array.from({length: firstDay}).map((_, i) => <div key={`empty-${i}`} />)}{days.map(day => (<button key={day.toISOString()} onClick={() => handleDayClick(day)} className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${isDaySelected(day) ? 'bg-indigo-600 text-white shadow-sm' : ''} ${isDayInRange(day) ? 'bg-indigo-50 text-indigo-800 rounded-none' : ''} ${!isDaySelected(day) && !isDayInRange(day) ? 'hover:bg-gray-100 text-slate-700' : ''}`}>{day.getDate()}</button>))}</div>
          </div>
      );
  };

  const presets = [ { label: 'Today', getValue: () => { const d = new Date().toISOString().split('T')[0]; return { start: d, end: d }; } }, { label: 'Last 7 Days', getValue: () => { const end = new Date(); const start = new Date(); start.setDate(start.getDate() - 6); return { start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] }; } }, { label: 'This Month', getValue: () => { const now = new Date(); const start = new Date(now.getFullYear(), now.getMonth(), 1); const end = new Date(now.getFullYear(), now.getMonth() + 1, 0); return { start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] }; } } ];
  const handlePresetClick = (preset: typeof presets[0]) => { setTempRange(preset.getValue()); setActivePreset(preset.label); if(preset.getValue().start) setCurrentMonth(new Date(preset.getValue().start)); };
  const handleApply = () => { onChange(tempRange); setIsOpen(false); };
  const formatDateDisplay = (dateStr: string) => { if (!dateStr) return ''; const date = new Date(dateStr); return date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' }); };

  return (
    <div className="relative" ref={wrapperRef}>
      <button onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs hover:bg-gray-50 text-slate-700 min-w-[200px] justify-between shadow-sm h-[38px]">
        <div className="flex items-center gap-2"><Calendar size={14} className="text-indigo-500" /><span className="truncate font-medium">{value.start ? `${formatDateDisplay(value.start)} - ${formatDateDisplay(value.end)}` : 'Date Range'}</span></div><ChevronDown size={12} className="text-gray-400" />
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 z-50 flex flex-col md:flex-row w-[720px] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="w-36 bg-slate-50 border-r border-gray-200 p-2 flex-shrink-0 space-y-1">{presets.map((p) => (<button key={p.label} onClick={() => handlePresetClick(p)} className={`w-full text-left px-2 py-1.5 text-[10px] font-bold rounded-md transition-colors ${activePreset === p.label ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}>{p.label}</button>))} <button onClick={() => setActivePreset('Custom Range')} className={`w-full text-left px-2 py-1.5 text-[10px] font-bold rounded-md transition-colors ${activePreset === 'Custom Range' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}>Custom Range</button></div>
          <div className="flex-1 p-3">
             <div className="flex items-center gap-2 mb-3 bg-indigo-50 p-2 rounded border border-indigo-100">
                <div className="flex-1"><label className="block text-[9px] font-bold text-indigo-400 uppercase mb-0.5">From</label><input type="date" className="w-full p-1 text-xs border border-indigo-200 rounded bg-white font-medium text-indigo-900 focus:ring-1 focus:ring-indigo-500 outline-none" value={tempRange.start} onChange={(e) => { setTempRange({ ...tempRange, start: e.target.value }); setActivePreset('Custom Range'); }} /></div>
                <div className="text-indigo-300">-</div>
                <div className="flex-1"><label className="block text-[9px] font-bold text-indigo-400 uppercase mb-0.5">To</label><input type="date" className="w-full p-1 text-xs border border-indigo-200 rounded bg-white font-medium text-indigo-900 focus:ring-1 focus:ring-indigo-500 outline-none" value={tempRange.end} onChange={(e) => { setTempRange({ ...tempRange, end: e.target.value }); setActivePreset('Custom Range'); }} /></div>
             </div>
             <div className="flex gap-4 mb-2 px-1 justify-center">{renderCalendar(0)}<div className="hidden md:block border-l border-slate-100 pl-4">{renderCalendar(1)}</div></div>
             <div className="flex justify-end gap-2 border-t border-slate-100 pt-2"><button onClick={() => setIsOpen(false)} className="px-3 py-1.5 text-[10px] font-bold text-slate-500 hover:bg-slate-100 rounded transition-colors">CANCEL</button><button onClick={handleApply} className="px-4 py-1.5 text-[10px] font-bold bg-indigo-600 text-white rounded shadow-md hover:bg-indigo-700 transition-transform transform hover:scale-105">APPLY</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

const VisitsModule: React.FC<VisitsModuleProps> = ({ visits, cptCodes, onLockVisit, onQuickViewPatient, onUpdateVisit }) => {
  const { addToast } = useToast();
  
  // --- STATE ---
  const [selectedVisitIds, setSelectedVisitIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>('dateOfService');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Filters
  const [dateRange, setDateRange] = useState<DateRange>({ start: '', end: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState<SearchField>('All');
  
  const [filters, setFilters] = useState<FilterState>({
      status: [],
      patient: '',
      provider: '',
      codes: '',
      minCharges: '',
      maxCharges: ''
  });

  const [activeFilterDropdown, setActiveFilterDropdown] = useState<string | null>(null);
  const [savedFilters, setSavedFilters] = useState<{id: string, name: string, filters: any}[]>([]);
  const [showSavedFilters, setShowSavedFilters] = useState(false);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [searchTags, setSearchTags] = useState<SearchTag[]>([]);

  // Edit Modal State
  const [editingVisit, setEditingVisit] = useState<Visit | null>(null);
  const [editFormCodes, setEditFormCodes] = useState<BilledCpt[]>([]);
  const [editFormStatus, setEditFormStatus] = useState<VisitStatus>('Pending'); 
  const [editFormDate, setEditFormDate] = useState('');
  const [editFormTimeStart, setEditFormTimeStart] = useState('');
  const [editFormTimeEnd, setEditFormTimeEnd] = useState('');
  const [codeToAdd, setCodeToAdd] = useState<string>('');
  
  // Pagination
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Load Saved Filters
  useEffect(() => {
      const saved = localStorage.getItem('tf_visit_savedFilters');
      if (saved) {
          try { setSavedFilters(JSON.parse(saved)); } catch (e) { console.error("Failed to load filters", e); }
      }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => { if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setActiveFilterDropdown(null); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // --- FILTER LOGIC ---
  const processedVisits = useMemo(() => {
      let data = visits;

      // 1. Date Range
      if (dateRange.start || dateRange.end) {
          data = data.filter(v => {
             const d = v.dateOfService;
             return (!dateRange.start || d >= dateRange.start) && (!dateRange.end || d <= dateRange.end);
          });
      }
      
      // 2. Search Tags
      if (searchTags.length > 0) {
          data = data.filter(v => {
              return searchTags.every(tag => {
                  if (tag.type === 'Client') return v.patientId === tag.value;
                  if (tag.type === 'Provider') return v.providerId === tag.value;
                  return true;
              });
          });
      }

      // 3. Global Search
      if (searchQuery) {
          const lowerQuery = searchQuery.toLowerCase();
          data = data.filter(v => {
             const matchPatient = v.patientName.toLowerCase().includes(lowerQuery);
             const matchProvider = v.providerName.toLowerCase().includes(lowerQuery);
             const matchStatus = v.status.toLowerCase().includes(lowerQuery);
             const matchCode = v.cptCodes.some(c => c.code.toLowerCase().includes(lowerQuery));

             if (searchField === 'All') return matchPatient || matchProvider || matchStatus || matchCode;
             if (searchField === 'Patient') return matchPatient;
             if (searchField === 'Provider') return matchProvider;
             if (searchField === 'Status') return matchStatus;
             if (searchField === 'Codes') return matchCode;
             return false;
          });
      }

      // 4. Column Filters
      data = data.filter(v => {
          if (filters.status.length > 0 && !filters.status.includes(v.status)) return false;
          if (filters.patient && !v.patientName.toLowerCase().includes(filters.patient.toLowerCase())) return false;
          if (filters.provider && !v.providerName.toLowerCase().includes(filters.provider.toLowerCase())) return false;
          if (filters.codes && !v.cptCodes.some(c => c.code.toLowerCase().includes(filters.codes.toLowerCase()))) return false;
          if (filters.minCharges && v.totalCharges < Number(filters.minCharges)) return false;
          if (filters.maxCharges && v.totalCharges > Number(filters.maxCharges)) return false;
          return true;
      });

      // 5. Sort
      data.sort((a, b) => {
          let valA: any = a[sortField];
          let valB: any = b[sortField];
          if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
          if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
          return 0;
      });

      return data;
  }, [visits, dateRange, searchQuery, searchField, searchTags, filters, sortField, sortDirection]);

  const paginatedData = useMemo(() => {
      const startIndex = (currentPage - 1) * rowsPerPage;
      return processedVisits.slice(startIndex, startIndex + rowsPerPage);
  }, [processedVisits, currentPage, rowsPerPage]);

  // --- HANDLERS ---
  const handleSort = (field: SortField) => { if (sortField === field) { setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc'); } else { setSortField(field); setSortDirection('desc'); } };
  const SortIcon = ({ field }: { field: SortField }) => { if (sortField !== field) return <ArrowUpDown size={12} className="text-gray-300 ml-1 opacity-0 group-hover:opacity-100" />; return sortDirection === 'asc' ? <ArrowUp size={12} className="text-indigo-600 ml-1" /> : <ArrowDown size={12} className="text-indigo-600 ml-1" />; };
  
  const addStatusFilter = (status: string) => {
      if (filters.status.includes(status)) setFilters({...filters, status: filters.status.filter(s => s !== status)});
      else setFilters({...filters, status: [...filters.status, status]});
  };

  const handleSaveFilter = () => {
      const name = prompt("Enter name for this view:");
      if (name) {
         const newFilters = [...savedFilters, { id: Date.now().toString(), name, filters: { dateRange, searchQuery, searchField, searchTags, filters } }];
         setSavedFilters(newFilters);
         localStorage.setItem('tf_visit_savedFilters', JSON.stringify(newFilters));
         addToast("Filter View Saved", 'success');
      }
  };
  const handleLoadFilter = (f: any) => {
      setDateRange(f.filters.dateRange); setSearchQuery(f.filters.searchQuery); setSearchField(f.filters.searchField); 
      setSearchTags(f.filters.searchTags || []); setFilters(f.filters.filters); setShowSavedFilters(false);
      addToast(`Loaded: ${f.name}`, 'info');
  };
  const handleDeleteFilter = (id: string) => {
      const newFilters = savedFilters.filter(f => f.id !== id);
      setSavedFilters(newFilters);
      localStorage.setItem('tf_visit_savedFilters', JSON.stringify(newFilters));
  };

  const handleToggleSelect = (id: string) => {
    if(selectedVisitIds.includes(id)) setSelectedVisitIds(selectedVisitIds.filter(v => v !== id));
    else setSelectedVisitIds([...selectedVisitIds, id]);
  };
  const handleBulkLock = () => { selectedVisitIds.forEach(id => onLockVisit(id)); setSelectedVisitIds([]); addToast(`Locked ${selectedVisitIds.length} visits`, 'success'); };

  const removeFilterChip = (type: keyof FilterState, value?: string) => {
      if (type === 'status' && value) setFilters({...filters, status: filters.status.filter(s => s !== value)});
      else setFilters({...filters, [type]: ''});
  };
  const removeTag = (tagId: string) => { setSearchTags(searchTags.filter(t => t.id !== tagId)); };

  // --- EDIT HANDLERS ---
  const handleOpenEdit = (visit: Visit) => { 
      setEditingVisit(visit); 
      setEditFormCodes(visit.cptCodes.map(c => ({...c}))); 
      setEditFormStatus(visit.status); // Load existing status
      setEditFormDate(visit.dateOfService);
      setEditFormTimeStart(visit.startTime || '');
      setEditFormTimeEnd(visit.endTime || '');
      setCodeToAdd(''); 
  };
  const handleAddCodeToEdit = (code: string) => { 
      const config = cptCodes.find(c => c.code === code); 
      const rate = config ? config.defaultBilledAmount : 0;
      setEditFormCodes([...editFormCodes, { code, units: 1, rate }]); 
      setCodeToAdd(''); 
  };
  const handleRemoveCodeFromEdit = (index: number) => { const newCodes = [...editFormCodes]; newCodes.splice(index, 1); setEditFormCodes(newCodes); };
  const handleUpdateCodeInEdit = (index: number, field: keyof BilledCpt, value: number) => { const newCodes = [...editFormCodes]; newCodes[index] = { ...newCodes[index], [field]: value }; setEditFormCodes(newCodes); };
  
  const currentEditTotal = useMemo(() => {
     return editFormCodes.reduce((acc, c) => acc + (c.rate * c.units), 0);
  }, [editFormCodes]);

  const handleSaveEdit = () => {
      if (editingVisit) {
          const updatedVisit: Visit = { 
              ...editingVisit, 
              dateOfService: editFormDate,
              startTime: editFormTimeStart,
              endTime: editFormTimeEnd,
              cptCodes: editFormCodes,
              totalCharges: currentEditTotal,
              status: editFormStatus // Save Status change
          };
          onUpdateVisit(updatedVisit);
          setEditingVisit(null);
          addToast("Visit updated", 'success');
      }
  };

  // --- COMPONENTS ---
  const FilterDropdown = ({ column }: { column: string }) => {
      if (activeFilterDropdown !== column) return null;
      return (
          <div ref={dropdownRef} className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 min-w-[200px] p-3 animate-in fade-in zoom-in-95">
              <div className="text-[10px] font-bold text-gray-400 uppercase mb-2">Filter by {column}</div>
              {column === 'Status' && <div className="space-y-1 max-h-40 overflow-y-auto">{['Pending', 'Locked', 'Billed'].map(st => (<label key={st} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer hover:bg-gray-50 p-1 rounded"><input type="checkbox" className="rounded text-indigo-600" checked={filters.status.includes(st)} onChange={() => addStatusFilter(st)} />{st === 'Locked' ? 'Locked (Ready)' : st}</label>))}</div>}
              {column === 'Client' && <input autoFocus className="w-full p-1.5 text-xs border rounded focus:ring-1 focus:ring-indigo-500" placeholder="Search Name..." value={filters.patient} onChange={e => setFilters({...filters, patient: e.target.value})} />}
              {column === 'Provider' && <input autoFocus className="w-full p-1.5 text-xs border rounded focus:ring-1 focus:ring-indigo-500" placeholder="Search Provider..." value={filters.provider} onChange={e => setFilters({...filters, provider: e.target.value})} />}
              {column === 'Codes' && <input autoFocus className="w-full p-1.5 text-xs border rounded focus:ring-1 focus:ring-indigo-500" placeholder="CPT Code..." value={filters.codes} onChange={e => setFilters({...filters, codes: e.target.value})} />}
              {column === 'Charges' && <div className="flex gap-2"><input type="number" className="w-1/2 p-1.5 text-xs border rounded" placeholder="Min" value={filters.minCharges} onChange={e => setFilters({...filters, minCharges: e.target.value})} /><input type="number" className="w-1/2 p-1.5 text-xs border rounded" placeholder="Max" value={filters.maxCharges} onChange={e => setFilters({...filters, maxCharges: e.target.value})} /></div>}
              <div className="mt-2 pt-2 border-t border-gray-100 flex justify-end"><button onClick={() => setActiveFilterDropdown(null)} className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 uppercase">Close</button></div>
          </div>
      );
  };

  const HeaderCell = ({ label, field, filterType }: { label: string, field?: SortField, filterType?: string }) => (
      <th className="p-3 relative group">
          <div className="flex items-center gap-1">
             <span className={`cursor-pointer hover:text-indigo-600 transition-colors ${field ? '' : 'cursor-default'}`} onClick={() => field && handleSort(field)}>{label}</span>
             {field && <SortIcon field={field} />}
             {filterType && <button onClick={(e) => { e.stopPropagation(); setActiveFilterDropdown(activeFilterDropdown === filterType ? null : filterType); }} className={`p-1 rounded hover:bg-gray-200 ${activeFilterDropdown === filterType || (filterType === 'Client' && filters.patient) || (filterType === 'Provider' && filters.provider) || (filterType === 'Status' && filters.status.length > 0) || (filterType === 'Codes' && filters.codes) ? 'text-indigo-600 bg-indigo-50' : 'text-gray-300 hover:text-gray-600'}`}><Filter size={12} fill="currentColor" /></button>}
          </div>
          {filterType && <FilterDropdown column={filterType} />}
      </th>
  );

  const getStatusBadge = (status: VisitStatus) => {
    switch(status) {
      case 'Pending': return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-[10px] font-bold border border-yellow-200 uppercase">Pending Review</span>;
      case 'Locked': return <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-[10px] font-bold border border-indigo-200 uppercase">Locked</span>;
      case 'Billed': return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-[10px] font-bold border border-green-200 uppercase">Claim Sent</span>;
      case 'Paid': return <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold border border-emerald-200 uppercase">Paid</span>;
      default: return <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{status}</span>;
    }
  };
  
  const inputClass = "w-full p-2 border border-gray-300 rounded text-sm bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500";
  const searchOptions: SearchField[] = ['All', 'Patient', 'Provider', 'Status', 'Codes'];

  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div><h1 className="text-2xl font-bold text-slate-800">Visits Management</h1><p className="text-sm text-gray-500">Review clinical sessions and prepare for billing.</p></div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[600px] flex flex-col">
        {/* Top Toolbar (Unified) */}
        <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex flex-col lg:flex-row gap-3 items-center">
                  <DateRangePicker value={dateRange} onChange={setDateRange} />
                  <div className="flex-1 w-full">
                     <div className="flex items-center gap-0 border border-gray-300 rounded-lg overflow-visible shadow-sm bg-white relative px-1">
                         <div className="relative bg-gray-50 border-r border-gray-300">
                             <select className="appearance-none bg-transparent py-2 pl-3 pr-8 text-xs font-bold text-gray-600 uppercase focus:outline-none cursor-pointer hover:bg-gray-100 h-[38px]" value={searchField} onChange={e => setSearchField(e.target.value as SearchField)}>
                                 {searchOptions.map(o => <option key={o} value={o}>{o}</option>)}
                             </select>
                             <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                         </div>
                         {searchTags.map(tag => (<span key={tag.id} className="flex items-center gap-1 bg-gray-200 text-slate-700 px-2 py-1 rounded text-[10px] font-bold uppercase whitespace-nowrap mr-1 my-1">{tag.label}<button onClick={() => removeTag(tag.id)} className="hover:text-red-500"><X size={10}/></button></span>))}
                         <div className="flex-1 relative">
                             <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"/>
                             <input className={`w-full py-2 ${searchTags.length === 0 ? 'pl-8' : 'pl-2'} pr-4 text-sm text-gray-700 placeholder-gray-400 focus:outline-none h-[38px]`} placeholder={searchTags.length > 0 ? "" : `Search...`} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                         </div>
                         {searchQuery && <button onClick={() => setSearchQuery('')} className="px-2 text-gray-400 hover:text-gray-600"><X size={14}/></button>}
                     </div>
                  </div>
                  <div className="relative flex items-center gap-2">
                      <button onClick={() => setShowSavedFilters(!showSavedFilters)} className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-bold text-indigo-600 hover:bg-indigo-50 shadow-sm h-[38px]"><Bookmark size={14}/> Saved Views <ChevronDown size={12}/></button>
                      {showSavedFilters && (<div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50 overflow-hidden animate-in fade-in zoom-in-95"><div className="p-2 border-b border-gray-100"><button onClick={handleSaveFilter} className="w-full text-left px-2 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 rounded flex items-center gap-2"><Plus size={12}/> Save Current View</button></div><div className="max-h-48 overflow-y-auto">{savedFilters.length === 0 && <div className="p-3 text-xs text-gray-400 text-center italic">No saved filters</div>}{savedFilters.map(f => (<div key={f.id} className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 group"><button onClick={() => handleLoadFilter(f)} className="text-xs font-medium text-gray-700 truncate flex-1 text-left">{f.name}</button><button onClick={() => handleDeleteFilter(f.id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"><Trash size={12}/></button></div>))}</div><div className="p-2 border-t border-gray-100"><button onClick={() => { setDateRange({start:'', end:''}); setSearchQuery(''); setFilters({status:[], patient:'', provider:'', codes:'', minCharges:'', maxCharges:''}); setShowSavedFilters(false); }} className="w-full text-center text-xs text-gray-500 hover:text-gray-800 py-1">Clear All Filters</button></div></div>)}
                  </div>
             </div>
             <div className="flex flex-wrap gap-2 mt-3 min-h-[24px]">
                {dateRange.start && <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">Date: {dateRange.start} - {dateRange.end} <button onClick={() => setDateRange({start:'', end:''})}><X size={10}/></button></span>}
                {filters.patient && <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">Client: {filters.patient} <button onClick={() => setFilters({...filters, patient:''})}><X size={10}/></button></span>}
                {filters.provider && <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">Provider: {filters.provider} <button onClick={() => setFilters({...filters, provider:''})}><X size={10}/></button></span>}
                {filters.codes && <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">Code: {filters.codes} <button onClick={() => setFilters({...filters, codes:''})}><X size={10}/></button></span>}
                {filters.status.map(s => <span key={s} className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">Status: {s} <button onClick={() => addStatusFilter(s)}><X size={10}/></button></span>)}
                {(dateRange.start || filters.patient || filters.provider || filters.codes || filters.status.length > 0) && <button onClick={() => { setFilters({status:[], patient:'', provider:'', codes:'', minCharges:'', maxCharges:''}); setDateRange({start:'', end:''}); }} className="text-[10px] text-gray-400 hover:underline">Clear All</button>}
             </div>
        </div>

        <div className="p-6">
            <div className="flex justify-between items-center mb-4">
                <div className="text-xs font-bold text-gray-500">{processedVisits.length} ENTRIES FOUND</div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-2 h-[30px]">
                        <span className="text-[10px] font-bold text-gray-500 uppercase">Rows:</span>
                        <select className="text-xs font-bold text-slate-700 bg-transparent outline-none cursor-pointer" value={rowsPerPage} onChange={e => { setRowsPerPage(Number(e.target.value)); setCurrentPage(1); }}>{[25, 50, 100, 250, 500, 750, 1000].map(n => <option key={n} value={n}>{n}</option>)}</select>
                    </div>
                    <div className="flex gap-1">
                        <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)} className="p-1 border rounded hover:bg-gray-50 disabled:opacity-50"><ChevronLeft size={14}/></button>
                        <button disabled={currentPage * rowsPerPage >= processedVisits.length} onClick={() => setCurrentPage(currentPage + 1)} className="p-1 border rounded hover:bg-gray-50 disabled:opacity-50"><ChevronRight size={14}/></button>
                    </div>
                    {selectedVisitIds.length > 0 && <button onClick={handleBulkLock} className="bg-indigo-600 text-white px-4 py-1.5 rounded font-bold text-xs hover:bg-indigo-700 shadow-sm flex items-center gap-2"><Lock size={12} /> Lock Selected ({selectedVisitIds.length})</button>}
                </div>
            </div>

            <div className="overflow-x-auto min-h-[400px] rounded border border-gray-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 uppercase text-[10px] font-bold border-b border-gray-200">
                  <tr>
                    <th className="p-3 w-10"><input type="checkbox" onChange={(e) => { if(e.target.checked) setSelectedVisitIds(paginatedData.filter(v => v.status === 'Pending').map(v => v.id)); else setSelectedVisitIds([]); }} checked={selectedVisitIds.length > 0 && selectedVisitIds.length === paginatedData.filter(v => v.status === 'Pending').length} /></th>
                    <HeaderCell label="Status" field="status" filterType="Status" />
                    <HeaderCell label="Date" field="dateOfService" />
                    <th className="p-3">Time</th>
                    <HeaderCell label="Client" field="patientName" filterType="Client" />
                    <HeaderCell label="Provider" field="providerName" filterType="Provider" />
                    <HeaderCell label="Codes" filterType="Codes" />
                    <HeaderCell label="Charges" field="totalCharges" filterType="Charges" />
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white text-xs">
                  {paginatedData.map(visit => {
                     const time = visit.startTime ? `${visit.startTime} - ${visit.endTime}` : '09:00 AM - 10:00 AM';
                     return (
                     <tr key={visit.id} className="hover:bg-gray-50 transition-colors group">
                        <td className="p-3">{visit.status === 'Pending' ? <input type="checkbox" checked={selectedVisitIds.includes(visit.id)} onChange={() => handleToggleSelect(visit.id)} /> : <Lock size={12} className="text-gray-300"/>}</td>
                        <td className="p-3">{getStatusBadge(visit.status)}</td>
                        <td className="p-3 text-gray-600 font-medium">{new Date(visit.dateOfService).toLocaleDateString()}</td>
                        <td className="p-3 text-gray-500">{time}</td>
                        <td className="p-3">
                            <button onClick={() => onQuickViewPatient && onQuickViewPatient(visit.patientId)} className="font-bold text-indigo-700 hover:underline text-left">{visit.patientName}</button>
                            <div className="text-[9px] text-gray-400">ID: {visit.patientId}</div>
                        </td>
                        <td className="p-3 text-gray-600">{visit.providerName}</td>
                        <td className="p-3"><div className="flex flex-wrap gap-1">{visit.cptCodes.map((c, idx) => (<span key={idx} className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-mono text-slate-600" title={`${c.units} units`}>{c.code}</span>))}</div></td>
                        <td className="p-3 font-mono text-slate-700 font-bold">${visit.totalCharges.toFixed(2)}</td>
                        <td className="p-3 text-right">
                           <div className="flex justify-end gap-1">
                               {visit.status === 'Pending' && <button onClick={() => onLockVisit(visit.id)} className="p-1 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100" title="Lock"><Lock size={12}/></button>}
                               <button onClick={() => handleOpenEdit(visit)} className="p-1 text-gray-500 border border-gray-200 bg-white rounded hover:bg-gray-50 hover:text-gray-800 shadow-sm" title="Edit Visit"><Edit size={12}/></button>
                           </div>
                        </td>
                     </tr>
                  )})}
                  {paginatedData.length === 0 && <tr><td colSpan={8} className="text-center py-16 text-gray-400">No visits found.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-gray-200 flex justify-between items-center bg-gray-50 text-xs text-gray-500"><div>Showing {(currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, processedVisits.length)} of {processedVisits.length} entries</div></div>
        </div>
      </div>

      {/* EDIT MODAL */}
      {editingVisit && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 animate-in fade-in zoom-in">
                <div className="flex justify-between items-center mb-4 border-b pb-3"><div><h3 className="text-lg font-bold text-slate-800">Edit Visit</h3><p className="text-xs text-gray-500">{editingVisit.patientName}</p></div><button onClick={() => setEditingVisit(null)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button></div>
                <div className="space-y-4 mb-6 max-h-[60vh] overflow-y-auto">
                   <div className="grid grid-cols-2 gap-4">
                       <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label><select className={inputClass} value={editFormStatus} onChange={e => setEditFormStatus(e.target.value as VisitStatus)}><option value="Pending">Pending</option><option value="Locked">Locked</option></select></div>
                   </div>
                   {/* Date/Time Edit */}
                   <div className="grid grid-cols-2 gap-4">
                       <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Date</label><input type="date" className={inputClass} value={editFormDate} onChange={e => setEditFormDate(e.target.value)} /></div>
                       <div className="flex gap-2"><div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Start</label><input type="time" className={inputClass} value={editFormTimeStart} onChange={e => setEditFormTimeStart(e.target.value)} /></div><div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">End</label><input type="time" className={inputClass} value={editFormTimeEnd} onChange={e => setEditFormTimeEnd(e.target.value)} /></div></div>
                   </div>
                   {/* CPT Codes */}
                   <div className="bg-indigo-50 p-3 rounded border border-indigo-100"><label className="block text-xs font-bold text-indigo-800 mb-2 uppercase">Add CPT Code</label><select className={inputClass} value={codeToAdd} onChange={e => { if(e.target.value) handleAddCodeToEdit(e.target.value); }}><option value="">Select Code to Add...</option>{cptCodes.map(c => <option key={c.code} value={c.code}>{c.code} - {c.description}</option>)}</select></div>
                   <table className="w-full text-sm"><thead className="bg-gray-100 text-gray-600 text-xs font-bold"><tr><th className="p-2 text-left">Code</th><th className="p-2 text-center">Units</th><th className="p-2 text-right">Rate</th><th className="p-2"></th></tr></thead><tbody className="divide-y divide-gray-100">{editFormCodes.map((c, idx) => (<tr key={idx}><td className="p-2 font-mono font-medium">{c.code}</td><td className="p-2"><input type="number" className="w-16 p-1 border rounded text-center" value={c.units} onChange={e => handleUpdateCodeInEdit(idx, 'units', Number(e.target.value))} /></td><td className="p-2 text-right"><input type="number" className="w-24 p-1 border rounded text-right" value={c.rate} onChange={e => handleUpdateCodeInEdit(idx, 'rate', Number(e.target.value))} /></td><td className="p-2 text-right"><button onClick={() => handleRemoveCodeFromEdit(idx)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 size={14}/></button></td></tr>))}</tbody>
                   <tfoot>
                       <tr className="bg-gray-50 font-bold border-t border-gray-200">
                           <td colSpan={2} className="p-2 text-right text-xs uppercase text-gray-500">Total:</td>
                           <td className="p-2 text-right text-indigo-700 text-sm">{fmt(currentEditTotal)}</td>
                           <td></td>
                       </tr>
                   </tfoot>
                   </table>
                </div>
                <div className="flex justify-end gap-2 pt-3 border-t border-gray-100"><button onClick={() => setEditingVisit(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded text-sm font-medium hover:bg-gray-200">Cancel</button><button onClick={handleSaveEdit} className="px-4 py-2 bg-indigo-600 text-white rounded text-sm font-medium hover:bg-indigo-700">Save Changes</button></div>
             </div>
         </div>
      )}
    </div>
  );
};

export default VisitsModule;