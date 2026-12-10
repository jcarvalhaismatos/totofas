import { Component, OnInit } from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AuthService} from "../../services/auth.service";
import {Router} from "@angular/router";

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {

  registerForm: FormGroup =  new FormGroup({});
  errorMessage!: string;
  successMessage: string = '';
  csrfToken: string = '';

  constructor(private authService: AuthService, private router: Router) {
    this.registerForm = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(3)]),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required]),
      confirmPassword: new FormControl('', [Validators.required])

    });

    this.registerForm.get('confirmPassword')?.setValidators([Validators.required, this.confirmPasswordValidator.bind(this)]);
    this.registerForm.get('password')?.setValidators([Validators.required, this.passwordValidator.bind(this)]);
  }

  confirmPasswordValidator(control: FormControl): { invalidConfirmPassword: boolean } | null {
    if (control.value !== this.registerForm.get('password')!.value) {
      return {
        invalidConfirmPassword: true
      };
    } else {
      return null;
    }
  }
  passwordValidator(control: FormControl): { invalidPassword: boolean } | null {
    this.registerForm.get('confirmPassword')?.updateValueAndValidity();
    if (!control.value) {
      return null;
    }
    else {
      if (control.value.length < 4 || control.value !== this.registerForm.get('confirmPassword')!.value) {
        return {
          invalidPassword: true
        };
      }
      return null;
    }
  }

  onSubmit() {
    // force check validation
    this.registerForm.markAllAsTouched();
    this.registerForm.get('confirmPassword')?.updateValueAndValidity();
    this.registerForm.get('password')?.updateValueAndValidity();
    this.successMessage = '';

    // this.registerForm.updateValueAndValidity()
    // console.log(this.registerForm);
    if (this.registerForm.valid) {
      // Submit the form data to the server
      this.errorMessage = '';
      this.authService.createUser(this.registerForm.value, this.csrfToken).subscribe({
        next: (data: any) => {
          // console.log(data);
          this.successMessage = 'Registo bem sucedido.';

          setTimeout(() => {
            this.router.navigate(['login']);

          }, 3000);
        },
        error: (error: any) => {
          console.log(error);
          this.errorMessage = 'Não foi possível registar o utilizador.';
        }
      });
    }
    else {
      // Display an error message
      if (this.registerForm.get('password')?.hasError('invalidPassword') || this.registerForm.get('confirmPassword')?.hasError('invalidConfirmPassword')
      || this.registerForm.get('password')?.hasError('required') || this.registerForm.get('confirmPassword')?.hasError('required')
      ) {
        this.errorMessage = 'A password deve ter pelo menos 4 caracteres e deve ser igual ao campo de confirmação.';
      }
      else if (this.registerForm.get('email')?.hasError('email') || this.registerForm.get('email')?.hasError('required')) {
        this.errorMessage = 'O email não é válido.';
      }
      else if (this.registerForm.get('name')?.hasError('required')) {
        this.errorMessage = 'O nome é obrigatório e deve ter 4 ou mais caracteres.';
      }
      else if (this.registerForm.get('name')?.hasError('minlength')) {
        this.errorMessage = 'O nome deve ter 3 ou mais caracteres.';
      }
      else {
        this.errorMessage = 'Por favor preencha o formulário correctamente.';
      }
    }
  }

  ngOnInit(): void {
    this.authService.getCsrfToken().subscribe({
      next: (data: any) => {
        this.csrfToken = data.csrfToken;
      },
      error: (error: any) => {
        console.log(error);
      }
    });
  }

}
