import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Trophy, RefreshCw } from 'lucide-react';
import { GameBoard } from '@/components/GameBoard';
import { ModeSelector, difficultyLabels } from '@/components/ModeSelector';
import { getAiMove, getWinner, isFull } from '@/game/ai';
import { fetchScores, resetScores, saveResult, type ScoreTotals } from '@/game/scores';
import {
  initSoundSystem,
  playAiMove,
  playClick,
  playDraw,
  playVictory,
  unlockAudio,
} from '@/game/sounds';
import { SoundControls } from '@/components/SoundControls';
import type { Board, Difficulty, GameMode, Player, WinInfo } from '@/game/types';

const EMPTY_BOARD: Board = Array(9).fill(null);

type Status =
  | { kind: 'playing' }
  | { kind: 'won'; winner: Player; line: number[] }
  | { kind: 'draw' };

function App() {
  const [board, setBoard] = useState<Board>(EMPTY_BOARD);
  const [current, setCurrent] = useState<Player>('X');
  const [mode, setMode] = useState<GameMode>('pvp');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [scores, setScores] = useState<ScoreTotals>({ xWins: 0, oWins: 0, draws: 0 });
  const [scoresLoading, setScoresLoading] = useState(true);
  const [scoresError, setScoresError] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [lastMove, setLastMove] = useState<number | null>(null);
  const [roundKey, setRoundKey] = useState(0);
  const savedRef = useRef(false);
  const soundedEndRef = useRef(false);

  const winInfo: WinInfo | null = getWinner(board);
  const gameOver = winInfo !== null || isFull(board);

  const status: Status = winInfo
    ? { kind: 'won', winner: winInfo.winner, line: winInfo.line }
    : isFull(board)
      ? { kind: 'draw' }
      : { kind: 'playing' };

  const loadScores = useCallback(async (m: GameMode, d: Difficulty) => {
    setScoresLoading(true);
    setScoresError(false);
    try {
      const totals = await fetchScores(m, m === 'ai' ? d : null);
      setScores(totals);
    } catch {
      setScoresError(true);
    } finally {
      setScoresLoading(false);
    }
  }, []);

  useEffect(() => {
    loadScores(mode, difficulty);
  }, [mode, difficulty, loadScores]);

  // Unlock audio on the first interaction anywhere on the page.
  useEffect(() => initSoundSystem(), []);

  // Record the result once per finished round.
  useEffect(() => {
    if (!gameOver || savedRef.current) return;
    savedRef.current = true;
    const winner = winInfo ? winInfo.winner : 'draw';
    saveResult(mode, mode === 'ai' ? difficulty : null, winner)
      .then(() => loadScores(mode, difficulty))
      .catch(() => setScoresError(true));
  }, [gameOver, winInfo, mode, difficulty, loadScores]);

  // End-of-round sound, played exactly once per round.
  useEffect(() => {
    if (!gameOver || soundedEndRef.current) return;
    soundedEndRef.current = true;
    if (winInfo) playVictory();
    else playDraw();
  }, [gameOver, winInfo]);

  const resetBoard = useCallback((nextStarter?: Player) => {
    setBoard(EMPTY_BOARD);
    setCurrent(nextStarter ?? 'X');
    setLastMove(null);
    setAiThinking(false);
    savedRef.current = false;
    soundedEndRef.current = false;
    setRoundKey((k) => k + 1);
  }, []);

  const handleRestart = useCallback(() => {
    resetBoard('X');
  }, [resetBoard]);

  const handleModeChange = useCallback(
    (m: GameMode) => {
      if (m === mode) return;
      setMode(m);
      resetBoard('X');
    },
    [mode, resetBoard],
  );

  const handleDifficultyChange = useCallback(
    (d: Difficulty) => {
      if (d === difficulty) return;
      setDifficulty(d);
      resetBoard('X');
    },
    [difficulty, resetBoard],
  );

  const handleResetScores = useCallback(() => {
    setScores({ xWins: 0, oWins: 0, draws: 0 });
    resetScores(mode, mode === 'ai' ? difficulty : null)
      .then(() => loadScores(mode, difficulty))
      .catch(() => setScoresError(true));
  }, [mode, difficulty, loadScores]);

  // AI turn effect
  useEffect(() => {
    if (mode !== 'ai' || current !== 'O' || gameOver) return;
    setAiThinking(true);
    const timer = setTimeout(() => {
      const move = getAiMove(board, 'O', difficulty);
      setBoard((prev) => {
        if (prev[move] !== null) return prev;
        const next = prev.slice();
        next[move] = 'O';
        return next;
      });
      setLastMove(move);
      setCurrent('X');
      setAiThinking(false);
      playAiMove();
    }, 550);
    return () => clearTimeout(timer);
  }, [board, current, mode, difficulty, gameOver]);

  const play = useCallback(
    (index: number) => {
      if (gameOver || board[index] !== null) return;
      if (mode === 'ai' && current !== 'X') return;
      unlockAudio();
      playClick();
      const next = board.slice();
      next[index] = current;
      setBoard(next);
      setLastMove(index);
      setCurrent(current === 'X' ? 'O' : 'X');
    },
    [board, current, gameOver, mode],
  );

  const statusText = (() => {
    if (status.kind === 'won') {
      if (mode === 'ai') return status.winner === 'X' ? 'لقد فزت! 🎉' : 'فاز الحاسوب!';
      return `فاز اللاعب ${status.winner}! 🎉`;
    }
    if (status.kind === 'draw') return 'تعادل! ⚖️';
    if (mode === 'ai') return aiThinking ? 'الحاسوب يفكر...' : 'دورك';
    return `دور اللاعب ${current}`;
  })();

  const turnColor = current === 'X' ? 'text-teal-300' : 'text-rose-300';

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-slate-900 bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.12),transparent_60%)] text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6"
      style={{ fontFamily: "'Cairo', 'Segoe UI', Tahoma, sans-serif" }}
    >
      <main className="w-full max-w-md mx-auto space-y-5 py-6">
        {/* Header */}
        <header className="text-center">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            <span className="text-teal-300">لعبة</span> إكس أو
          </h1>
          <p className="text-sm text-slate-400 mt-1 font-medium">الكلاسيكية بلمسة عصرية</p>
          <div className="mt-3 flex justify-center">
            <SoundControls />
          </div>
        </header>

        {/* Board card */}
        <section className="bg-slate-800/40 backdrop-blur border border-slate-700/60 rounded-3xl p-4 sm:p-6 shadow-2xl shadow-black/30 space-y-5">
          {/* Status bar */}
          <div
            key={statusText}
            className={`text-center text-lg font-bold fade-in ${status.kind === 'playing' ? turnColor : 'text-amber-300'}`}
          >
            {statusText}
          </div>

          <GameBoard
            key={roundKey}
            board={board}
            winInfo={winInfo}
            locked={gameOver || (mode === 'ai' && current === 'O')}
            lastMove={lastMove}
            onPlay={play}
          />

          {/* Turn indicator */}
          {status.kind === 'playing' && (
            <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
              <span
                className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${current === 'X' ? 'bg-teal-400' : 'bg-rose-400'}`}
              />
              الدور الآن على{' '}
              <span className={`font-black ${turnColor}`}>
                {mode === 'ai' && current === 'O' ? 'الحاسوب' : current}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRestart}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-teal-500 to-cyan-500 text-slate-900 font-black py-3.5 hover:shadow-lg hover:shadow-teal-500/30 active:scale-[0.98] transition-all duration-200"
          >
            <RotateCcw className="w-5 h-5" />
            {gameOver ? 'لعبة جديدة' : 'إعادة تشغيل'}
          </button>
        </section>

        {/* Mode + scoreboard card */}
        <section className="bg-slate-800/40 backdrop-blur border border-slate-700/60 rounded-3xl p-4 sm:p-6 shadow-2xl shadow-black/30">
          <ModeSelector
            mode={mode}
            difficulty={difficulty}
            scores={scores}
            onChangeMode={handleModeChange}
            onChangeDifficulty={handleDifficultyChange}
            onResetScores={handleResetScores}
            disabled={false}
          />
          {scoresError && (
            <p className="text-xs text-rose-300 text-center mt-3 flex items-center justify-center gap-1">
              <RefreshCw className="w-3 h-3" />
              تعذر حفظ النتائج، تحقق من الاتصال
            </p>
          )}
          {scoresLoading && !scoresError && (
            <p className="text-xs text-slate-500 text-center mt-3">جارٍ تحميل النتائج...</p>
          )}
        </section>

        {status.kind === 'won' && (
          <div className="text-center text-amber-300 fade-in flex items-center justify-center gap-2 font-bold">
            <Trophy className="w-5 h-5" />
            {mode === 'ai'
              ? status.winner === 'X'
                ? 'أحسنت! أنت متفوق'
                : `مستوى: ${difficultyLabels[difficulty]}`
              : `مبروك للاعب ${status.winner}!`}
          </div>
        )}

        <footer className="text-center text-xs text-slate-500 pb-2">صُنعت بحب — لعبة إكس أو</footer>
      </main>
    </div>
  );
}

export default App;
