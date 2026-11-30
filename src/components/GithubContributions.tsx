'use client';

import { useInView } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';

type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
type Data = { total: number; days: Day[] };
type Tooltip = { x: number; y: number; text: string } | null;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

function parseDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function describe(day: Day) {
  const when = parseDate(day.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const what = day.count === 0 ? 'No contributions' : `${day.count} contribution${day.count === 1 ? '' : 's'}`;
  return `${what} on ${when}`;
}

/** GitHub-style contribution calendar for the last year, rendered in the site's monochrome scale. */
export function GithubContributions({ username }: { username: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [tooltip, setTooltip] = useState<Tooltip>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, margin: '0px 0px -10% 0px' });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json: { total: { lastYear: number }; contributions: Day[] }) =>
        setData({ total: json.total.lastYear, days: json.contributions }),
      )
      .catch((error) => {
        if (error.name !== 'AbortError') setFailed(true);
      });
    return () => controller.abort();
  }, [username]);

  // Group days into week columns (Sunday-first), padding the first week.
  const { weeks, monthLabels } = useMemo(() => {
    if (!data) return { weeks: [] as (Day | null)[][], monthLabels: [] as { col: number; label: string }[] };
    const cells: (Day | null)[] = [];
    const firstWeekday = parseDate(data.days[0].date).getUTCDay();
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    cells.push(...data.days);

    const weeks: (Day | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

    const monthLabels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    weeks.forEach((week, col) => {
      const first = week.find((d): d is Day => d !== null);
      if (!first) return;
      const month = parseDate(first.date).getUTCMonth();
      if (month !== lastMonth) {
        // Skip a label that would collide with the next one at the very start.
        if (col < weeks.length - 2) monthLabels.push({ col, label: MONTHS[month] });
        lastMonth = month;
      }
    });
    if (monthLabels.length > 1 && monthLabels[1].col - monthLabels[0].col < 3) monthLabels.shift();
    return { weeks, monthLabels };
  }, [data]);

  // On narrow screens, start scrolled to the most recent weeks.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const toEnd = () => {
      el.scrollLeft = el.scrollWidth;
    };
    toEnd();
    const observer = new ResizeObserver(toEnd);
    observer.observe(el);
    return () => observer.disconnect();
  }, [weeks]);

  function handlePointer(event: PointerEvent<HTMLDivElement>) {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-tip]');
    const wrap = wrapRef.current;
    if (!target || !wrap) return setTooltip(null);
    const cell = target.getBoundingClientRect();
    const box = wrap.getBoundingClientRect();
    setTooltip({
      x: cell.left - box.left + cell.width / 2,
      y: cell.top - box.top,
      text: target.dataset.tip ?? '',
    });
  }

  const profileUrl = `https://github.com/${username}`;

  return (
    <div className="contrib" ref={wrapRef} data-inview={inView && !!data}>
      <div className="contrib-head">
        <p className="contrib-total">
          {data ? (
            <>
              <strong>{data.total.toLocaleString('en-US')}</strong> contributions in the last year
            </>
          ) : failed ? (
            'Contribution graph unavailable right now'
          ) : (
            'Loading contributions…'
          )}
        </p>
        <a className="contrib-profile" href={profileUrl} target="_blank" rel="noreferrer">
          @{username} <span aria-hidden="true">→</span>
        </a>
      </div>

      <div className="contrib-scroll" ref={scrollRef}>
        <div
          className="contrib-graph"
          role="img"
          aria-label={data ? `${data.total} GitHub contributions in the last year` : 'GitHub contribution graph'}
          onPointerMove={handlePointer}
          onPointerLeave={() => setTooltip(null)}
        >
          <div className="contrib-months" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${weeks.length || 53}, var(--cell))` }}>
            {monthLabels.map((m) => (
              <span key={`${m.label}-${m.col}`} style={{ gridColumn: m.col + 1 }}>
                {m.label}
              </span>
            ))}
          </div>
          <div className="contrib-body" aria-hidden="true">
            <div className="contrib-weekdays">
              {WEEKDAYS.map((label, i) => (
                <span key={i}>{label}</span>
              ))}
            </div>
            <div className="contrib-weeks">
              {data
                ? weeks.map((week, col) => (
                    <div className="contrib-week" key={col}>
                      {week.map((day, row) =>
                        day ? (
                          <span
                            key={day.date}
                            className="contrib-cell"
                            data-level={day.level}
                            data-tip={describe(day)}
                            style={{ '--col': col } as React.CSSProperties}
                          />
                        ) : (
                          <span key={`pad-${row}`} className="contrib-cell contrib-cell-pad" />
                        ),
                      )}
                    </div>
                  ))
                : Array.from({ length: 53 }, (_, col) => (
                    <div className="contrib-week" key={col}>
                      {Array.from({ length: 7 }, (_, row) => (
                        <span key={row} className="contrib-cell contrib-cell-skeleton" />
                      ))}
                    </div>
                  ))}
            </div>
          </div>
        </div>
      </div>

      <div className="contrib-legend" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className="contrib-cell" data-level={level} />
        ))}
        <span>More</span>
      </div>

      {tooltip && (
        <div className="contrib-tooltip" style={{ left: tooltip.x, top: tooltip.y }} role="presentation">
          {tooltip.text}
        </div>
      )}
    </div>
  );
}
