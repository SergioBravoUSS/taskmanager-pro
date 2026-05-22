import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { Task } from '../../models/task';

@Component({
  selector: 'app-task-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss',
})
export class TaskForm {
  @Output() saveTask = new EventEmitter<Task>();

  taskForm: FormGroup;
  submitted = false;

  constructor(private readonly formBuilder: FormBuilder) {
    this.taskForm = this.formBuilder.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(5)]],
      priority: ['MEDIA', [Validators.required]],
      dueDate: ['', [Validators.required]],
    });
  }

  get title() {
    return this.taskForm.get('title');
  }

  get description() {
    return this.taskForm.get('description');
  }

  get priority() {
    return this.taskForm.get('priority');
  }

  get dueDate() {
    return this.taskForm.get('dueDate');
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const formValue = this.taskForm.value;

    const newTask: Task = {
      title: formValue.title,
      description: formValue.description,
      status: 'PENDIENTE',
      priority: formValue.priority,
      dueDate: new Date(formValue.dueDate).toISOString(),
    };

    this.saveTask.emit(newTask);

    this.taskForm.reset({
      title: '',
      description: '',
      priority: 'MEDIA',
      dueDate: '',
    });

    this.submitted = false;
  }
}