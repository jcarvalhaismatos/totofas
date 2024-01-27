import {AfterViewInit, Component, ElementRef, Input, ViewChild} from '@angular/core';
import {TotobolaService} from "../../services/totobola.service";
import {Card} from "../../models/card.model";
import {Match, Winner} from "../../models/match.model";
import {ConfirmationService, MessageService, TooltipOptions} from "primeng/api";
import {CardResolver} from "../../services/card.resolver";
import {Form, FormArray, FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {Router} from "@angular/router";
import { Pipe, PipeTransform } from '@angular/core';
import html2canvas, {Options} from "html2canvas";
import { DateTime } from 'luxon';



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
  @Input() public differentUserPage: boolean = false;
  public lastMatch!: Match;
  // public matches: Match[] | undefined = [];
  public submittable: boolean = false;
  private results: string[] = [];
  public divElement: HTMLDivElement | null = null;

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
    this.card.results_available! = this.card.matches!.some(match => match.winner !== null);
    console.log(this.card)

    // this.card.results_available! = true;

    if (this.card.results_available) {
      // const betOptions = ['HOME', 'DRAW', 'AWAY'];
      for (let i = 0; i < this.card.matches!.length; i++) {
        const match = this.card.matches![i];
        this.results.push(match.winner! ?? 'NULL');
      }
    }
    // get the current datetime in Portugal

    const portugalTimezone = new Date().toLocaleString("en-US", {timeZone: "Europe/Madrid"});
    // console.log(portugalTimezone)


    // new Date()
    const startDayOfWeek = new Date(this.card.start_date?.toString()!)?.getDay();
    let endDate;
    endDate = new Date(new Date(this.card.start_date?.toString()!)?.getTime() + (6 - startDayOfWeek ) * 24 * 60 * 60 * 1000);
    endDate.setHours(14);
    endDate.setMinutes(0);

    // create a luxon date
    const luxonEndDate = DateTime.fromJSDate(endDate);
    console.log('Luxon end date: ', luxonEndDate.toString())

    // console.log('Card end date: ', endDate)
    const lisbonTime = DateTime.local().setZone('Europe/Lisbon');
    console.log('Lisbon time: ', lisbonTime.toString())





    let validDate = lisbonTime < luxonEndDate;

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

      // the pair match_number and bet_batch is unique
      let firstBetsCopy = firstBets!.slice();
for (let i = 0; i < firstBetsCopy.length - 1; i++) {
        if (firstBetsCopy[i].match_number === firstBetsCopy[i + 1].match_number) {
          firstBetsCopy.splice(i, 1);
        }
      }
      firstBets = firstBetsCopy;



      let secondBets = this.card.bets?.filter(bet => bet.bet_batch === 2);
      secondBets!.sort((a, b) => a.match_number! - b.match_number!);

      // the pair match_number and bet_batch is unique
      let secondBetsCopy = secondBets!.slice();
      for (let i = 0; i < secondBetsCopy.length - 1; i++) {
        if (secondBetsCopy[i].match_number === secondBetsCopy[i + 1].match_number) {
          secondBetsCopy.splice(i, 1);
        }
      }
      secondBets = secondBetsCopy;

      console.log(firstBets);
      console.log(secondBets);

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
    this.divElement = this.cardContainer.nativeElement;

    for (let i = 0; i < this.results.length; i++) {
      const result = this.results[i];
      const res = result.toLowerCase();

      if (result !== 'NULL') {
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
      else {
        const options = ['home', 'draw', 'away'];
        for (const option of options) {
          this.cardContainer.nativeElement.querySelector(`#first-bet-match-${i + 1} .${option}-radio-button`)?.classList.add('null-result');
          this.cardContainer.nativeElement.querySelector(`#second-bet-match-${i + 1} .${option}-radio-button`)?.classList.add('null-result');
        }
      }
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

  downloadImage() {
    const dateString = new Date(this.card.start_date!.toString()).toLocaleDateString();
    const viewport = document.querySelector('meta[name=viewport]');
    viewport!.setAttribute('content', 'width=1400, initial-scale=1');
    const promise = html2canvas(this.divElement!,
      {scrollX: 0, scrollY: -window.scrollY, width: this.divElement!.scrollWidth,
        height: this.divElement!.scrollHeight + 75, scale: 2, backgroundColor: '#ffffff', useCORS: true, allowTaint: true,
        ignoreElements: (element) => {
          return element.classList.contains('card-button');
        },

        // windowWidth: '1200px',
        // windowWidth: 120000,
        // windowHeight: 4720,
        onclone: (document, element) => {
        // change the viewport

        //   add the card date at the top has a h1
          const date = document.createElement('h1');
          date.style.textAlign = 'center';
          date.innerText = 'Aposta da semana de ' + dateString;

          // add also the username
          const user = document.createElement('h3');
          user.style.textAlign = 'center';
          user.innerText = 'por: ' + localStorage.getItem('name');
          user.style.fontWeight = '380';

          element.insertBefore(user, element.firstChild);
          element.insertBefore(date, element.firstChild);
        },

      });
    viewport!.setAttribute('content', 'width=device-width, initial-scale=1');

    promise.then((blob) => {
      // blob.toBlob((blob_) => {
        const link = document.createElement('a');
        link.href = blob.toDataURL();
        // link.href = window.URL.createObjectURL(blob_!);
        link.download = 'aposta_' + dateString.replaceAll('\/', '-') + '.png';
        link.click();
      });
    // });
  }


  fillBets() {
    for (const match of this.card.matches!.slice(0, this.card.matches!.length - 1)) {
      // set the value of the form control to the winner of the match

      this.firstBet.controls.at(match.number! - 1)!.setValue('HOME');
      this.secondBet.controls.at(match.number! - 1)!.setValue('AWAY');
    }
  }

  shareImageToWhatsApp() {
    const dateString = new Date(this.card.start_date!.toString()).toLocaleDateString();
    const viewport = document.querySelector('meta[name=viewport]');
    viewport!.setAttribute('content', 'width=1400, initial-scale=1');
    const promise = html2canvas(this.divElement!,
      {scrollX: 0, scrollY: -window.scrollY, width: this.divElement!.scrollWidth,
        height: this.divElement!.scrollHeight + 75, scale: 2, backgroundColor: '#ffffff', useCORS: true,
        ignoreElements: (element) => {
          return element.classList.contains('card-button');
        },

        // windowWidth: '1200px',
        // windowWidth: 120000,
        // windowHeight: 4720,
        onclone: (document, element) => {
          // change the viewport

          //   add the card date at the top has a h1
          const date = document.createElement('h1');
          date.style.textAlign = 'center';
          date.innerText = 'Aposta da semana de ' + dateString;

          // add also the user name
          const user = document.createElement('h3');
          user.style.textAlign = 'center';
          user.innerText = 'por: ' + localStorage.getItem('name');
          user.style.fontWeight = '380';

          element.insertBefore(user, element.firstChild);
          element.insertBefore(date, element.firstChild);
        },

      });

    // const viewport = document.querySelector('meta[name=viewport]');
    viewport!.setAttribute('content', 'width=device-width, initial-scale=1');

    promise.then((blob) => {

      // const link = document.createElement('a');
      // link.href = blob.toDataURL();
      // link.download = 'aposta_'+ dateString.replaceAll('\/', '-')  +'.png';
      // link.click();

      //   share to whatsapp
      const whatsappLink = 'whatsapp://send?text=Olá! Aqui está a minha aposta para a semana de ' + dateString + ':\n' +
        'https://totobola.herokuapp.com/totobola/cards/' + this.card.id;

      const wl = "https://wa.me/?text=Check%20out%20this%20image:%20[" + blob.toDataURL() + "]"

      window.open(wl, '_blank');


    });
  }
}
