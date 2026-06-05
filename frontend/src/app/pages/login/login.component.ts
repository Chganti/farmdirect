import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  error = '';
  showPassword = false;

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  submit(): void {
    if (this.form.invalid) return;

    this.error = '';

    const { email, password } = this.form.getRawValue();

    this.auth.login(email!, password!).subscribe({
      next: (res: any) => {
        const authResponse = res?.data ?? res;
        const user = authResponse?.user;

        if (!user) {
          this.error = 'Login failed: user details missing.';
          return;
        }

        if (user.role === 'ADMIN') {
          this.router.navigateByUrl('/admin');
        } else if (user.role === 'FARMER') {
          this.router.navigateByUrl('/farmer');
        } else {
          this.router.navigateByUrl('/customer');
        }
      },
      error: err => {
        this.error = err.error?.message || 'Login failed';
      }
    });
  }
}