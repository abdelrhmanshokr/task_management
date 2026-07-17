export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string | null;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  dueDate?: string | null;
  isCompleted: boolean;
  createdAt: string;
  userId: number;
}

export interface Stats {
  total: number;
  completed: number;
  inProgress: number;
  overdue: number;
}
