
export interface Task {
  id: string;
  description: string;
}

export interface PersonAssignment {
  person: string;
  tasks: Task[];
  confirmation: string;
}

export interface Shift {
  title: string;
  prevision?: string;
  notes: string[];
  assignments: PersonAssignment[];
}

export interface SelectedAssignment {
  shiftIndex: number;
  personIndex: number;
}
