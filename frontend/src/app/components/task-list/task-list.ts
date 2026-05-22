import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';

import { Task } from '../../models/task';
import { TaskService } from '../../services/task';
import { TaskForm } from '../task-form/task-form';

@Component({
  selector: 'app-task-list',
  imports: [CommonModule, DatePipe, TaskForm],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList implements OnInit {
  tasks: Task[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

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