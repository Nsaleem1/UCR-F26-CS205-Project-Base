import { useEffect, useMemo, useState } from 'react';
import { useHealthData } from '../context/HealthDataContext';

const GOAL_KEY = 'waterGoalOz';
const AMOUNTS = [
  { label: 'Sip', oz: 4 },
  { label: 'Glass', oz: 8 },
  { label: 'Bottle', oz: 16 },
  { label: 'Big bottle', oz: 24 },
];

// Jug geometry: interior runs from y=20 (top of neck) to y=320 (base)
const JUG_TOP = 20;
const JUG_BOTTOM = 320;
const JUG_PATH =
  'M90 20 H150 V50 C150 70 210 80 210 120 V290 Q210 320 180 320 H60 Q30 320 30 290 V120 C30 80 90 70 90 50 Z';
const WAVE_PATH =
  'M-60 0 ' + 'q15 -8 30 0 t30 0 '.repeat(10) + 'V400 H-60 Z';

function loadGoal() {
  try {
    const raw = Number(localStorage.getItem(GOAL_KEY));
    return raw > 0 ? raw : 64;
  } catch {
    return 64;
  }
}

export default function WaterTracker() {
  const { waterEntries: entries, addWaterEntry, deleteWaterEntry } = useHealthData();
  const [goal, setGoal] = useState(loadGoal);
  const [amount, setAmount] = useState(8);
  const [splash, setSplash] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(GOAL_KEY, String(goal));
    } catch {
      /* storage unavailable */
    }
  }, [goal]);

  const today = new Date().toLocaleDateString();
  const todaysEntries = useMemo(
    () => entries.filter((e) => e.date === today),
    [entries, today]
  );
  const total = todaysEntries.reduce((sum, e) => sum + e.oz, 0);
  const pct = Math.min(total / goal, 1);
  const waterY = JUG_BOTTOM - pct * (JUG_BOTTOM - JUG_TOP);

  const logWater = () => {
    addWaterEntry(amount);
    setSplash(true);
    setTimeout(() => setSplash(false), 400);
  };

  const undoLast = () => {
    if (!todaysEntries.length) return;
    deleteWaterEntry(todaysEntries[todaysEntries.length - 1].id);
  };

  const remaining = Math.max(goal - total, 0);

  return (
    <div className="max-w-md mx-auto p-4">
      <style>{`
        @keyframes water-drift { from { transform: translateX(0); } to { transform: translateX(60px); } }
        .water-drift { animation: water-drift 2.4s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .water-drift { animation: none; } }
      `}</style>

      <h2 className="text-2xl font-semibold text-slate-800 mb-1">Water</h2>
      <p className="text-slate-500 mb-4">
        {pct >= 1
          ? 'Goal reached. Nice work.'
          : `${remaining} oz to go today.`}
      </p>

      {/* Jug */}
      <div className="relative mx-auto w-64">
        <svg
          viewBox="0 0 270 340"
          className={`w-full h-auto transition-transform duration-300 ${
            splash ? 'scale-[1.03]' : 'scale-100'
          }`}
          role="img"
          aria-label={`Water jug, ${Math.round(pct * 100)} percent full`}
        >
          <defs>
            <clipPath id="jug-clip">
              <path d={JUG_PATH} />
            </clipPath>
            <linearGradient id="water-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="water-stop-top" />
              <stop offset="1" className="water-stop-bottom" />
            </linearGradient>
          </defs>

          {/* Jug interior */}
          <path d={JUG_PATH} className="jug-glass" />

          {/* Water */}
          <g clipPath="url(#jug-clip)">
            <g
              style={{
                transform: `translateY(${waterY}px)`,
                transition: 'transform 900ms cubic-bezier(.3,.8,.3,1)',
              }}
            >
              <g className="water-drift">
                <path d={WAVE_PATH} fill="url(#water-grad)" />
              </g>
            </g>
          </g>

          {/* Handle */}
          <path
            d="M210 130 C262 130 262 235 210 235"
            fill="none"
            className="jug-stroke"
            strokeWidth="9"
            strokeLinecap="round"
          />

          {/* Jug outline */}
          <path d={JUG_PATH} fill="none" className="jug-stroke" strokeWidth="6" strokeLinejoin="round" />
          <rect x="84" y="8" width="72" height="14" rx="5" className="jug-fill" />

          {/* Quarter marks */}
          {[0.25, 0.5, 0.75].map((q) => {
            const y = JUG_BOTTOM - q * (JUG_BOTTOM - JUG_TOP);
            return (
              <g key={q}>
                <line x1="30" x2="48" y1={y} y2={y} className="jug-stroke" strokeOpacity="0.5" strokeWidth="2" />
                <text x="54" y={y + 4} fontSize="11" className="jug-text">
                  {Math.round(goal * q)} oz
                </text>
              </g>
            );
          })}
        </svg>

        <div className="absolute inset-x-0 bottom-16 text-center pointer-events-none">
          <div className="text-4xl font-bold text-white drop-shadow">{total} oz</div>
          <div className="text-sm text-white/90 drop-shadow">of {goal} oz</div>
        </div>
      </div>

      {/* Amount picker */}
      <div className="grid grid-cols-4 gap-2 mt-6" role="radiogroup" aria-label="Amount to log">
        {AMOUNTS.map((a) => (
          <button
            key={a.oz}
            role="radio"
            aria-checked={amount === a.oz}
            onClick={() => setAmount(a.oz)}
            className={`rounded-lg border px-1 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              amount === a.oz
                ? 'bg-sky-600 border-sky-600 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-sky-50'
            }`}
          >
            <div className="font-medium">{a.label}</div>
            <div className="text-xs opacity-80">{a.oz} oz</div>
          </button>
        ))}
      </div>

      <button
        onClick={logWater}
        className="w-full mt-4 rounded-xl bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white text-lg font-semibold py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-500"
      >
        Log my water (+{amount} oz)
      </button>

      <div className="flex items-center justify-between mt-4 text-sm text-slate-600">
        <label className="flex items-center gap-2">
          Daily goal
          <input
            type="number"
            min="8"
            step="8"
            value={goal}
            onChange={(e) => setGoal(Math.max(Number(e.target.value) || 64, 8))}
            className="w-20 rounded border border-slate-300 px-2 py-1"
          />
          oz
        </label>
        <button
          onClick={undoLast}
          disabled={!todaysEntries.length}
          className="text-sky-700 underline disabled:text-slate-300 disabled:no-underline"
        >
          Undo last
        </button>
      </div>

      {/* Today's log */}
      <div className="mt-6">
        <h3 className="font-medium text-slate-800 mb-2">Today</h3>
        {todaysEntries.length === 0 ? (
          <p className="text-slate-500 text-sm">Nothing logged yet. Tap the button to add your first drink.</p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {[...todaysEntries].reverse().map((e) => (
              <li key={e.id} className="flex justify-between px-3 py-2 text-sm">
                <span className="text-slate-600">{e.time}</span>
                <span className="font-medium text-slate-800">{e.oz} oz</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
