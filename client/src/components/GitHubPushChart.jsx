import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { GitBranch, ExternalLink } from 'lucide-react';
import { useTheme } from '../ThemeContext';

const GITHUB_USERNAME = 'Soumya1974';

// Chart geometry (SVG viewBox units)
const W = 700;
const H = 200;
const PAD_X = 16;
const PAD_T = 14;
const PAD_B = 10;

export default function GitHubPushChart() {
  const { isDark } = useTheme();
  const [pushData, setPushData] = useState([]);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredBar, setHoveredBar] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const eventsRes = await axios.get(
          `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=100`
        );
        const events = eventsRes.data;

        // Push counts per day (last 14 days)
        const now = new Date();
        const days = [];
        for (let i = 13; i >= 0; i--) {
          const d = new Date(now);
          d.setDate(d.getDate() - i);
          const key = d.toISOString().split('T')[0];
          days.push({
            date: key,
            count: 0,
            label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          });
        }

        events
          .filter((e) => e.type === 'PushEvent')
          .forEach((event) => {
            const eventDate = new Date(event.created_at).toISOString().split('T')[0];
            const dayEntry = days.find((d) => d.date === eventDate);
            if (dayEntry) dayEntry.count += event.payload?.commits?.length || 1;
          });

        setPushData(days);

        // Unique recently worked repos
        const repoMap = new Map();
        events.forEach((event) => {
          const name = event.repo.name;
          if (!repoMap.has(name)) {
            repoMap.set(name, {
              name: name.split('/').pop(),
              fullName: name,
              lastActive: new Date(event.created_at),
              eventType: event.type,
            });
          }
        });
        setRepos(Array.from(repoMap.values()).slice(0, 5));
      } catch (err) {
        console.error('Failed to fetch GitHub data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const maxCount = Math.max(...pushData.map((d) => d.count), 1);
  const n = pushData.length;

  const xAt = (i) => (n > 1 ? PAD_X + (i * (W - 2 * PAD_X)) / (n - 1) : W / 2);
  const yAt = (v) => PAD_T + (1 - v / maxCount) * (H - PAD_T - PAD_B);

  const points = pushData.map((d, i) => ({ x: xAt(i), y: yAt(d.count), ...d }));
  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

  const ticks = maxCount >= 2 ? [0, Math.round(maxCount / 2), maxCount] : [0, maxCount];

  const formatRelativeTime = (date) => {
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const gridColor = isDark ? '#27272a' : '#e4e4e7';
  const lineColor = isDark ? '#e4e4e7' : '#27272a';
  const dotFill = isDark ? '#000000' : '#ffffff';

  // Skeleton loader
  if (loading) {
    return (
      <section
        className={`pt-6 pb-6 border-t transition-colors duration-300 ${
          isDark ? 'border-zinc-900' : 'border-zinc-100'
        }`}
      >
        <div className="flex items-center gap-2 mb-4">
          <div className={`w-5 h-5 rounded ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'} animate-pulse`} />
          <div className={`h-5 w-40 rounded ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'} animate-pulse`} />
        </div>
        <div
          className={`rounded-xl border p-4 ${
            isDark ? 'border-zinc-900 bg-zinc-950/80' : 'border-zinc-200 bg-white'
          }`}
        >
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 h-40 flex items-end gap-1">
              {Array.from({ length: 14 }).map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-sm animate-pulse ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}
                  style={{ height: `${20 + Math.random() * 60}%` }}
                />
              ))}
            </div>
            <div className="lg:w-48 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`h-10 rounded ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'} animate-pulse`} />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`pt-6 pb-6 border-t transition-colors duration-300 ${
        isDark ? 'border-zinc-900' : 'border-zinc-100'
      }`}
    >
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <h2
          className={`text-xl font-bold tracking-tight flex items-center gap-2 transition-colors duration-300 ${
            isDark ? 'text-white' : 'text-black'
          }`}
        >
          Push Activity
        </h2>
        <span
          className={`font-mono-code text-xs transition-colors duration-300 ${
            isDark ? 'text-zinc-500' : 'text-zinc-400'
          }`}
        >
          Last 14 days
        </span>
      </div>

      {/* Main Card */}
      <div
        className={`rounded-xl border transition-colors duration-300 ${
          isDark ? 'border-zinc-900 bg-zinc-950/80' : 'border-zinc-200 bg-white'
        }`}
      >
        <div className="flex flex-col lg:flex-row">
          {/* Chart Area */}
          <div className="flex-1 min-w-0 p-4 sm:p-5">
            {n === 0 ? (
              <p className={`text-xs font-mono-code ${isDark ? 'text-zinc-600' : 'text-zinc-400'}`}>
                Couldn't load push activity right now.
              </p>
            ) : (
              <div className="relative pl-7">
                {/* SVG + overlays share one relative box so percentages line up */}
                <div className="relative">
                  <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
                    {/* Horizontal grid lines */}
                    {ticks.map((t) => (
                      <line
                        key={t}
                        x1={0}
                        x2={W}
                        y1={yAt(t)}
                        y2={yAt(t)}
                        stroke={gridColor}
                        strokeWidth="1"
                      />
                    ))}

                    {/* Straight line graph */}
                    {n > 1 && (
                      <polyline
                        points={polyline}
                        fill="none"
                        stroke={lineColor}
                        strokeWidth="2"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                    )}

                    {/* Data points */}
                    {points.map((p, idx) => {
                      const isHovered = hoveredBar === idx;
                      return (
                        <g key={p.date}>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="16"
                            fill="transparent"
                            onMouseEnter={() => setHoveredBar(idx)}
                            onMouseLeave={() => setHoveredBar(null)}
                            onClick={() => setHoveredBar(isHovered ? null : idx)}
                            style={{ cursor: 'pointer' }}
                          />
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isHovered ? 5.5 : 4}
                            fill={dotFill}
                            stroke={lineColor}
                            strokeWidth="2"
                            style={{ pointerEvents: 'none', transition: 'r 150ms' }}
                          />
                        </g>
                      );
                    })}
                  </svg>

                  {/* Y-axis labels */}
                  {ticks.map((t) => (
                    <span
                      key={t}
                      className={`absolute -left-7 w-5 text-right font-mono-code ${
                        isDark ? 'text-zinc-600' : 'text-zinc-400'
                      }`}
                      style={{
                        top: `${(yAt(t) / H) * 100}%`,
                        transform: 'translateY(-50%)',
                        fontSize: '10px',
                      }}
                    >
                      {t}
                    </span>
                  ))}

                  {/* Tooltip */}
                  {hoveredBar !== null && points[hoveredBar] && (
                    <div
                      className={`absolute px-2 py-1 rounded text-[10px] font-mono-code whitespace-nowrap z-10 pointer-events-none ${
                        isDark ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-800 text-white'
                      }`}
                      style={{
                        left: `${(points[hoveredBar].x / W) * 100}%`,
                        top: `${(points[hoveredBar].y / H) * 100}%`,
                        transform: 'translate(-50%, calc(-100% - 10px))',
                      }}
                    >
                      {points[hoveredBar].count} push{points[hoveredBar].count !== 1 ? 'es' : ''} ·{' '}
                      {points[hoveredBar].label}
                    </div>
                  )}
                </div>

                {/* X-axis date labels (every 3rd) */}
                <div className="relative h-4 mt-2">
                  {points.map((p, idx) =>
                    idx % 3 === 0 ? (
                      <span
                        key={p.date}
                        className={`absolute font-mono-code whitespace-nowrap ${
                          isDark ? 'text-zinc-600' : 'text-zinc-400'
                        }`}
                        style={{
                          left: `${(p.x / W) * 100}%`,
                          transform: 'translateX(-50%)',
                          fontSize: '10px',
                        }}
                      >
                        {p.label}
                      </span>
                    ) : null
                  )}
                </div>
              </div>
            )}

            {/* Summary stats row */}
            <div
              className={`flex items-center gap-4 mt-3 pt-3 border-t text-xs font-mono-code ${
                isDark ? 'border-zinc-800/60 text-zinc-500' : 'border-zinc-100 text-zinc-400'
              }`}
            >
              <span>{pushData.reduce((s, d) => s + d.count, 0)} total pushes</span>
              <span>·</span>
              <span>
                {pushData.filter((d) => d.count > 0).length}/{pushData.length} active days
              </span>
            </div>
          </div>

          {/* Right sidebar — Recent Repos */}
          <div
            className={`lg:w-56 xl:w-64 p-4 sm:p-5 border-t lg:border-t-0 lg:border-l flex flex-col ${
              isDark ? 'border-zinc-900' : 'border-zinc-200'
            }`}
          >
            <h3
              className={`text-xs font-bold uppercase tracking-wider mb-3 transition-colors duration-300 ${
                isDark ? 'text-zinc-400' : 'text-zinc-500'
              }`}
            >
              Recent Repos
            </h3>

            <div className="space-y-2 flex-1">
              {repos.length === 0 ? (
                <p className={`text-xs font-mono-code ${isDark ? 'text-zinc-600' : 'text-zinc-400'}`}>
                  No recent activity
                </p>
              ) : (
                repos.map((repo, idx) => (
                  <a
                    key={idx}
                    href={`https://github.com/${repo.fullName}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    draggable={false}
                    className={`block p-2 rounded-lg transition-colors duration-200 group ${
                      isDark ? 'hover:bg-zinc-900/60' : 'hover:bg-zinc-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <GitBranch
                        className={`w-3.5 h-3.5 flex-shrink-0 ${
                          isDark ? 'text-zinc-600' : 'text-zinc-400'
                        }`}
                      />
                      <span
                        className={`text-xs font-medium truncate transition-colors duration-200 ${
                          isDark
                            ? 'text-zinc-300 group-hover:text-white'
                            : 'text-zinc-700 group-hover:text-black'
                        }`}
                      >
                        {repo.name}
                      </span>
                      <ExternalLink
                        className={`w-3 h-3 ml-auto flex-shrink-0 opacity-0 group-hover:opacity-60 transition-opacity ${
                          isDark ? 'text-zinc-500' : 'text-zinc-400'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[10px] font-mono-code ml-5.5 block mt-0.5 ${
                        isDark ? 'text-zinc-600' : 'text-zinc-400'
                      }`}
                    >
                      {formatRelativeTime(repo.lastActive)}
                    </span>
                  </a>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}