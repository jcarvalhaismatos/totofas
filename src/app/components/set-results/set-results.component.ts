import { Component } from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {Card} from "../../models/card.model";
import {ConfirmationService, MessageService, TooltipOptions} from "primeng/api";
import {FormArray, FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {TotobolaService} from "../../services/totobola.service";

@Component({
  selector: 'app-set-results',
  templateUrl: './set-results.component.html',
  styleUrls: ['./set-results.component.css', '../card/card.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class SetResultsComponent {
  public tooltipOptions: TooltipOptions = {
    tooltipPosition: 'right',
    tooltipStyleClass: 'p-tooltip-custom',
    positionLeft: 6,
    showDelay: 0,
    hideDelay: 50,
  }
  resultsForm: FormGroup = new FormGroup({});

  get resultsArray() {
    return this.resultsForm.get('resultsArray') as FormArray;
  }

  public card!: Card;
  constructor(private totobolaService: TotobolaService, private confirmationService: ConfirmationService, private formBuilder: FormBuilder,
              private messageService: MessageService, private router: Router, private route: ActivatedRoute) {

  }
  ngOnInit(): void {
    this.card = this.route.snapshot.data['card'];
    this.card.matches!.sort((a, b) => a.number! - b.number!);
    // console.log(this.card);

    this.resultsForm = this.formBuilder.group({
      resultsArray: this.formBuilder.array([])
    });
    for (const match of this.card.matches!) {
      //   add a pair match.number, bet option to firstBet and secondBet

      this.resultsArray.push(new FormControl('', Validators.required));
    }

  }

  submit(event: any) {
    this.confirmationService.confirm({
      // @ts-ignore
      target: event.target,
      message: 'Tem a certeza? Os resultados não poderão ser alterados.',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',

      accept: () => {
        this.totobolaService.setResults(this.card.id!, this.resultsForm.value).subscribe({
          next: (data) => {
            // console.log(data);
            this.messageService.add({severity:'success', summary: 'Resultados definidos com sucesso', detail: 'A ser redireccionado para a página inicial'});

            this.router.navigate(['/home']);
          },
          error: (error) => {
            console.log(error);
            this.messageService.add({severity:'error', summary: 'Erro ao definir resultados', detail: 'Por favor, tente novamente mais tarde.'});
          }
        });
      },
      reject: () => {
      }
    });
  }
}
