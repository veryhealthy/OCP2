import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { UserService } from '../../core/service/user.service';
import { Register } from '../../core/models/Register';
import { errorMessage } from '../../core/util/error-message';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  private userService = inject(UserService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  registerForm = inject(FormBuilder).nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    login: ['', Validators.required],
    password: ['', Validators.required]
  });
  submitted = false;
  loading = signal(false);
  error = signal('');

  get form() {
    return this.registerForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.registerForm.invalid) {
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const registerUser: Register = this.registerForm.getRawValue();
    this.userService.register(registerUser)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.router.navigate(['/login'], { state: { message: 'Compte créé, vous pouvez vous connecter' } }),
        error: (error: HttpErrorResponse) => {
          this.error.set(errorMessage(error));
          this.loading.set(false);
        }
      });
  }

  onReset(): void {
    this.submitted = false;
    this.error.set('');
    this.registerForm.reset();
  }
}
