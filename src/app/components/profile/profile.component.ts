import { Component, OnInit } from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {SwUpdate} from "@angular/service-worker";
import {AuthService} from "../../services/auth.service";

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

  profileForm: FormGroup =  new FormGroup({});
  errorMessage!: string;
  successMessage: string = '';
  updateCheckMessage = '';
  isCheckingForUpdates = false;
  updateAvailable = false;

  constructor(
    private authService: AuthService,
    private swUpdate: SwUpdate
  ) {
    this.profileForm = new FormGroup({
      name: new FormControl(localStorage.getItem('name'), [Validators.required, Validators.minLength(4)]),
      email: new FormControl(localStorage.getItem('email'), [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.nullValidator]),
      confirmPassword: new FormControl('', [Validators.nullValidator])

    });

    this.profileForm.get('confirmPassword')?.setValidators([Validators.nullValidator, this.confirmPasswordValidator.bind(this)]);
    this.profileForm.get('password')?.setValidators([Validators.nullValidator, this.passwordValidator.bind(this)]);
  }

  confirmPasswordValidator(control: FormControl): { invalidConfirmPassword: boolean } | null {
    // console.log(control.value);
    // console.log(this.profileForm.get('password')!.value);
    if (control.value !== this.profileForm.get('password')!.value) {
      return {
        invalidConfirmPassword: true
      };
    } else {
      return null;
    }
  }
  passwordValidator(control: FormControl): { invalidPassword: boolean } | null {
    this.profileForm.get('confirmPassword')?.updateValueAndValidity();
    if (!control.value) {
      return null;
    }
    else {
      if (control.value.length < 4 || control.value !== this.profileForm.get('confirmPassword')!.value) {
        return {
          invalidPassword: true
        };
      }

      return null;
    }
  }

  onSubmit() {
    // force check validation
    this.profileForm.markAllAsTouched();
    this.profileForm.get('confirmPassword')?.updateValueAndValidity();
    this.profileForm.get('password')?.updateValueAndValidity();
    this.successMessage = '';

    // this.profileForm.updateValueAndValidity()
    // console.log(this.profileForm);
    if (this.profileForm.valid) {
      // Submit the form data to the server
      this.errorMessage = '';
      this.authService.updateUser(this.profileForm.value).subscribe({
        next: (data: any) => {
          // console.log(data);
          this.successMessage = 'Dados actualizados com sucesso.';
          localStorage.setItem('name', this.profileForm.get('name')!.value);
          localStorage.setItem('email', this.profileForm.get('email')!.value);
        },
        error: (error: any) => {
          console.log(error);
          this.errorMessage = 'Não foi possível actualizar os dados.';
        }
      });
    }
    else {
      // Display an error message
      if (this.profileForm.get('password')?.hasError('invalidPassword') || this.profileForm.get('confirmPassword')?.hasError('invalidConfirmPassword')) {
        this.errorMessage = 'A password deve ter pelo menos 4 caracteres e deve ser igual ao campo de confirmação.';
      }
      else if (this.profileForm.get('email')?.hasError('email') || this.profileForm.get('email')?.hasError('required')) {
        this.errorMessage = 'O email não é válido.';
      }
      else if (this.profileForm.get('name')?.hasError('required')) {
        this.errorMessage = 'O nome é obrigatório e deve ter 4 ou mais caracteres.';
      }
      else {
        this.errorMessage = 'Por favor preencha o formulário correctamente.';
      }
    }
  }

  activateUpdate(): void {
    this.swUpdate.activateUpdate().then(() => window.location.reload());
  }

  checkForUpdates(): void {
    if (!this.swUpdate.isEnabled || this.isCheckingForUpdates) {
      this.updateCheckMessage = 'A verificação de actualizações não está disponível neste navegador.';
      return;
    }

    this.isCheckingForUpdates = true;
    this.updateAvailable = false;
    this.updateCheckMessage = '';

    this.swUpdate.checkForUpdate().then(hasUpdate => {
      this.updateAvailable = hasUpdate;
      this.updateCheckMessage = hasUpdate
        ? 'Está disponível uma actualização.'
        : 'A aplicação já está actualizada.';
    }).catch(() => {
      this.updateCheckMessage = 'Não foi possível verificar actualizações. Tente novamente mais tarde.';
    }).finally(() => {
      this.isCheckingForUpdates = false;
    });
  }

  ngOnInit(): void {
  }

}
