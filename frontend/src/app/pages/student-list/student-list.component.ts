import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../core/service/student.service';
import { Student } from '../../core/models/Student';
import { errorMessage } from '../../core/util/error-message';

@Component({
  selector: 'app-student-list',
  imports: [RouterLink],
  templateUrl: './student-list.component.html'
})
export class StudentListComponent implements OnInit {
  private studentService = inject(StudentService);
  private destroyRef = inject(DestroyRef);

  students = signal<Student[]>([]);
  loading = signal(true);
  loaded = signal(false);
  deletingId = signal<number | null>(null);
  error = signal('');
  success = signal<string>(history.state?.message ?? '');

  ngOnInit(): void {
    this.studentService.findAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: students => {
          this.students.set(students);
          this.loaded.set(true);
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(errorMessage(error));
          this.loading.set(false);
        }
      });
  }

  onDelete(student: Student): void {
    if (!confirm(`Delete ${student.firstName} ${student.lastName}?`)) {
      return;
    }
    this.deletingId.set(student.id);
    this.error.set('');
    this.success.set('');
    this.studentService.delete(student.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.students.update(list => list.filter(s => s.id !== student.id));
          this.success.set('Student deleted.');
          this.deletingId.set(null);
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(errorMessage(error));
          this.deletingId.set(null);
        }
      });
  }
}
