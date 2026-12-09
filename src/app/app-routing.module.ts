import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {RouterModule, Routes} from "@angular/router";
import {CardPageComponent} from "./components/card-page/card-page.component";
import {LoginComponent} from "./components/login/login.component";
import {HomeComponent} from "./components/home/home.component";
import {isAdmin, loggedIn, notLoggedIn} from "./guards";
import {CardResolver} from "./services/card.resolver";
import {SetResultsComponent} from "./components/set-results/set-results.component";
import {BetsComponent} from "./components/bets/bets.component";
import {AllCardsResolver} from "./services/all-cards.resolver";
import {ScoresResolver} from "./services/scores.resolver";
import {ProfileComponent} from "./components/profile/profile.component";
import {RegisterComponent} from "./components/register/register.component";
import {PasswordResetComponent} from "./components/password-reset/password-reset.component";
import {
  PasswordResetConfirmationComponent
} from "./components/password-reset-confirmation/password-reset-confirmation.component";
import {UsersWithValidBetsResolver} from "./services/usersWithValidBets.resolver";
import {ApostaComponent} from "./components/aposta/aposta.component";


const routes: Routes = [
  { path: 'home', component: HomeComponent, resolve: {currentCard: CardResolver},  canActivate: [loggedIn] },
  { path: 'cards', component: BetsComponent, resolve: {cards: AllCardsResolver, scores: ScoresResolver,
    usersWithValidBets: UsersWithValidBetsResolver},
    canActivate: [loggedIn] },
  { path: 'cards/:cardId/bet/:userId', component: CardPageComponent, resolve: {card: CardResolver}, canActivate: [loggedIn] },
  { path: 'aposta', component: ApostaComponent, canActivate: [loggedIn] },
  { path: 'login', component: LoginComponent, canActivate: [notLoggedIn] },
  { path: 'register', component: RegisterComponent, canActivate: [notLoggedIn] },
  { path: 'password-reset', component: PasswordResetComponent, canActivate: [notLoggedIn] },
  { path: 'password-reset-confirmation/:uuid/:token', component: PasswordResetConfirmationComponent, canActivate: [notLoggedIn] },
  { path: 'profile', component: ProfileComponent, canActivate: [loggedIn] },
  // { path: 'card', component: CardPageComponent, canActivate: [loggedIn] },
  // { path: 'card/:cardId/set_results', component: SetResultsComponent, resolve: {card: CardResolver}, canActivate: [loggedIn, isAdmin]},
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: '**', redirectTo: '/home', pathMatch: 'full' },

]

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule.forRoot(routes,
      { onSameUrlNavigation: "reload" }
    ),
  ]
})
export class AppRoutingModule { }
