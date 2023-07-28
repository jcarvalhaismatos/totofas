import {Injectable} from "@angular/core";
import {ActivatedRouteSnapshot, Resolve, RouterStateSnapshot} from "@angular/router";
import {Observable} from "rxjs";
import {Card} from "../models/card.model";
import {TotobolaService} from "./totobola.service";
import {HomeComponent} from "../components/home/home.component";

@Injectable({
  providedIn: "root"
})
export class AllCardsResolver implements Resolve<Card[]>{

  constructor(private totobolaService: TotobolaService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<Card[]> {
      return this.totobolaService.getPastCards();
  }

}
