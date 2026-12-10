import {Component, signal} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {Card} from "../../models/card.model";
import {TotobolaService} from "../../services/totobola.service";
import { saveAs } from 'file-saver';
import {ConfirmationService, MessageService} from "primeng/api";

@Component({
  selector: 'app-bets',
  templateUrl: './bets.component.html',
  styleUrls: ['./bets.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class BetsComponent {

  public cards: Card[] = [];
  public scores: any[] = [];
  public leaderboard: any[] = [];
  selectedRow: any = {
    userId: Number(localStorage.getItem('id')),
  };

  public totalPenalty: number = 0;
  public isStaff: boolean = false;
  public usersWithValidBets: any[] = [];

  constructor(private route: ActivatedRoute, private totobolaService: TotobolaService,
              private confirmationService: ConfirmationService) {
  }

  ngOnInit(): void {
    this.isStaff = localStorage.getItem('staff') === 'true';
    this.cards = this.route.snapshot.data["cards"];
    this.scores = this.route.snapshot.data["scores"];
    // console.log(this.cards);
    // console.log(this.scores);
    this.usersWithValidBets = this.route.snapshot.data["usersWithValidBets"];

    // get a total of the score.best_score and number of times of the score.best_score for each user_id in score, but store also the user_name
    this.leaderboard = this.scores.reduce((acc: any[], score) => {
      const user = acc.find((user: any) => user.userId === score.user_id);
      if (user) {
        user.penalty += Number(score.penalty);
        this.totalPenalty += Number(score.penalty);
        // user.scoreTotal += score.best_score;
        // user.super14Count +=  (score.guessed_super ? 1 : 0);
        // user.gameCount += 1;
      } else {
        acc.push({
          userId: score.user_id,
          userName: score.user_name,
          penalty: Number(score.penalty),
          validBetsOnLatestCard: this.usersWithValidBets.some(user => user.id === score.user_id),
          // scoreTotal: score.best_score,
          // super14Count: score.guessed_super ? 1 : 0,
          // gameCount: 1
        });
        this.totalPenalty += Number(score.penalty);
      }
      return acc;
    }, []);
  }

  getCardScores(cardId: number | undefined) {
    return this.scores.filter(score => score.card_id === cardId);
  }

  getUserId() {
    return Number(localStorage.getItem('id'));
  }

  cardResultsAvailable(cardId: number | undefined) {
    return this.scores.filter(score => score.card_id === cardId).length > 0;
  }

  downloadExcel(id: number | undefined) {
    this.totobolaService.downloadExcel(id!).subscribe({
      next: (response: any) => {
        const blob = new Blob([response], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
        saveAs(blob, 'resultados_totobola_' + id + '.xlsx');

      },
      error: (error: any) => {
        console.log(error);
      }

    });
  }

  deleteBet(event: any, cardId: number | undefined, userId: any) {
    console.log(event);
    this.confirmationService.confirm({
      // @ts-ignore
      target: event.target,
      message: 'Tem a certeza? A acção não poderá ser revertida.',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',

      accept: () => {
        this.totobolaService.deleteBet(cardId!, userId).subscribe({
          next: (response: any) => {
            console.log(response);
            //   update the score by setting the placed_bet to false
            this.scores = this.scores.map(score => {
              if (score.user_id === userId) {
                score.placed_bet = false;
                score.penalty = 5.00;
                score.best_score = -1;
                score.guessed_super = false;
                score.first_score = -1;
                score.second_score = -1;
              }
              return score;
            });
          },
          error: (error: any) => {
            console.log(error);
          }
        });
      },
      reject: () => {
      }
    });
  }

  deleteLatestBet(event: any, userId: any) {
    this.confirmationService.confirm({
      // @ts-ignore
      target: event.target,
      message: 'Tem a certeza? A acção não poderá ser revertida.',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',

      accept: () => {
        this.totobolaService.deleteLatestBets(userId).subscribe({
          next: (response: any) => {
            console.log(response);
            // update the leaderboard by setting the validBetsOnLatestCard to false
            this.leaderboard = this.leaderboard.map(score => {
              if (score.userId === userId) {
                score.validBetsOnLatestCard = false;
              }
              return score;
            });
          },
          error: (error: any) => {
            console.log(error);
          }
        });
      },
      reject: () => {
      }
    });
  }
}
