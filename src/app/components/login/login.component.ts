import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import { Router } from '@angular/router';
import {AuthService} from "../../services/auth.service";

// import { LoginComponent } from 'primeng/login';
// import { RegisterComponent } from 'primeng/register';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  loginForm!: FormGroup;
  errorMessage: string = '';

  constructor(private fb: FormBuilder, private router: Router, private authService: AuthService) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  onLogin() {
    // console.log(this.loginForm.value);
    this.errorMessage = '';
    const email = this.loginForm.get('username')?.value;
    const password = this.loginForm.get('password')?.value;
    if (!email || !password) {
      this.errorMessage = 'Por favor preencha todos os campos';
      return;
    }

    this.authService.getCsrfToken().subscribe((csrfResponse: any) => {
      const csrfToken = csrfResponse.csrfToken;
      this.authService.login(this.loginForm.getRawValue(), csrfToken).subscribe({
        next: (response: any) => {
          localStorage.setItem('id', response.id);
          localStorage.setItem('email', response.email);
          localStorage.setItem('name', response.name);
          localStorage.setItem('token', response.token);
          localStorage.setItem('staff', response.staff);
          if (response.roles) {
            localStorage.setItem('roles', JSON.stringify(response.roles));
          }
          this.router.navigate(['/home']);
        },
        error: (error: any) => {
          console.log(error);
          if (error.status === 400) {
            this.errorMessage = 'Email ou password incorretos';
          }
          else {
            this.errorMessage = 'Erro da plataforma, por favor tente mais tarde';
          }
        }
      });
    });
  }

  onRegister() {
    this.router.navigate(['/register']);
  }
}
