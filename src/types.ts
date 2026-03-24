export type Team = 'TEAM 4-7' | 'TEAM 7-8';

export type ShiftType = 'Mattina' | 'Pomeriggio' | 'Notte';

export type AbsenceType = 'FERIE' | 'MALATTIA' | 'PERMESSO' | 'INFORTUNIO' | 'ALTRO';

export interface Operator {
  id: string;
  name: string;
  team: Team;
  squadra?: string; // Optional squad filter
}

export interface Absence {
  id: string;
  operatorId: string;
  type: AbsenceType;
  startDate: string; // ISO date
  endDate: string; // ISO date
  notes?: string;
}

export interface Assignment {
  id: string;
  operatorId: string;
  taskId: string;
  date: string; // ISO date
  shift: ShiftType;
}

export interface Task {
  id: string;
  name: string;
}

export const TASKS: Task[] = [
  { id: '15', name: 'R SPLIT' },
  { id: '25', name: 'T & T' },
  { id: '1', name: 'BAY1' },
  { id: '2', name: 'SPLIT 320' },
  { id: '3', name: 'BGL' },
  { id: '4', name: 'EOL3' },
  { id: '5', name: 'SPLIT 350' },
  { id: '6', name: 'SNOCC' },
  { id: '7', name: 'SM INT' },
  { id: '8', name: 'SM EST' },
  { id: '9', name: 'N DIM' },
  { id: '10', name: 'N SM' },
  { id: '11', name: 'ATT PR' },
  { id: '12', name: 'PR AGV' },
  { id: '13', name: 'INSCATOLAMENTO' },
  { id: '14', name: 'R DIM' },
  { id: '16', name: 'DROP-OFF 350' },
  { id: '18', name: 'HBW/PLT' },
  { id: '19', name: 'BAY2' },
  { id: '20', name: 'BAY4' },
  { id: '21', name: 'BAY3' },
  { id: '22', name: 'SL SECONDARY & WASTE' },
  { id: '23', name: 'SL PRIMARY & TAX' },
  { id: '24', name: 'SL WAREHAUSING' },
];
