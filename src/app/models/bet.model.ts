import {Winner} from "./match.model";

export class Bet {
  id?: number;
  bet?: Winner;
  match_id?: number;
  match_number?: number;
  bet_batch?: number;
  user_id?: number;

}
