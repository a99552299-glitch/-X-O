import { useState } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';
import {
  getSoundEnabled,
  getSoundVolume,
  setSoundEnabled,
  setSoundVolume,
  playClick,
} from '@/game/sounds';

export function SoundControls() {
  const [on, setOn] = useState(getSoundEnabled());
  const [vol, setVol] = useState(getSoundVolume());
  const [open, setOpen] = useState(false);

  const toggle = () => {
    const next = !on;
    setOn(next);
    setSoundEnabled(next);
    if (next) playClick();
  };

  return (
    <div className="flex items-center gap-2" dir="rtl">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={on}
        aria-label={on ? 'إيقاف الصوت' : 'تشغيل الصوت'}
        title={on ? 'الصوت مفعّل' : 'الصوت مغلق'}
        className={[
          'flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold border transition-all duration-200 active:scale-95',
          on
            ? 'bg-teal-500/15 text-teal-300 border-teal-500/40 hover:bg-teal-500/25'
            : 'bg-slate-800/70 text-slate-500 border-slate-700 hover:text-slate-300',
        ].join(' ')}
      >
        {on ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        {on ? 'الصوت مفعّل' : 'الصوت مغلق'}
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="مستوى الصوت"
          title="مستوى الصوت"
          className="flex items-center justify-center rounded-xl p-2.5 bg-slate-800/70 text-slate-300 border border-slate-700 hover:bg-slate-700/70 active:scale-95 transition-all duration-200"
        >
          <Music className="w-4 h-4" />
        </button>
        {open && (
          <div className="absolute top-full mt-2 left-0 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl shadow-black/50 p-3 w-48 z-20 fade-in">
            <label className="block text-xs font-bold text-slate-300 mb-2 text-right">
              مستوى الصوت: {Math.round(vol * 100)}%
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(vol * 100)}
              onChange={(e) => {
                const v = Number(e.target.value) / 100;
                setVol(v);
                setSoundVolume(v);
              }}
              className="w-full accent-teal-400"
              dir="ltr"
            />
          </div>
        )}
      </div>
    </div>
  );
}
