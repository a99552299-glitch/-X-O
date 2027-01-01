import { useEffect, useState } from 'react';
import type { Board, Player, WinInfo } from '@/game/types';
import { playClick, unlockAudio } from '@/game/sounds';

interface CellProps {
  value: Player | null;
  index: number;
  winInfo: WinInfo | null;
  disabled: boolean;
  isLastMove: boolean;
  onPlay: (index: number) => void;
}

function Cell({ value, index, winInfo, disabled, isLastMove, onPlay }: CellProps) {
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    if (value) {
      setIsNew(true);
      const t = setTimeout(() => setIsNew(false), 400);
      return () => clearTimeout(t);
    }
  }, [value]);

  const inWinningLine = winInfo?.line.includes(index) ?? false;
  const isX = value === 'X';

  // Fire the click sound on touch start so it plays instantly on mobile,
  // before the ~300ms click event delay.
  const handleTouchStart = (event: React.TouchEvent<HTMLButtonElement>) => {
    if (disabled || value !== null) return;
    unlockAudio();
    playClick();
    // Mark the touch so the subsequent click event doesn't double the sound.
    event.currentTarget.dataset.sounded = '1';
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const el = event.currentTarget;
    if (el.dataset.sounded) {
      // Touch already played the sound; clear the flag and just move.
      delete el.dataset.sounded;
      onPlay(index);
      return;
    }
    if (disabled || value !== null) return;
    unlockAudio();
    playClick();
    onPlay(index);
  };

  return (
    <button
      type="button"
      disabled={disabled || value !== null}
      onClick={handleClick}
      onTouchStart={handleTouchStart}
      aria-label={`مربع ${index + 1}${value ? ` - ${value}` : ''}`}
      className={[
        'group relative aspect-square rounded-2xl select-none',
        'bg-slate-800/60 border border-slate-700/80',
        'flex items-center justify-center',
        'transition-all duration-200',
        !disabled && value === null
          ? 'cursor-pointer hover:bg-slate-700/70 hover:border-teal-500/50 hover:shadow-[0_0_24px_rgba(20,184,166,0.25)] active:scale-95'
          : 'cursor-default',
        inWinningLine ? 'bg-teal-500/20 border-teal-400 shadow-[0_0_30px_rgba(45,212,191,0.5)] win-cell' : '',
        isNew && !inWinningLine ? 'pop-in' : '',
        isLastMove && !inWinningLine ? 'ring-2 ring-teal-400/40' : '',
      ].join(' ')}
    >
      {value && (
        <span
          className={[
            'text-4xl sm:text-5xl md:text-6xl font-black leading-none drop-shadow-lg',
            isX ? 'text-teal-300' : 'text-rose-300',
          ].join(' ')}
        >
          {value}
        </span>
      )}
      {!value && !disabled && (
        <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-20 transition-opacity text-4xl sm:text-5xl font-black text-slate-300">
          ?
        </span>
      )}
    </button>
  );
}

interface GameBoardProps {
  board: Board;
  winInfo: WinInfo | null;
  locked: boolean;
  lastMove: number | null;
  onPlay: (index: number) => void;
}

export function GameBoard({ board, winInfo, locked, lastMove, onPlay }: GameBoardProps) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full">
      {board.map((value, i) => (
        <Cell
          key={i}
          index={i}
          value={value}
          winInfo={winInfo}
          disabled={locked}
          isLastMove={lastMove === i}
          onPlay={onPlay}
        />
      ))}
    </div>
  );
}
