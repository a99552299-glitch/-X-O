import { Sparkles, Users, Bot, Trash2 } from 'lucide-react';
import type { Difficulty, GameMode } from '@/game/types';
import type { ScoreTotals } from '@/game/scores';

interface ModeSelectorProps {
  mode: GameMode;
  difficulty: Difficulty;
  scores: ScoreTotals;
  onChangeMode: (mode: GameMode) => void;
  onChangeDifficulty: (difficulty: Difficulty) => void;
  onResetScores: () => void;
  disabled: boolean;
}

const difficultyLabels: Record<Difficulty, string> = {
  easy: 'سهل',
  medium: 'متوسط',
  impossible: 'مستحيل',
};

export function ModeSelector({
  mode,
  difficulty,
  scores,
  onChangeMode,
  onChangeDifficulty,
  onResetScores,
  disabled,
}: ModeSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChangeMode('pvp')}
          className={[
            'flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200',
            mode === 'pvp'
              ? 'bg-teal-500 text-slate-900 shadow-lg shadow-teal-500/30'
              : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/70 border border-slate-700',
            disabled ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-0.5',
          ].join(' ')}
        >
          <Users className="w-4 h-4" />
          لاعبان
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChangeMode('ai')}
          className={[
            'flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200',
            mode === 'ai'
              ? 'bg-teal-500 text-slate-900 shadow-lg shadow-teal-500/30'
              : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/70 border border-slate-700',
            disabled ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-0.5',
          ].join(' ')}
        >
          <Bot className="w-4 h-4" />
          ضد الحاسوب
        </button>
      </div>

      {mode === 'ai' && (
        <div className="grid grid-cols-3 gap-2 fade-in">
          {(['easy', 'medium', 'impossible'] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              disabled={disabled}
              onClick={() => onChangeDifficulty(d)}
              className={[
                'rounded-lg px-2 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-1',
                difficulty === d
                  ? 'bg-slate-100 text-slate-900 shadow-md'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/70 border border-slate-700',
                disabled ? 'opacity-50 cursor-not-allowed' : '',
              ].join(' ')}
            >
              {d === 'impossible' && <Sparkles className="w-3.5 h-3.5" />}
              {difficultyLabels[d]}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2" dir="rtl">
        <ScoreCard label="فوز X" value={scores.xWins} colorClass="text-teal-300 border-teal-500/40" />
        <ScoreCard label="فوز O" value={scores.oWins} colorClass="text-rose-300 border-rose-500/40" />
        <ScoreCard label="تعادل" value={scores.draws} colorClass="text-amber-300 border-amber-500/40" />
      </div>

      <button
        type="button"
        onClick={onResetScores}
        className="flex items-center justify-center gap-2 w-full rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-rose-300 hover:bg-slate-800/70 border border-slate-700/60 transition-all duration-200"
      >
        <Trash2 className="w-3.5 h-3.5" />
        تصفير النتائج
      </button>
    </div>
  );
}

function ScoreCard({ label, value, colorClass }: { label: string; value: number; colorClass: string }) {
  return (
    <div className={`rounded-xl border bg-slate-800/50 px-2 py-3 text-center ${colorClass}`}>
      <div className="text-2xl font-black tabular-nums">{value}</div>
      <div className="text-[11px] font-medium text-slate-400 mt-0.5">{label}</div>
    </div>
  );
}

export { difficultyLabels };
