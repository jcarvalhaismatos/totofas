import { Component } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import {FormControl, FormGroup, Validators} from "@angular/forms";
@Component({
  selector: 'app-password-reset-confirmation',
  templateUrl: './password-reset-confirmation.component.html',
  styleUrls: ['./password-reset-confirmation.component.css']
})
export class PasswordResetConfirmationComponent {

  id = '';
  token = '';
  responseMessage = '';
  csrfToken = '';
  newPasswordForm: FormGroup =  new FormGroup({});
  errorMessage: string = '';
  successMessage: string = '';
  success: boolean=false;

  constructor(private route: ActivatedRoute,
              private authService: AuthService,
              private router: Router
  ){

    this.newPasswordForm = new FormGroup({
      password: new FormControl('', [Validators.required]),
      confirmPassword: new FormControl('', [Validators.required])

    });

    this.newPasswordForm.get('confirmPassword')?.setValidators([Validators.required, this.confirmPasswordValidator.bind(this)]);
    this.newPasswordForm.get('password')?.setValidators([Validators.required, this.passwordValidator.bind(this)]);
  }


  confirmPasswordValidator(control: FormControl): { invalidConfirmPassword: boolean } | null {
    if (control.value !== this.newPasswordForm.get('password')!.value) {
      return {
        invalidConfirmPassword: true
      };
    } else {
      return null;
    }
  }
  passwordValidator(control: FormControl): { invalidPassword: boolean } | null {
    this.newPasswordForm.get('confirmPassword')?.updateValueAndValidity();
    if (!control.value) {
      return null;
    }
    else {
      if (control.value.length < 4 || control.value !== this.newPasswordForm.get('confirmPassword')!.value) {
        return {
          invalidPassword: true
        };
      }
      return null;
    }
  }
  ngOnInit(){
    this.authService.getCsrfToken().subscribe({
      next: (data: any) => {
        this.csrfToken = data.csrfToken;
      },
      error: (error: any) => {
        console.log(error);
      }
    });

    this.route.params.subscribe(params =>{
      this.id = params['uuid'];
      this.token = params['token'];
    });



      // this.authService.confirmToken(data,csrfToken).subscribe({
      //   next: (response) =>{
      //     if(response.status == 202){
      //       this.responseMessage = response.body.message;
      //     }
      //
      //   },
      //   error: (e) =>{
      //     console.error(e)
      //     if(e.status == 404){
      //       // this.router.navigate(['/']);
      //       return;
      //     }
      //   }
      // });
  }

  onSubmit(): void{
    this.newPasswordForm.markAllAsTouched();
    this.newPasswordForm.get('confirmPassword')?.updateValueAndValidity();
    this.newPasswordForm.get('password')?.updateValueAndValidity();
    this.successMessage = '';

    if (this.newPasswordForm.valid) {
      this.errorMessage = '';
      // add the fields uuid and token to the form
      this.newPasswordForm.value.uuid = this.id;
      this.newPasswordForm.value.token = this.token;
      const data = {
        uid: this.id,
        token: this.token,
        password: this.newPasswordForm.value.password,
        confirmPassword: this.newPasswordForm.value.confirmPassword
      }
      // console.log(data);
      this.authService.resetPassword(data, this.token).subscribe({
         next: (response) => {
           // console.log(response);
           // this.router.navigate(['/login']);
           this.success = true;
         },
          error: (error: HttpErrorResponse) => {
            if (error.status === 400) {
              this.errorMessage = error.error.message;
            }
            else {
              this.errorMessage = 'Ocorreu um erro. Por favor tente novamente ou peça novo email.';
            }
          }
      });
    }
    else {
      if (this.newPasswordForm.get('password')?.hasError('invalidPassword') || this.newPasswordForm.get('confirmPassword')?.hasError('invalidConfirmPassword')
        || this.newPasswordForm.get('password')?.hasError('required') || this.newPasswordForm.get('confirmPassword')?.hasError('required')
      ) {
        this.errorMessage = 'A password deve ter pelo menos 4 caracteres e deve ser igual ao campo de confirmação.';
      }
      else {
        this.errorMessage = 'Por favor preencha o formulário correctamente.';
      }
    }
  }
}
