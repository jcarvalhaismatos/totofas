import { Component } from '@angular/core';
import {Card} from "../../models/card.model";
import {ActivatedRoute, Router} from "@angular/router";

@Component({
  selector: 'app-card-page',
  templateUrl: './card-page.component.html',
  styleUrls: ['./card-page.component.css']
})
export class CardPageComponent {

    public card!: Card;
    constructor(private route: ActivatedRoute, private router: Router) {
      console.log("CardPageComponent constructor");
      this.card = this.route.snapshot.data["card"];
      if (this.card == null) {
        console.log("No card found");
        this.router.navigate(['/home']);
      }
    }
}
