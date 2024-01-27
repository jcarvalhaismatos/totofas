import { Component } from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {Card} from "../../models/card.model";

@Component({
  selector: 'app-bets',
  templateUrl: './bets.component.html',
  styleUrls: ['./bets.component.css']
})
export class BetsComponent {

  public cards: Card[] = [];
  public scores: any[] = [];
  public leaderboard: any[] = [];
  selectedRow: any = {
    userId: Number(localStorage.getItem('id')),
  };

  public totalPenalty: number = 0;

  constructor(private route: ActivatedRoute) {
  }

  ngOnInit(): void {
    this.cards = this.route.snapshot.data["cards"];
    this.scores = this.route.snapshot.data["scores"];
    // console.log(this.cards);
    // console.log(this.scores);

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
          // scoreTotal: score.best_score,
          // super14Count: score.guessed_super ? 1 : 0,
          // gameCount: 1
        });
        this.totalPenalty += Number(score.penalty);
      }
      return acc;
    }, []);

    // console.log(this.leaderboard);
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
}
