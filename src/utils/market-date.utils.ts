const IST_TIMEZONE = 'Asia/Kolkata';
const OPEN_HOUR = 9;
const CLOSE_HOUR = 17;

function getISTNow(): Date {
  const now = new Date();

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) =>
    Number(parts.find(p => p.type === type)?.value);

  return new Date(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
}

export function getNextMarketDate(): {
  executeAtUtc: string;
  executeAtIst: string;
} {
  const date = getISTNow();
  const day = date.getDay();
  const hour = date.getHours();

  // Weekend → next Monday 9 AM IST
  if (day === 0 || day === 6) {
    while (date.getDay() === 0 || date.getDay() === 6) {
      date.setDate(date.getDate() + 1);
    }
    date.setHours(OPEN_HOUR, 0, 0, 0);
  }

  // Before market opens
  else if (hour < OPEN_HOUR) {
    date.setHours(OPEN_HOUR, 0, 0, 0);
  }

  // After market closes
  else if (hour >= CLOSE_HOUR) {
    date.setDate(date.getDate() + 1);
    while (date.getDay() === 0 || date.getDay() === 6) {
      date.setDate(date.getDate() + 1);
    }
    date.setHours(OPEN_HOUR, 0, 0, 0);
  }

  return {
    executeAtUtc: date.toISOString(), // for DB
    executeAtIst: date.toLocaleString('en-IN', {
      timeZone: IST_TIMEZONE,
      hour12: false,
    }), // for UI
  };
}
