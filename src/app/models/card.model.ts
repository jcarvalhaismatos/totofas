import {Match} from "./match.model";
import {Bet} from "./bet.model";

export class Card {
  start_date?: Date;
  end_date?: Date;
  id?: number;
  matches?: Match[];
  placed_bet?: boolean; // not in backend
  results_available?: boolean; // not in backend
  bets?: Bet[]; // not in backend
  scores?: any;
}
