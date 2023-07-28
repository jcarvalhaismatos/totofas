import {Team} from "./team.model";
export enum Winner {
  HOME = "HOME",
  AWAY = "AWAY",
  DRAW = "DRAW",
  NONE = "NONE"
}
export class Match {
  api_id?: number;
  first_team?: Team;
  second_team?: Team;
  winner?: Winner;
  id?: number;
  number?: number;
  competition?: string;

}
