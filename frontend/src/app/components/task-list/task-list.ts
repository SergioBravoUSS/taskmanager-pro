import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Task, TaskPriority, TaskStatus } from '../../models/task';
import { TaskService } from '../../services/task';
import { TaskForm } from '../task-form/task-form';

@Component({
  selector: 'app-task-list',
  imports: [CommonModule, DatePipe, FormsModule, TaskForm],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList implements OnInit {
  tasks: Task[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  searchTerm = '';
  statusFilter: 'TODAS' | TaskStatus = 'TODAS';
  priorityFilter: 'TODAS' | TaskPriority = 'TODAS';

  constructor(
    private readonly taskService: TaskService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.changeDetectorRef.detectChanges();

    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar tareas:', error);
        this.errorMessage = 'No se pudieron cargar las tareas desde la API.';
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      },
    });
  }

  onCreateTask(task: Task): void {
    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.taskService.createTask(task).subscribe({
      next: () => {
        this.successMessage = 'Tarea creada correctamente.';
        this.saving = false;
        this.loadTasks();
      },
      error: (error) => {
        console.error('Error al crear tarea:', error);
        this.errorMessage = 'No se pudo crear la tarea.';
        this.saving = false;
        this.changeDetectorRef.detectChanges();
      },
    });
  }

  toggleStatus(task: Task): void {
    if (!task.id) return;

    const newStatus: TaskStatus =
      task.status === 'COMPLETADA' ? 'PENDIENTE' : 'COMPLETADA';

    this.taskService.updateTaskStatus(task.id, newStatus).subscribe({
      next: () => {
        this.successMessage = 'Estado actualizado correctamente.';
        this.loadTasks();
      },
      error: (error) => {
        console.error('Error al actualizar estado:', error);
        this.errorMessage = 'No se pudo actualizar el estado de la tarea.';
      },
    });
  }

  deleteTask(task: Task): void {
    if (!task.id) return;

    const confirmDelete = confirm(`¿Deseas eliminar la tarea "${task.title}"?`);

    if (!confirmDelete) return;

    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        this.successMessage = 'Tarea eliminada correctamente.';
        this.loadTasks();
      },
      error: (error) => {
        console.error('Error al eliminar tarea:', error);
        this.errorMessage = 'No se pudo eliminar la tarea.';
      },
    });
  }

  editTask(task: Task): void {
    if (!task.id) return;

    const title = prompt('Editar título:', task.title);
    if (title === null) return;

    const description = prompt('Editar descripción:', task.description);
    if (description === null) return;

    const priority = prompt('Editar prioridad: BAJA, MEDIA o ALTA', task.priority);
    if (priority === null) return;

    const normalizedPriority = priority.toUpperCase() as TaskPriority;

    if (!['BAJA', 'MEDIA', 'ALTA'].includes(normalizedPriority)) {
      this.errorMessage = 'Prioridad inválida. Usa BAJA, MEDIA o ALTA.';
      return;
    }

    const updatedTask: Task = {
      ...task,
      title,
      description,
      priority: normalizedPriority,
    };

    this.taskService.updateTask(task.id, updatedTask).subscribe({
      next: () => {
        this.successMessage = 'Tarea editada correctamente.';
        this.loadTasks();
      },
      error: (error) => {
        console.error('Error al editar tarea:', error);
        this.errorMessage = 'No se pudo editar la tarea.';
      },
    });
  }

  get filteredTasks(): Task[] {
    const term = this.searchTerm.trim().toLowerCase();

    return this.tasks.filter((task) => {
      const matchesSearch =
        !term ||
        task.title.toLowerCase().includes(term) ||
        task.description.toLowerCase().includes(term);

      const realStatus = this.getRealStatus(task);

      const matchesStatus =
        this.statusFilter === 'TODAS' || realStatus === this.statusFilter;

      const matchesPriority =
        this.priorityFilter === 'TODAS' || task.priority === this.priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }

  get completedTasks(): number {
    return this.tasks.filter((task) => task.status === 'COMPLETADA').length;
  }

  get pendingTasks(): number {
    return this.tasks.filter((task) => this.getRealStatus(task) === 'PENDIENTE').length;
  }

  get expiredTasks(): number {
    return this.tasks.filter((task) => this.getRealStatus(task) === 'VENCIDA').length;
  }

  get completedPercentage(): number {
    if (this.tasks.length === 0) return 0;
    return Math.round((this.completedTasks / this.tasks.length) * 100);
  }

  get pendingPercentage(): number {
    if (this.tasks.length === 0) return 0;
    return 100 - this.completedPercentage;
  }

  exportCsv(): void {
    const rows = [
      ['ID', 'Título', 'Descripción', 'Estado', 'Prioridad', 'Creación', 'Vencimiento'],
      ...this.filteredTasks.map((task) => [
        task.id ?? '',
        task.title,
        task.description,
        this.getRealStatus(task),
        task.priority,
        task.createdAt ?? '',
        task.dueDate,
      ]),
    ];

    const csvContent = rows
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(';')
      )
      .join('\n');

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'informe-tareas.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

  getRealStatus(task: Task): TaskStatus {
    if (task.status === 'COMPLETADA') {
      return 'COMPLETADA';
    }

    if (this.getRemainingTime(task.dueDate) === 'Vencida') {
      return 'VENCIDA';
    }

    return 'PENDIENTE';
  }

  getRemainingTime(dueDate: string): string {
    const now = new Date().getTime();
    const due = new Date(dueDate).getTime();
    const difference = due - now;

    if (difference <= 0) {
      return 'Vencida';
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);

    if (days > 0) {
      return `${days} día(s) y ${hours} hora(s)`;
    }

    return `${hours} hora(s)`;
  }

  isNearDueDate(dueDate: string): boolean {
    const now = new Date().getTime();
    const due = new Date(dueDate).getTime();
    const difference = due - now;

    const twentyFourHours = 24 * 60 * 60 * 1000;

    return difference > 0 && difference <= twentyFourHours;
  }
}