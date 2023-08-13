import {Injectable} from "@angular/core";
import {ActivatedRouteSnapshot, Resolve, RouterStateSnapshot} from "@angular/router";
import {Observable} from "rxjs";
import {Card} from "../models/card.model";
import {TotobolaService} from "./totobola.service";
import {HomeComponent} from "../components/home/home.component";
import {CardPageComponent} from "../components/card-page/card-page.component";

@Injectable({
  providedIn: "root"
})
export class CardResolver implements Resolve<Card>{

  constructor(private totobolaService: TotobolaService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<Card> {
    if (typeof route.component === typeof HomeComponent) {
      return this.totobolaService.getCurrentCard();
    }
    else if (typeof route.component === typeof CardPageComponent) {
      return this.totobolaService.getPlacedCardBet(route.params['cardId'], route.params['userId']);
    }
    else {
      return this.totobolaService.getCard(route.params['cardId']);
    }
  }

}
