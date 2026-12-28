import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentService } from '../../core/service/student.service';
import { Student } from '../../core/models/Student';
import { errorMessage } from '../../core/util/error-message';

@Component({
  selector: 'app-student-detail',
  imports: [RouterLink, DatePipe],
  templateUrl: './student-detail.component.html'
})
export class StudentDetailComponent implements OnInit {
  private studentService = inject(StudentService);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  student = signal<Student | null>(null);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.studentService.findById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: student => {
          this.student.set(student);
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(errorMessage(error));
          this.loading.set(false);
        }
      });
  }
}
