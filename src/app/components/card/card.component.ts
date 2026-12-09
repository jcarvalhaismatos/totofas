import {Component, ElementRef, Input, ViewChild} from '@angular/core';
import {TotobolaService} from "../../services/totobola.service";
import {Card} from "../../models/card.model";
import {Match} from "../../models/match.model";
import {ConfirmationService, MessageService, TooltipOptions} from "primeng/api";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import { Pipe, PipeTransform } from '@angular/core';
import { DateTime } from 'luxon';
import * as htmlToImage from 'html-to-image';
import {Router} from "@angular/router";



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
  public cardAvailable: boolean = true;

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
    console.log(this.card);
    if (!this.card || !this.card.matches || this.card.matches!.length === 0) {
      this.cardAvailable = false;
      return;
    }
    this.card.matches!.sort((a, b) => a.number! - b.number!);
    this.lastMatch = this.card.matches![this.card.matches!.length - 1];
    this.card.results_available! = this.card.matches!.some(match => match.winner !== null);
    // console.log(this.card)

    // this.card.results_available! = true;

    if (this.card.results_available) {
      // const betOptions = ['HOME', 'DRAW', 'AWAY'];
      for (let i = 0; i < this.card.matches!.length; i++) {
        const match = this.card.matches![i];
        this.results.push(match.winner! ?? 'NULL');
      }
    }


    // console.log(this.card)
    console.log('this.card.start_date: ', this.card.start_date)

    const startDate = DateTime.fromISO(this.card.start_date!.toString(), {zone: 'Europe/Lisbon'});
    console.log('startDate: ', startDate.toString());
    console.log('startDate.weekday: ', startDate.weekday);
    let endDate;
    // add ?? days and 14 hours to the start date
    // days To add is so that the end date is on a saturday
    const daysToAdd = 6 - (startDate.weekday % 7);
    endDate = DateTime.fromISO(this.card.start_date!.toString(), {zone: 'Europe/Lisbon'}).plus({days: daysToAdd, hours: 14});

    console.log('Luxon end date: ', endDate.toString())

    // console.log('Card end date: ', endDate)
    const lisbonTime = DateTime.local().setZone('Europe/Lisbon');
    console.log('Lisbon time: ', lisbonTime.toString())

    let validDate = lisbonTime < endDate;
    console.log('validDate: ', validDate)

    // log the now date
    const now = DateTime.local();
    console.log('now: ', now.toString());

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

      // console.log(firstBets);
      // console.log(secondBets);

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
    if (!this.cardAvailable) {
      return;
    }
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
    // const promise = html2canvas(this.divElement!,
    //   {scrollX: 0, scrollY: -window.scrollY, width: this.divElement!.scrollWidth,
    //     height: this.divElement!.scrollHeight + 75, scale: 2, backgroundColor: '#ffffff', useCORS: true, allowTaint: true,
    //     ignoreElements: (element) => {
    //       return element.classList.contains('card-button');
    //     },
    //     onclone: (document, element) => {
    //     //   add the card date at the top has a h1
    //       const date = document.createElement('h1');
    //       date.style.textAlign = 'center';
    //       date.innerText = 'Aposta da semana de ' + dateString;
    //
    //       // add also the username
    //       const user = document.createElement('h3');
    //       user.style.textAlign = 'center';
    //       user.innerText = 'por: ' + localStorage.getItem('name');
    //       user.style.fontWeight = '380';
    //
    //       element.insertBefore(user, element.firstChild);
    //       element.insertBefore(date, element.firstChild);
    //     },
    //
    //   });
    const filter = (node: HTMLElement) => {
      const exclusionClasses = ['card-button'];
      return !exclusionClasses.some((classname) => node.classList?.contains(classname));
    }

    //clone this.divEelemnt and add the date and the username
    const clone = this.divElement!.cloneNode(true);
    const date = document.createElement('h1');
    date.style.textAlign = 'center';
    date.innerText = 'Aposta da semana de ' + dateString;

    // add also the username
    const user = document.createElement('h3');
    user.style.textAlign = 'center';
    user.innerText = 'por: ' + localStorage.getItem('name');
    user.style.fontWeight = '380';
    clone.insertBefore(user, clone.firstChild);
    clone.insertBefore(date, clone.firstChild);
    // create a div htmlelement and add the node
    const wrapper = document.createElement('div');
    wrapper.appendChild(clone);
    // console.log(wrapper);
    document.querySelector('body')!.appendChild(wrapper);

    htmlToImage.toJpeg(wrapper , { quality: 0.95, filter: filter, backgroundColor: '#ffffff', width: wrapper.scrollWidth, height: wrapper.scrollHeight + 75})
      .then(function (dataUrl) {
        viewport!.setAttribute('content', 'width=device-width, initial-scale=1');
        const link = document.createElement('a');
        link.download = 'aposta_' + dateString.replaceAll('\/', '-') + '.jpg';
        link.href = dataUrl;
        link.click();

        wrapper.remove();
      });
    // viewport!.setAttribute('content', 'width=device-width, initial-scale=1');

    //remove wrapper

    // promise.then((canvas) => {
    //   setTimeout(() => {
    //     const link = document.createElement('a');
    //     link.href = canvas.toDataURL();
    //     link.download = 'aposta_' + dateString.replaceAll('\/', '-') + '.png';
    //     link.click();
    //   }, 1200);
    // }
    // );
  }

  async downloadImageAlternative() {
    const fileName = this.getImageFileName();
    try {
      const dataUrl = await this.createBetImage();
      const imageBlob = await (await fetch(dataUrl)).blob();
      const imageFile = new File([imageBlob], fileName, {type: 'image/jpeg'});

      if (navigator.share && navigator.canShare?.({files: [imageFile]})) {
        await navigator.share({files: [imageFile], title: 'Aposta'});
        return;
      }

      const imageUrl = URL.createObjectURL(imageFile);
      const link = document.createElement('a');
      link.download = fileName;
      link.href = imageUrl;
      link.click();
      setTimeout(() => URL.revokeObjectURL(imageUrl), 1000);
    } catch (error) {
      if ((error as DOMException).name !== 'AbortError') {
        this.messageService.add({severity: 'error', summary: 'Erro ao guardar aposta', detail: 'Por favor, tente novamente.'});
      }
    }
  }

  async openBetImage() {
    try {
      const image = await this.createBetImage();
      await this.router.navigate(['/aposta'], {state: {image}});
    } catch (error) {
      this.messageService.add({severity: 'error', summary: 'Erro ao abrir aposta', detail: 'Por favor, tente novamente.'});
    }
  }

  private getImageFileName() {
    const dateString = new Date(this.card.start_date!.toString()).toLocaleDateString();
    return 'aposta_' + dateString.replaceAll('/', '-') + '.jpg';
  }

  private async createBetImage(): Promise<string> {
    const dateString = new Date(this.card.start_date!.toString()).toLocaleDateString();
    const viewport = document.querySelector('meta[name=viewport]');
    const originalViewport = viewport?.getAttribute('content');
    viewport?.setAttribute('content', 'width=1400, initial-scale=1');

    const filter = (node: HTMLElement) => {
      return !node.classList?.contains('card-button');
    };
    const clone = this.divElement!.cloneNode(true) as HTMLElement;
    clone.style.width = '1400px';
    clone.style.maxWidth = 'none';
    const date = document.createElement('h1');
    date.style.textAlign = 'center';
    date.innerText = 'Aposta da semana de ' + dateString;

    const user = document.createElement('h3');
    user.style.textAlign = 'center';
    user.innerText = 'por: ' + localStorage.getItem('name');
    user.style.fontWeight = '380';
    clone.insertBefore(user, clone.firstChild);
    clone.insertBefore(date, clone.firstChild);

    const wrapper = document.createElement('div');
    wrapper.style.width = '1400px';
    wrapper.appendChild(clone);
    document.body.appendChild(wrapper);

    try {
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      return await htmlToImage.toJpeg(wrapper, {
        quality: 0.95,
        filter,
        backgroundColor: '#ffffff',
        width: wrapper.scrollWidth,
        height: wrapper.scrollHeight + 75
      });
    } finally {
      wrapper.remove();
      if (viewport && originalViewport) {
        viewport.setAttribute('content', originalViewport);
      }
    }
  }


  fillBets() {
    for (const match of this.card.matches!.slice(0, this.card.matches!.length - 1)) {
      // set the value of the form control to the winner of the match

      this.firstBet.controls.at(match.number! - 1)!.setValue('HOME');
      this.secondBet.controls.at(match.number! - 1)!.setValue('AWAY');
    }
  }
}
