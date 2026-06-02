export type Rarity = "Золото" | "Серебро" | "Бронза";
export type PlayerRole =
  | "Левый нападающий"
  | "Центральный нападающий"
  | "Правый нападающий"
  | "Левый защитник"
  | "Правый защитник"
  | "Вратарь";

export type PlaceValue = "" | "-" | "1" | "2" | "3";

export type Season = {
  team: string;
  season: string;
  league: string;
  games: number;
  goals?: number;
  assists?: number;
  points?: number;
  conceded?: number;
  reliability?: number;
  regularPlace: PlaceValue;
  playoffPlace: PlaceValue;
};

export type Player = {
  rarity: Rarity | "";
  firstName: string;
  lastName: string;
  team: string;
  birthDate: string;
  number: number;
  height: number;
  weight: number;
  hand: "Левый хват" | "Правый хват" | "";
  role: PlayerRole | "";
  seasons: Season[];
  frontPhoto: string;
  backPhoto: string;
};
