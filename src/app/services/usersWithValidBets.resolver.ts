import {Injectable} from "@angular/core";
import {ActivatedRouteSnapshot, Resolve, RouterStateSnapshot} from "@angular/router";
import {Observable} from "rxjs";
import {TotobolaService} from "./totobola.service";

@Injectable({
  providedIn: "root"
})
export class UsersWithValidBetsResolver implements Resolve<any[]>{

  constructor(private totobolaService: TotobolaService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any[]> {
      return this.totobolaService.getUsersWithValidBets();
  }
}
