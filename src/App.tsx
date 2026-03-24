import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  Users, 
  Calendar, 
  LayoutDashboard, 
  Plus, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Share2, 
  Trash2, 
  Edit2, 
  X, 
  Check,
  Clock,
  UserPlus,
  AlertCircle,
  Menu,
  LogOut,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, addDays, subDays, isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';
import { it } from 'date-fns/locale';
import { 
  Team, 
  ShiftType, 
  Operator, 
  Absence, 
  Assignment, 
  AbsenceType, 
  TASKS 
} from './types';
import { INITIAL_OPERATORS } from './data';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className, 
  disabled,
  type = 'button'
}: { 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'; 
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
}) => {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
    danger: 'bg-rose-500 text-white hover:bg-rose-600 shadow-sm',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100',
    outline: 'bg-transparent border border-slate-200 text-slate-600 hover:bg-slate-50'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'px-4 py-2 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2',
        variants[variant],
        className
      )}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className, ...props }: { children: React.ReactNode; className?: string; [key: string]: any }) => (
  <div className={cn('bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden', className)} {...props}>
    {children}
  </div>
);

const Input = ({ 
  label, 
  value, 
  onChange, 
  type = 'text', 
  placeholder, 
  className 
}: { 
  label?: string; 
  value: string; 
  onChange: (val: string) => void; 
  type?: string; 
  placeholder?: string;
  className?: string;
}) => (
  <div className={cn('flex flex-col gap-1.5', className)}>
    {label && <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">{label}</label>}
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 placeholder:text-slate-400"
    />
  </div>
);

const Select = ({ 
  label, 
  value, 
  onChange, 
  options, 
  className 
}: { 
  label?: string; 
  value: string; 
  onChange: (val: string) => void; 
  options: { label: string; value: string }[];
  className?: string;
}) => (
  <div className={cn('flex flex-col gap-1.5', className)}>
    {label && <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">{label}</label>}
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 appearance-none"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

// --- Main App ---

export default function App() {
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(() => {
    const saved = localStorage.getItem('dim_selected_team');
    return saved ? saved as Team : null;
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'operators' | 'absences'>(() => {
    const saved = localStorage.getItem('dim_active_tab');
    return (saved as any) || 'dashboard';
  });
  
  // Data State
  const [operators, setOperators] = useState<Operator[]>(() => {
    const saved = localStorage.getItem('dim_operators');
    return saved ? JSON.parse(saved) : INITIAL_OPERATORS;
  });
  
  const [absences, setAbsences] = useState<Absence[]>(() => {
    const saved = localStorage.getItem('dim_absences');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    const saved = localStorage.getItem('dim_assignments');
    return saved ? JSON.parse(saved) : [];
  });

  // Current View State
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    const saved = localStorage.getItem('dim_current_date');
    return saved ? new Date(saved) : new Date();
  });
  const [currentShift, setCurrentShift] = useState<ShiftType>(() => {
    const saved = localStorage.getItem('dim_current_shift');
    return saved ? saved as ShiftType : 'Mattina';
  });
  
  // Auto-sync placeholders to real names if detected
  useEffect(() => {
    const hasPlaceholders = operators.some(op => op.name.startsWith('Operatore 78-') || op.name.startsWith('Operatore 47-'));
    if (hasPlaceholders) {
      // Check if we have real names in INITIAL_OPERATORS
      const hasRealNames = INITIAL_OPERATORS.some(op => !op.name.startsWith('Operatore 78-') && !op.name.startsWith('Operatore 47-'));
      if (hasRealNames) {
        setOperators(INITIAL_OPERATORS);
      }
    }
  }, []);

  // Persist data
  useEffect(() => {
    localStorage.setItem('dim_operators', JSON.stringify(operators));
  }, [operators]);
  
  useEffect(() => {
    localStorage.setItem('dim_absences', JSON.stringify(absences));
  }, [absences]);
  
  useEffect(() => {
    localStorage.setItem('dim_assignments', JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    if (selectedTeam) {
      localStorage.setItem('dim_selected_team', selectedTeam);
    } else {
      localStorage.removeItem('dim_selected_team');
    }
  }, [selectedTeam]);

  useEffect(() => {
    localStorage.setItem('dim_current_date', currentDate.toISOString());
  }, [currentDate]);

  useEffect(() => {
    localStorage.setItem('dim_current_shift', currentShift);
  }, [currentShift]);

  useEffect(() => {
    localStorage.setItem('dim_active_tab', activeTab);
  }, [activeTab]);

  // --- Logic ---

  const filteredOperators = useMemo(() => {
    if (!selectedTeam) return [];
    return operators.filter(op => op.team === selectedTeam);
  }, [operators, selectedTeam]);

  const isOperatorAbsent = (operatorId: string, date: Date) => {
    return absences.some(abs => {
      if (abs.operatorId !== operatorId) return false;
      const start = parseISO(abs.startDate);
      const end = parseISO(abs.endDate);
      return isWithinInterval(startOfDay(date), { start: startOfDay(start), end: endOfDay(end) });
    });
  };

  const getOperatorAbsenceType = (operatorId: string, date: Date) => {
    const abs = absences.find(abs => {
      if (abs.operatorId !== operatorId) return false;
      const start = parseISO(abs.startDate);
      const end = parseISO(abs.endDate);
      return isWithinInterval(startOfDay(date), { start: startOfDay(start), end: endOfDay(end) });
    });
    return abs?.type;
  };

  const getOperatorAssignment = (operatorId: string, date: Date, shift: ShiftType) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return assignments.find(as => as.operatorId === operatorId && as.date === dateStr && as.shift === shift);
  };

  const stats = useMemo(() => {
    const total = filteredOperators.length;
    const absentCount = filteredOperators.filter(op => isOperatorAbsent(op.id, currentDate)).length;
    const presentCount = total - absentCount;
    const assignedCount = filteredOperators.filter(op => {
      if (isOperatorAbsent(op.id, currentDate)) return false;
      return !!getOperatorAssignment(op.id, currentDate, currentShift);
    }).length;
    const toAssignCount = presentCount - assignedCount;

    return { total, absentCount, presentCount, assignedCount, toAssignCount };
  }, [filteredOperators, absences, assignments, currentDate, currentShift]);

  // --- Handlers ---

  const handleAssign = (operatorId: string, taskId: string) => {
    const dateStr = format(currentDate, 'yyyy-MM-dd');
    const existing = assignments.find(as => as.operatorId === operatorId && as.date === dateStr && as.shift === currentShift);
    
    if (existing) {
      setAssignments(assignments.map(as => as.id === existing.id ? { ...as, taskId } : as));
    } else {
      setAssignments([...assignments, {
        id: Math.random().toString(36).substr(2, 9),
        operatorId,
        taskId,
        date: dateStr,
        shift: currentShift
      }]);
    }
  };

  const handleUnassign = (operatorId: string) => {
    const dateStr = format(currentDate, 'yyyy-MM-dd');
    setAssignments(assignments.filter(as => !(as.operatorId === operatorId && as.date === dateStr && as.shift === currentShift)));
  };

  const handleShareWhatsApp = () => {
    const dateStr = format(currentDate, 'dd/MM/yyyy', { locale: it });
    let text = `*REPORT DIMENSIONAMENTO - ${dateStr}*\n`;
    text += `*Turno:* ${currentShift}\n`;
    text += `*Team:* ${selectedTeam}\n\n`;
    text += `📊 *Stats:*\n`;
    text += `- Presenti: ${stats.presentCount}\n`;
    text += `- Assegnati: ${stats.assignedCount}\n`;
    text += `- Da assegnare: ${stats.toAssignCount}\n`;
    text += `- Assenti: ${stats.absentCount}\n\n`;
    
    text += `📋 *Assegnazioni:*\n`;
    
    const assignedOps = filteredOperators
      .map(op => ({ op, assignment: getOperatorAssignment(op.id, currentDate, currentShift) }))
      .filter(item => item.assignment);
      
    if (assignedOps.length === 0) {
      text += "_Nessuna assegnazione_\n";
    } else {
      assignedOps.forEach(({ op, assignment }) => {
        const task = TASKS.find(t => t.id === assignment?.taskId);
        text += `• ${op.name} ➔ *${task?.name}*\n`;
      });
    }

    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  // --- Render Helpers ---

  if (!selectedTeam) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md text-center space-y-8"
        >
          <div className="space-y-2">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-indigo-200">
              <Users className="text-white w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Benvenuto</h1>
            <p className="text-slate-500">Seleziona il tuo team per iniziare</p>
          </div>

          <div className="grid gap-4">
            <button
              onClick={() => setSelectedTeam('TEAM 4-7')}
              className="group p-6 bg-white border-2 border-slate-200 rounded-3xl hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10 transition-all text-left flex items-center justify-between"
            >
              <div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">TEAM 4-7</h3>
                <p className="text-slate-500 text-sm">Gestione operatori turno 4-7</p>
              </div>
              <ChevronRight className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
            </button>

            <button
              onClick={() => setSelectedTeam('TEAM 7-8')}
              className="group p-6 bg-white border-2 border-slate-200 rounded-3xl hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10 transition-all text-left flex items-center justify-between"
            >
              <div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">TEAM 7-8</h3>
                <p className="text-slate-500 text-sm">Gestione operatori turno 7-8</p>
              </div>
              <ChevronRight className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <Users className="text-white w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 leading-tight">Dimensionamento</h2>
            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">{selectedTeam}</p>
          </div>
        </div>
        <button 
          onClick={() => setSelectedTeam(null)}
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-6"
            >
              {/* Date & Shift Selector */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    Salvataggio automatico attivo
                  </div>
                </div>
                <div className="flex items-center justify-between bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
                  <button onClick={() => setCurrentDate(subDays(currentDate, 1))} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                    <ChevronLeft className="w-5 h-5 text-slate-600" />
                  </button>
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-bold text-slate-900">
                      {format(currentDate, 'EEEE d MMMM', { locale: it })}
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                      {format(currentDate, 'yyyy')}
                    </span>
                  </div>
                  <button onClick={() => setCurrentDate(addDays(currentDate, 1))} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                    <ChevronRight className="w-5 h-5 text-slate-600" />
                  </button>
                </div>

                <div className="flex p-1 bg-slate-200/50 rounded-2xl">
                  {(['Mattina', 'Pomeriggio', 'Notte'] as ShiftType[]).map((shift) => (
                    <button
                      key={shift}
                      onClick={() => setCurrentShift(shift)}
                      className={cn(
                        'flex-1 py-2 rounded-xl text-sm font-bold transition-all',
                        currentShift === shift 
                          ? 'bg-white text-indigo-600 shadow-sm' 
                          : 'text-slate-500 hover:text-slate-700'
                      )}
                    >
                      {shift}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <Card className="p-4 bg-indigo-50 border-indigo-100">
                  <div className="flex items-center gap-2 text-indigo-600 mb-1">
                    <Users className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Presenti</span>
                  </div>
                  <div className="text-2xl font-black text-indigo-900">{stats.presentCount}</div>
                  <div className="text-[10px] text-indigo-400 font-medium">Su {stats.total} totali</div>
                </Card>
                <Card className="p-4 bg-emerald-50 border-emerald-100">
                  <div className="flex items-center gap-2 text-emerald-600 mb-1">
                    <Check className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Assegnati</span>
                  </div>
                  <div className="text-2xl font-black text-emerald-900">{stats.assignedCount}</div>
                  <div className="text-[10px] text-emerald-400 font-medium">{Math.round((stats.assignedCount / stats.presentCount) * 100 || 0)}% completato</div>
                </Card>
                <Card className="p-4 bg-amber-50 border-amber-100">
                  <div className="flex items-center gap-2 text-amber-600 mb-1">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Da Assegnare</span>
                  </div>
                  <div className="text-2xl font-black text-amber-900">{stats.toAssignCount}</div>
                </Card>
                <Card className="p-4 bg-rose-50 border-rose-100">
                  <div className="flex items-center gap-2 text-rose-600 mb-1">
                    <X className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Assenti</span>
                  </div>
                  <div className="text-2xl font-black text-rose-900">{stats.absentCount}</div>
                </Card>
              </div>

              {/* Operator List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Operatori</h3>
                  <Button variant="ghost" className="h-8 px-2 text-indigo-600" onClick={handleShareWhatsApp}>
                    <Share2 className="w-4 h-4" />
                    <span className="text-xs">Condividi</span>
                  </Button>
                </div>

                <div className="space-y-2">
                  {filteredOperators.map(op => {
                    const isAbsent = isOperatorAbsent(op.id, currentDate);
                    const assignment = getOperatorAssignment(op.id, currentDate, currentShift);
                    const task = assignment ? TASKS.find(t => t.id === assignment.taskId) : null;
                    const absenceType = getOperatorAbsenceType(op.id, currentDate);

                    return (
                      <Card key={op.id} className={cn(
                        "p-3 flex items-center justify-between transition-all",
                        isAbsent ? "opacity-60 bg-slate-50 grayscale" : "hover:border-indigo-200"
                      )}>
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs",
                            isAbsent ? "bg-slate-200 text-slate-500" : assignment ? "bg-emerald-100 text-emerald-700" : "bg-indigo-100 text-indigo-700"
                          )}>
                            {op.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-sm">{op.name}</div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                              {isAbsent ? `ASSENTE (${absenceType})` : task ? task.name : 'DA ASSEGNARE'}
                            </div>
                          </div>
                        </div>

                        {!isAbsent && (
                          <div className="flex items-center gap-2">
                            {assignment ? (
                              <button 
                                onClick={() => handleUnassign(op.id)}
                                className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ) : (
                              <AssignmentTrigger onAssign={(taskId) => handleAssign(op.id, taskId)} />
                            )}
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'operators' && (
            <OperatorManager 
              operators={operators} 
              setOperators={setOperators} 
              team={selectedTeam} 
            />
          )}

          {activeTab === 'absences' && (
            <AbsenceManager 
              absences={absences} 
              setAbsences={setAbsences} 
              operators={filteredOperators} 
            />
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between z-40">
        <NavButton 
          active={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
          icon={<LayoutDashboard />} 
          label="Dashboard" 
        />
        <NavButton 
          active={activeTab === 'operators'} 
          onClick={() => setActiveTab('operators')} 
          icon={<Users />} 
          label="Operatori" 
        />
        <NavButton 
          active={activeTab === 'absences'} 
          onClick={() => setActiveTab('absences')} 
          icon={<Calendar />} 
          label="Assenze" 
        />
      </nav>
    </div>
  );
}

// --- Sub-Components ---

const NavButton = ({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button 
    onClick={onClick}
    className={cn(
      'flex flex-col items-center gap-1 transition-all',
      active ? 'text-indigo-600' : 'text-slate-400'
    )}
  >
    <div className={cn(
      'p-1.5 rounded-xl transition-all',
      active ? 'bg-indigo-50' : 'bg-transparent'
    )}>
      {React.cloneElement(icon as React.ReactElement, { className: 'w-6 h-6' })}
    </div>
    <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

const AssignmentTrigger = ({ onAssign }: { onAssign: (taskId: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button variant="outline" className="h-9 px-3 text-xs" onClick={() => setIsOpen(true)}>
        <UserPlus className="w-4 h-4" />
        Assegna
      </Button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="relative bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-widest">Seleziona Mansione</h3>
                  <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <X className="w-6 h-6 text-slate-400" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                  {TASKS.map(task => (
                    <button
                      key={task.id}
                      onClick={() => {
                        onAssign(task.id);
                        setIsOpen(false);
                      }}
                      className="p-4 text-left bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-2xl transition-all group"
                    >
                      <div className="text-sm font-bold text-slate-900 group-hover:text-indigo-600">{task.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

const OperatorManager = ({ operators, setOperators, team }: { operators: Operator[]; setOperators: (ops: Operator[]) => void; team: Team }) => {
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingOp, setEditingOp] = useState<Operator | null>(null);

  const filtered = operators.filter(op => 
    op.team === team && 
    op.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = (name: string, squadra: string) => {
    if (editingOp) {
      setOperators(operators.map(op => op.id === editingOp.id ? { ...op, name, squadra } : op));
      setEditingOp(null);
    } else {
      setOperators([...operators, {
        id: Math.random().toString(36).substr(2, 9),
        name,
        team,
        squadra
      }]);
      setIsAdding(false);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Sei sicuro di voler eliminare questo operatore?')) {
      setOperators(operators.filter(op => op.id !== id));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Gestione Operatori</h3>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="h-9 px-3 text-indigo-600 border-indigo-200" 
            onClick={() => {
              if (confirm('Vuoi sincronizzare la lista con i nomi reali? Questo sovrascriverà le modifiche manuali.')) {
                setOperators(INITIAL_OPERATORS);
              }
            }}
          >
            <RotateCcw className="w-4 h-4" />
            <span className="text-xs">Sincronizza</span>
          </Button>
          <Button className="h-9 px-3" onClick={() => setIsAdding(true)}>
            <Plus className="w-4 h-4" />
            Nuovo
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Cerca operatore..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm shadow-sm"
        />
      </div>

      <div className="space-y-2">
        {filtered.map(op => (
          <Card key={op.id} className="p-3 flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-900 text-sm">{op.name}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{op.squadra || 'Nessuna squadra'}</div>
            </div>
            <div className="flex items-center gap-1">
              <button 
                onClick={() => setEditingOp(op)}
                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleDelete(op.id)}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>

      <AnimatePresence>
        {(isAdding || editingOp) && (
          <OperatorModal 
            op={editingOp} 
            onClose={() => { setIsAdding(false); setEditingOp(null); }} 
            onSave={handleSave} 
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const OperatorModal = ({ op, onClose, onSave }: { op: Operator | null; onClose: () => void; onSave: (name: string, squadra: string) => void }) => {
  const [name, setName] = useState(op?.name || '');
  const [squadra, setSquadra] = useState(op?.squadra || '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl p-6 space-y-6"
      >
        <h3 className="text-xl font-black text-slate-900 uppercase tracking-widest">
          {op ? 'Modifica Operatore' : 'Nuovo Operatore'}
        </h3>
        
        <div className="space-y-4">
          <Input label="Nome e Cognome" value={name} onChange={setName} placeholder="Es: Mario Rossi" />
          <Input label="Squadra" value={squadra} onChange={setSquadra} placeholder="Es: Squadra A" />
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>Annulla</Button>
          <Button className="flex-1" onClick={() => onSave(name, squadra)} disabled={!name}>Salva</Button>
        </div>
      </motion.div>
    </div>
  );
};

const AbsenceManager = ({ absences, setAbsences, operators }: { absences: Absence[]; setAbsences: (abs: Absence[]) => void; operators: Operator[] }) => {
  const [isAdding, setIsAdding] = useState(false);

  const handleDelete = (id: string) => {
    if (confirm('Sei sicuro di voler eliminare questa assenza?')) {
      setAbsences(absences.filter(a => a.id !== id));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Gestione Assenze</h3>
        <Button className="h-9 px-3" onClick={() => setIsAdding(true)}>
          <Plus className="w-4 h-4" />
          Nuova
        </Button>
      </div>

      <div className="space-y-3">
        {absences
          .filter(a => operators.some(op => op.id === a.operatorId))
          .sort((a, b) => b.startDate.localeCompare(a.startDate))
          .map(abs => {
            const op = operators.find(o => o.id === abs.operatorId);
            return (
              <Card key={abs.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-xs font-bold text-slate-600">
                      {op?.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{op?.name}</div>
                      <div className="text-[10px] text-rose-500 font-bold uppercase tracking-wider">{abs.type}</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(abs.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 font-medium bg-slate-50 p-2 rounded-xl">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {format(parseISO(abs.startDate), 'dd/MM/yy')}
                  </div>
                  <ChevronRight className="w-3 h-3" />
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {format(parseISO(abs.endDate), 'dd/MM/yy')}
                  </div>
                </div>
                {abs.notes && (
                  <div className="text-[10px] text-slate-400 italic bg-slate-50/50 p-2 rounded-lg border border-dashed border-slate-200">
                    "{abs.notes}"
                  </div>
                )}
              </Card>
            );
          })}
      </div>

      <AnimatePresence>
        {isAdding && (
          <AbsenceModal 
            operators={operators} 
            onClose={() => setIsAdding(false)} 
            onSave={(abs) => {
              setAbsences([...absences, { ...abs, id: Math.random().toString(36).substr(2, 9) }]);
              setIsAdding(false);
            }} 
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const AbsenceModal = ({ operators, onClose, onSave }: { operators: Operator[]; onClose: () => void; onSave: (abs: Omit<Absence, 'id'>) => void }) => {
  const [operatorId, setOperatorId] = useState(operators[0]?.id || '');
  const [type, setType] = useState<AbsenceType>('FERIE');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [notes, setNotes] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl p-6 space-y-6"
      >
        <h3 className="text-xl font-black text-slate-900 uppercase tracking-widest">Registra Assenza</h3>
        
        <div className="space-y-4">
          <Select 
            label="Operatore" 
            value={operatorId} 
            onChange={setOperatorId} 
            options={operators.map(op => ({ label: op.name, value: op.id }))} 
          />
          <Select 
            label="Tipo Assenza" 
            value={type} 
            onChange={(v) => setType(v as AbsenceType)} 
            options={[
              { label: 'FERIE', value: 'FERIE' },
              { label: 'MALATTIA', value: 'MALATTIA' },
              { label: 'PERMESSO', value: 'PERMESSO' },
              { label: 'INFORTUNIO', value: 'INFORTUNIO' },
              { label: 'ALTRO', value: 'ALTRO' },
            ]} 
          />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Inizio" type="date" value={startDate} onChange={setStartDate} />
            <Input label="Fine" type="date" value={endDate} onChange={setEndDate} />
          </div>
          <Input label="Note (Opzionale)" value={notes} onChange={setNotes} placeholder="Motivazione..." />
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>Annulla</Button>
          <Button className="flex-1" onClick={() => onSave({ operatorId, type, startDate, endDate, notes })}>Salva</Button>
        </div>
      </motion.div>
    </div>
  );
};

