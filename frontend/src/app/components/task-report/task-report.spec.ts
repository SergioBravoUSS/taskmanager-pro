import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskReport } from './task-report';

describe('TaskReport', () => {
  let component: TaskReport;
  let fixture: ComponentFixture<TaskReport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskReport],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskReport);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
