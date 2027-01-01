import { supabase } from '@/lib/supabase';
import type { Difficulty, GameMode } from './types';

export interface ScoreTotals {
  xWins: number;
  oWins: number;
  draws: number;
}

export async function fetchScores(mode: GameMode, difficulty: Difficulty | null): Promise<ScoreTotals> {
  let query = supabase.from('game_results').select('winner').eq('mode', mode);
  if (mode === 'ai' && difficulty) {
    query = query.eq('difficulty', difficulty);
  }
  const { data, error } = await query;
  if (error) throw error;

  const totals: ScoreTotals = { xWins: 0, oWins: 0, draws: 0 };
  for (const row of data ?? []) {
    if (row.winner === 'X') totals.xWins++;
    else if (row.winner === 'O') totals.oWins++;
    else totals.draws++;
  }
  return totals;
}

export async function saveResult(
  mode: GameMode,
  difficulty: Difficulty | null,
  winner: 'X' | 'O' | 'draw',
): Promise<void> {
  const row: Record<string, unknown> = { mode, winner };
  if (mode === 'ai') row.difficulty = difficulty;
  const { error } = await supabase.from('game_results').insert(row);
  if (error) throw error;
}

export async function resetScores(mode: GameMode, difficulty: Difficulty | null): Promise<void> {
  let query = supabase.from('game_results').delete().eq('mode', mode);
  if (mode === 'ai' && difficulty) {
    query = query.eq('difficulty', difficulty);
  }
  const { error } = await query;
  if (error) throw error;
}
