import { Injectable } from '@angular/core';
import {HttpClient, HttpResponse} from "@angular/common/http";
import {Form} from "@angular/forms";
import {map} from "rxjs";


// const backendbaseURL = 'http://127.0.0.1:8090/api';
const backendbaseURL = 'https://totofas-668a7c22aec9.herokuapp.com/api';


@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private http: HttpClient) { }

  login(loginData: any, csrfToken: string) {
    return this.http.post(`${backendbaseURL}/auth/login`, loginData, {
      headers: {
        'X-CSRFToken': csrfToken
      },
      withCredentials: true
    });

  }

  getCsrfToken() {
    return this.http.get(`${backendbaseURL}/csrf`);
  }


  logout() {
    return this.http.post(`${backendbaseURL}/auth/logout`, {}, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    });
  }

  updateUser(formData: FormData) {
    return this.http.put(`${backendbaseURL}/auth/update`, formData, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    });
  }

  createUser(formData: FormData, csrfToken: string) {
    return this.http.post(`${backendbaseURL}/auth/register`, formData, {
      headers: {
        'X-CSRFToken': csrfToken
      },
      withCredentials: true
    });
  }

  sendPasswordResetEmail(data: { email: any }, csrfToken: string) {
    return this.http.post(`${backendbaseURL}/auth/reset-password`, data, {
      headers: {
        'X-CSRFToken': csrfToken
      },
      withCredentials: true,
      observe: 'response',
    }
    ).pipe(
      map((response: HttpResponse<any>) => {
        return response;
      }));
  }

  resetPassword(formData: any, csrfToken: string) {
    return this.http.post(`${backendbaseURL}/auth/reset-password-confirmation`, formData, {
      headers: {
        'X-CSRFToken': csrfToken
      },
      withCredentials: true,
      observe: 'response',
    }).pipe(
      map((response: HttpResponse<any>) => {
        return response;
      }));
  }

  confirmToken(data: { id_user: string; token: string }, csrfToken: string) {
    return this.http.post(`${backendbaseURL}/auth/confirm-token`, data, {
      headers: {
        'X-CSRFToken': csrfToken
      },
      withCredentials: true,
      observe: 'response',
    }).pipe(
      map((response: HttpResponse<any>) => {
        return response;
      }));
  }
}
