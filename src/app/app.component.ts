import { Component } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Router} from "@angular/router";
import {AuthService} from "./services/auth.service";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'TotoFãs';
  constructor(
      public router: Router,
      private http: HttpClient,
      private authService: AuthService
  ){
  }

  onLogout(): void {
    this.authService.logout().subscribe({
      next: () => {
      }
    });
    localStorage.removeItem('roles');
    localStorage.removeItem('id');
    localStorage.removeItem('email');
    localStorage.removeItem('name');
    localStorage.removeItem('token');
    localStorage.removeItem('staff');
    this.router.navigate(['/login']);
  }
  isLoggedIn(): boolean {
    return localStorage.getItem('name') !== null;
  }

  getUserName(): string | null {
    return localStorage.getItem('name');
  }

  onLogin() {
    this.router.navigate(['/login']);
  }
}
