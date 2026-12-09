import {Component} from '@angular/core';
import {Router} from '@angular/router';

@Component({
  selector: 'app-aposta',
  templateUrl: './aposta.component.html',
  styleUrls: ['./aposta.component.css']
})
export class ApostaComponent {
  public image = '';

  constructor(private router: Router) {
    this.image = this.router.getCurrentNavigation()?.extras.state?.['image'] ?? window.history.state?.image ?? '';
    if (!this.image) {
      this.router.navigate(['/home']);
    }
  }
}