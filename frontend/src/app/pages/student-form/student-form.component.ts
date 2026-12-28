import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StudentService } from '../../core/service/student.service';
import { StudentRequest } from '../../core/models/Student';
import { errorMessage } from '../../core/util/error-message';

/** One form for both "add" (/students/new) and "modify" (/students/:id/edit). */
@Component({
  selector: 'app-student-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './student-form.component.html'
})
export class StudentFormComponent implements OnInit {
  private studentService = inject(StudentService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  form = inject(FormBuilder).nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]]
  });
  id: number | null = null;
  submitted = false;
  loading = signal(false); // fetching the student to edit
  saving = signal(false);
  loadFailed = signal(false);
  error = signal('');

  ngOnInit(): void {
    const param = this.route.snapshot.paramMap.get('id');
    if (param === null) {
      return; // creation: empty form
    }
    this.id = Number(param);
    this.loading.set(true);
    this.studentService.findById(this.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: student => {
          this.form.patchValue(student);
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(errorMessage(error));
          this.loadFailed.set(true);
          this.loading.set(false);
        }
      });
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.form.invalid) {
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const student: StudentRequest = this.form.getRawValue();
    const call = this.id === null
      ? this.studentService.create(student)
      : this.studentService.update(this.id, student);
    const message = this.id === null ? 'Student added.' : 'Student modified.';

    call.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.router.navigate(['/students'], { state: { message } }),
        error: (error: HttpErrorResponse) => {
          this.error.set(errorMessage(error));
          this.saving.set(false);
        }
      });
  }
}
