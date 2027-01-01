export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[];
export type GameMode = 'pvp' | 'ai';
export type Difficulty = 'easy' | 'medium' | 'impossible';

export interface WinInfo {
  line: number[];
  winner: Player;
}
