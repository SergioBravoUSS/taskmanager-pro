export type TaskStatus = 'PENDIENTE' | 'COMPLETADA' | 'VENCIDA';

export type TaskPriority = 'BAJA' | 'MEDIA' | 'ALTA';

export interface Task {
  id?: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt?: string;
  dueDate: string;
}