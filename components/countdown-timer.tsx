'use client';

import { useEffect, useState } from 'react';

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// The deal of the month runs until the start of next month, so the
// countdown always shows the time left in the visitor's current month
function endOfMonth(now: Date) {
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
}

function calculateTimeRemaining(): TimeLeft {
  const now = new Date();
  const left = Math.max(Number(endOfMonth(now)) - Number(now), 0);

  return {
    days: Math.floor(left / DAY),
    hours: Math.floor((left % DAY) / HOUR),
    minutes: Math.floor((left % HOUR) / MINUTE),
    seconds: Math.floor((left % MINUTE) / SECOND),
  };
}

const CountdownTimer = () => {
  const [time, setTime] = useState<TimeLeft>();

  useEffect(() => {
    // Calculated on the client only, so the server and browser clocks
    // can't disagree during hydration
    const tick = () => setTime(calculateTimeRemaining());

    tick();
    const timerInterval = setInterval(tick, SECOND);

    return () => clearInterval(timerInterval);
  }, []);

  return (
    <ul
      className='grid max-w-md grid-cols-4 gap-2'
      aria-label='Time left on this deal'
    >
      <StatBox label='Days' value={time?.days} />
      <StatBox label='Hours' value={time?.hours} />
      <StatBox label='Minutes' value={time?.minutes} />
      <StatBox label='Seconds' value={time?.seconds} />
    </ul>
  );
};

// Shows "--" until the first tick, so the layout doesn't jump on load
const StatBox = ({ label, value }: { label: string; value?: number }) => (
  <li className='rounded-lg border border-espresso/15 bg-foam/40 p-3 text-center'>
    <p className='font-heading font-medium text-4xl tabular-nums'>
      {value === undefined ? '--' : String(value).padStart(2, '0')}
    </p>
    <p className='text-xs uppercase tracking-[0.12em] text-roast'>{label}</p>
  </li>
);

export default CountdownTimer;
