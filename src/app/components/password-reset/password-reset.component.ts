import { Component } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
// import { User } from 'src/app/models/User.model';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators,Form } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import {faSpinner} from "@fortawesome/free-solid-svg-icons";




@Component({
  selector: 'app-password-reset',
  templateUrl: './password-reset.component.html',
  styleUrls: ['./password-reset.component.css']
})
export class PasswordResetComponent {

  requestResetForm!: FormGroup;
  email!: AbstractControl;

  invalidEmail = false;
  emailError = false;
  otherError = false;
  responseMessage = '';
  success: boolean = false
  loading: boolean = false;
  spinnerIcon = faSpinner;

  constructor(
  private fb: FormBuilder,
    private authService: AuthService ,
    private router: Router
    ){}

  ngOnInit(){
    this.requestResetForm = this.fb.group({
      email: ['',Validators.email],
    });
  }

  onSubmit(): void{

    this.loading = true;
    if(this.requestResetForm.invalid){
      this.invalidEmail = true;
      this.emailError = false;
      this.otherError = false;
      this.loading = false;
    }else{
      this.invalidEmail = false;
      this.emailError = false;
      this.otherError = false;

      this.authService.getCsrfToken().subscribe((csrfResponse: any) => {
        const csrfToken = csrfResponse.csrfToken;

        const data ={
          email: this.requestResetForm.get('email')?.value
        };

        this.authService.sendPasswordResetEmail(data,csrfToken).subscribe({
          next: (response) => {
            this.loading = false;
            if(response.status == 202 || response.status == 200){
              this.responseMessage = response.body.message;
              this.success = true;
            }
          },
          error: (e) =>{
            this.loading = false;
            console.error(e)
            if(e.status == 404){
              this.emailError = true;
              return;
            }
            else {
              this.otherError = true;
              return;
            }
          }
        });
      },
      (errorResponse: HttpErrorResponse) => {
        console.log(errorResponse);
        this.router.navigate(['login']);
      });
    }
  }

}
