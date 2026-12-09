import { NgModule, isDevMode } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';


import { AppComponent } from './app.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { CardPageComponent } from './components/card-page/card-page.component';
import { AppRoutingModule } from './app-routing.module';
import {RouterLink, RouterOutlet} from "@angular/router";
import { LoginComponent } from './components/login/login.component';
import {PasswordModule} from "primeng/password";
import {ButtonModule} from "primeng/button";
import {InputTextModule} from "primeng/inputtext";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {HttpClientModule} from "@angular/common/http";
import { HomeComponent } from './components/home/home.component';
import { CardComponent, PadNumberPipe } from './components/card/card.component';
import {TooltipModule} from "primeng/tooltip";
import {RadioButtonModule} from "primeng/radiobutton";
import {StyleClassModule} from "primeng/styleclass";
import {ToastModule} from "primeng/toast";
import {ConfirmPopupModule} from "primeng/confirmpopup";
import {BrowserAnimationsModule} from "@angular/platform-browser/animations";
import { SetResultsComponent } from './components/set-results/set-results.component';
import {CardModule} from "primeng/card";
import { BetsComponent } from './components/bets/bets.component';
import {DividerModule} from "primeng/divider";
import {AccordionModule} from "primeng/accordion";
import {TableModule} from "primeng/table";
import { ProfileComponent } from './components/profile/profile.component';
import { RegisterComponent } from './components/register/register.component';
import {PasswordResetComponent} from "./components/password-reset/password-reset.component";
import {
  PasswordResetConfirmationComponent
} from "./components/password-reset-confirmation/password-reset-confirmation.component";
import { ServiceWorkerModule } from '@angular/service-worker';
import {ProgressSpinnerModule} from "primeng/progressspinner";
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {NgOptimizedImage} from "@angular/common";
import {ApostaComponent} from './components/aposta/aposta.component';


@NgModule({
  declarations: [
    AppComponent,
    CardPageComponent,
    LoginComponent,
    HomeComponent,
    CardComponent,
    PadNumberPipe,
    SetResultsComponent,
    BetsComponent,
    ProfileComponent,
    RegisterComponent,
    PasswordResetComponent,
    PasswordResetConfirmationComponent,
    ApostaComponent
  ],
    imports: [
        BrowserModule,
        BrowserAnimationsModule,
        NgbModule,
        AppRoutingModule,
        RouterOutlet,
        PasswordModule,
        ButtonModule,
        InputTextModule,
        HttpClientModule,
        FormsModule,
        ReactiveFormsModule,
        RouterLink,
        TooltipModule,
        RadioButtonModule,
        StyleClassModule,
        ToastModule,
        ConfirmPopupModule,
        CardModule,
        DividerModule,
        AccordionModule,
        TableModule,
        ServiceWorkerModule.register('ngsw-worker.js', {
            enabled: !isDevMode(),
            // Register the ServiceWorker as soon as the application is stable
            // or after 30 seconds (whichever comes first).
            registrationStrategy: 'registerWhenStable:30000'
        }),
        ProgressSpinnerModule,
        FontAwesomeModule,
        NgOptimizedImage,
    ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
