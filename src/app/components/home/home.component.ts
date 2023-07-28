import { Component } from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {Card} from "../../models/card.model";

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {

  public currentCard!: Card;
  constructor(private route: ActivatedRoute) {
  }

  ngOnInit(): void {
    this.currentCard = this.route.snapshot.data["currentCard"];
    // console.log(this.currentCard);
  }

}
