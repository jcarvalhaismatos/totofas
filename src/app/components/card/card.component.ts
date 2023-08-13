import {AfterViewInit, Component, ElementRef, Input, ViewChild} from '@angular/core';
import {TotobolaService} from "../../services/totobola.service";
import {Card} from "../../models/card.model";
import {Match, Winner} from "../../models/match.model";
import {ConfirmationService, MessageService, TooltipOptions} from "primeng/api";
import {CardResolver} from "../../services/card.resolver";
import {Form, FormArray, FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {Router} from "@angular/router";
import { Pipe, PipeTransform } from '@angular/core';




@Pipe({
  name: 'padNumber',
})
export class PadNumberPipe implements PipeTransform {
  transform(value: number | undefined, width: number = 2): string {
    // if (value! < 10) {
      return value!.toString().padStart(width);
    // } else {
    //   return value!.toString().padStart(width, '0');
    // }
  }
}


@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class CardComponent {
  @ViewChild('cardContainer') cardContainer!: ElementRef;
  @Input()  public card!: Card;
  @Input() public editable: boolean = true;
  public lastMatch!: Match;
  // public matches: Match[] | undefined = [];
  public submittable: boolean = false;
  private results: string[] = [];

  public tooltipOptions: TooltipOptions = {
    tooltipPosition: 'right',
    tooltipStyleClass: 'p-tooltip-custom',
    positionLeft: 6,
    showDelay: 0,
    hideDelay: 50,
  }
  betForm: FormGroup = new FormGroup({});
  get firstBet() {
    return this.betForm.get('firstBet') as FormArray;
  }

  get secondBet() {
    return this.betForm.get('secondBet') as FormArray;
  }

  public submitTooltip: TooltipOptions = {
    tooltipPosition: 'right',
    tooltipLabel: 'Por favor, preencha todos os jogos',
    disabled: this.betForm.status !== "VALID",
    tooltipStyleClass: 'p-tooltip-custom',
    positionLeft: 3,
  }
  constructor(private totobolaService: TotobolaService, private confirmationService: ConfirmationService, private formBuilder: FormBuilder,
              private messageService: MessageService, private router: Router) {

  }

  ngOnInit(): void {
    this.card.matches!.sort((a, b) => a.number! - b.number!);
    this.lastMatch = this.card.matches![this.card.matches!.length - 1];
    this.card.results_available! = this.card.matches!.every(match => match.winner !== null);
    // this.card.results_available! = true;

    if (this.card.results_available) {
      // const betOptions = ['HOME', 'DRAW', 'AWAY'];
      for (let i = 0; i < this.card.matches!.length; i++) {
        const match = this.card.matches![i];
        this.results.push(match.winner!);
      }
    }

    const startDayOfWeek = new Date(this.card.start_date?.toString()!)?.getDay();
    let endDate;
    endDate = new Date(new Date(this.card.start_date?.toString()!)?.getTime() + (6 - startDayOfWeek ) * 24 * 60 * 60 * 1000);
    endDate.setHours(14);
    endDate.setMinutes(0);
    // dont just add 6 days, make it so that it is the next saturday at 14:00 in Portugal
    // endDate = new Date(new Date(this.card.start_date?.toString()!)?.getTime() + (6 - startDayOfWeek ) * 24 * 60 * 60 * 1000);
    // // make it so it follows the portuguese timezone wether it is summer or winter
    //
    // // get wether daylight avings are on or off in Portugal
    // let dst = new Date().getTimezoneOffset() < new Date(new Date().getFullYear(), 1, 1).getTimezoneOffset(); // on January 1st DST is off
    //
    // if (dst) {
    //   console.log('Daylight savings time is on')
    //   endDate.setUTCHours(13, 0);
    // }
    // else {
    //   endDate.setUTCHours(14, 0);
    // }

    // endDate.getutc
    console.log('Card end date: ', endDate)


    let validDate = new Date() < endDate;

    this.submittable = !this.card.placed_bet! && validDate && !this.card.results_available && this.editable;
    this.betForm = this.formBuilder.group({
      firstBet: this.formBuilder.array([]),
      secondBet: this.formBuilder.array([])
    });
    if (!this.card.placed_bet) {
      for (let i = 0; i < this.card.matches!.length - 1; i++) {
        //   add a pair match.number, bet option to firstBet and secondBet
        this.firstBet.push(new FormControl({value: '', disabled: !this.submittable}, Validators.required));
        this.secondBet.push(new FormControl({value: '', disabled: !this.submittable}, Validators.required));
      }
      this.firstBet.push(new FormControl({value: '', disabled: !this.submittable}, Validators.required));
    }
    else {
      let firstBets = this.card.bets?.filter(bet => bet.bet_batch === 1);
      firstBets!.sort((a, b) => a.match_number! - b.match_number!);

      let secondBets = this.card.bets?.filter(bet => bet.bet_batch === 2);
      secondBets!.sort((a, b) => a.match_number! - b.match_number!);

      for (const match of this.card.matches!.slice(0, this.card.matches!.length - 1)) {
        //   add a pair match.number, bet option to firstBet and secondBet
        this.firstBet.push(new FormControl({value: firstBets![match.number! - 1].bet, disabled: true}));
        this.secondBet.push(new FormControl({value: secondBets![match.number! - 1].bet, disabled: true}));
      }
      this.firstBet.push(new FormControl({value: firstBets![this.card.matches!.length - 1].bet, disabled: true}));
    }
  }

  ngAfterViewInit() {
    // console.log(this.results);
    for (let i = 0; i < this.results.length; i++){
      const result = this.results[i];
      const res = result.toLowerCase();
      //   add class "result" to the element #first-bet-match-$i .$res-option
      this.cardContainer.nativeElement.querySelector(`#first-bet-match-${i + 1} .${res}-radio-button`)?.classList.add('result');
      this.cardContainer.nativeElement.querySelector(`#second-bet-match-${i + 1} .${res}-radio-button`)?.classList.add('result');

    //   add not-result to the other two
      const notResult = ['home', 'draw', 'away'].filter(option => option !== res);
      this.cardContainer.nativeElement.querySelector(`#first-bet-match-${i + 1} .${notResult[0]}-radio-button`)?.classList.add('not-result');
      this.cardContainer.nativeElement.querySelector(`#first-bet-match-${i + 1} .${notResult[1]}-radio-button`)?.classList.add('not-result');
      this.cardContainer.nativeElement.querySelector(`#second-bet-match-${i + 1} .${notResult[0]}-radio-button`)?.classList.add('not-result');
      this.cardContainer.nativeElement.querySelector(`#second-bet-match-${i + 1} .${notResult[1]}-radio-button`)?.classList.add('not-result');
    }
  }

  bet(event: any) {
    this.confirmationService.confirm({
      // @ts-ignore
      target: event.target,
      message: 'Tem a certeza? A aposta não poderá ser alterada.',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',

      accept: () => {
        this.totobolaService.placeBet(this.card.id!, this.betForm.value).subscribe({
          next: (data) => {
            this.messageService.add({severity:'success', summary: 'Aposta criada com sucesso', detail: 'Boa sorte!'});

          //   reload page
            // this.router.navigate([this.router.url]);
            window.location.reload();
          },
          error: (error) => {
            console.log(error);
            this.messageService.add({severity:'error', summary: 'Erro ao criar aposta', detail: 'Por favor, tente novamente mais tarde.'});
          }
        });
      },
      reject: () => {
      }
    });
  }


  fillBets() {
    for (const match of this.card.matches!.slice(0, this.card.matches!.length - 1)) {
      // set the value of the form control to the winner of the match

      this.firstBet.controls.at(match.number! - 1)!.setValue('HOME');
      this.secondBet.controls.at(match.number! - 1)!.setValue('AWAY');
    }
  }
}
