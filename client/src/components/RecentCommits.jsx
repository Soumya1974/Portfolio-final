import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { GitCommit, ExternalLink, RefreshCw, GitBranch } from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { getPublicGithubEvents } from '../utils/githubEvents';

const COMMITS_CACHE_KEY = 'gh_recent_commits_Soumya1974_v1';

function readCachedCommits() {
  try {
    const raw = localStorage.getItem(COMMITS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function RecentCommits() {
  const { isDark } = useTheme();
  const [commits, setCommits] = useState(() => readCachedCommits());
  const [loading, setLoading] = useState(() => readCachedCommits().length === 0);
  const [error, setError] = useState(null);

  const fetchGithubCommits = async (forceRefresh = false) => {
    if (commits.length === 0 || forceRefresh) {
      setLoading(true);
    }
    setError(null);
    try {
      const data = await getPublicGithubEvents(forceRefresh);
      const cachedBySha = new Map(readCachedCommits().map((items) => [items.fullSha, items]));

      // Filter for PushEvent events which contain actual pushed commits
      const pushEvents = data.filter((event) => event.type === 'PushEvent').slice(0, 3);

      const commitPromises = pushEvents.map(async (event) => {
        const repoName = event.repo.name;
        const createdAt = event.created_at;
        const refName = event.payload?.ref ? event.payload.ref.replace('refs/heads/', '') : 'main';

        // 1. If payload contains commit details directly in commits array
        if (event.payload && Array.isArray(event.payload.commits) && event.payload.commits.length > 0) {
          const lastCommit = event.payload.commits[event.payload.commits.length - 1];
          const sha = lastCommit.sha || event.payload.head || 'main';
          return {
            sha: sha.substring(0, 7),
            fullSha: sha,
            message: lastCommit.message ? lastCommit.message.split('\n')[0] : `Pushed code to ${refName}`,
            repo: repoName,
            branch: refName,
            date: createdAt,
            url: `https://github.com/${repoName}/commit/${sha}`,
          };
        }

        // 2. If payload contains head SHA, reuse cached message if we already fetched it
        if (event.payload && event.payload.head) {
          const headSha = event.payload.head;
          const cached = cachedBySha.get(headSha);
          if (cached && cached.message && !cached.message.startsWith('Pushed updates to ')) {
            return { ...cached, date: createdAt };
          }

          let commitMessage = `Pushed updates to ${refName}`;
          try {
            const commitRes = await axios.get(
              `https://api.github.com/repos/${repoName}/commits/${headSha}`,
              { timeout: 4000 }
            );
            if (commitRes.data?.commit?.message) {
              commitMessage = commitRes.data.commit.message.split('\n')[0];
            }
          } catch {
            // Fallback message if rate-limited or private repo
          }

          return {
            sha: headSha.substring(0, 7),
            fullSha: headSha,
            message: commitMessage,
            repo: repoName,
            branch: refName,
            date: createdAt,
            url: `https://github.com/${repoName}/commit/${headSha}`,
          };
        }

        return null;
      });

      const resolvedCommits = (await Promise.all(commitPromises)).filter(Boolean).slice(0, 3);
      setCommits(resolvedCommits);
      try {
        localStorage.setItem(COMMITS_CACHE_KEY, JSON.stringify(resolvedCommits));
      } catch {
        // Ignore storage errors
      }
    } catch (err) {
      console.error('Failed to fetch GitHub commits:', err);
      if (commits.length === 0) {
        const isRateLimited = err.response?.status === 403;
        setError(
          isRateLimited
            ? 'GitHub API rate limit reached. Please try again shortly.'
            : 'Unable to load GitHub commits right now.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGithubCommits(false);
  }, []);

  const formatRelativeTime = (dateInput) => {
    const date = new Date(dateInput);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <section className={`pt-6 pb-8 transition-colors duration-300 ${isDark ? 'border-t border-zinc-900' : 'border-t border-zinc-200'
      }`}>
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className={`text-xl font-bold tracking-tight flex items-center gap-2 transition-colors duration-300 ${isDark ? 'text-white' : 'text-zinc-900'
          }`}>
          <GitCommit className="w-5 h-5" />
          <span>Recent Pushed Commits</span>
        </h2>

        <button
          onClick={() => fetchGithubCommits(true)}
          disabled={loading}
          className={`px-2.5 py-1 rounded-md transition-all duration-200 cursor-pointer flex items-center gap-1.5 text-xs font-mono-code ${isDark
              ? 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              : 'text-zinc-600 hover:text-black hover:bg-zinc-100'
            }`}
          title="Refresh activity"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Sync</span>
        </button>
      </div>

      {/* Commit List Container */}
      <div className="relative pl-1 sm:pl-2">
        {loading ? (
          <div className="space-y-6 py-2 pl-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4 animate-pulse">
                <div className={`w-3 h-3 rounded-full mt-1.5 ${isDark ? 'bg-zinc-800' : 'bg-zinc-300'}`} />
                <div className="space-y-2 flex-1">
                  <div className={`h-4 w-2/3 rounded ${isDark ? 'bg-zinc-800/80' : 'bg-zinc-200'}`} />
                  <div className={`h-3 w-1/3 rounded ${isDark ? 'bg-zinc-800/50' : 'bg-zinc-200/60'}`} />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className={`py-4 text-xs font-mono-code text-center ${isDark ? 'text-zinc-400' : 'text-zinc-600'
            }`}>
            <p>{error}</p>
            <button
              onClick={() => fetchGithubCommits(true)}
              className="mt-2 text-gray-500 hover:underline font-semibold"
            >
              Try Again
            </button>
          </div>
        ) : commits.length === 0 ? (
          <p className={`text-xs font-mono-code text-center py-4 ${isDark ? 'text-zinc-500' : 'text-zinc-400'
            }`}>
            No recent public push events found.
          </p>
        ) : (
          <div className="space-y-1 py-0.5">
            {commits.map((item, idx) => (
              <div key={idx} className="group">
                <div className={`p-2.5 rounded-lg transition-colors duration-200 ${
                  isDark ? 'hover:bg-zinc-900/50' : 'hover:bg-zinc-100/70'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
                    <p className={`text-xs sm:text-sm font-medium transition-colors duration-200 ${
                      isDark ? 'text-zinc-200 group-hover:text-white' : 'text-zinc-800 group-hover:text-black'
                    }`}>
                      {item.message}
                    </p>
                    
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center hover:underline gap-1 text-xs font-mono-code flex-shrink-0 transition-colors ${
                        isDark 
                          ? 'text-gray-500 hover:text-white' 
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      <span>{item.sha}</span>
                      <ExternalLink className="w-3 h-3 opacity-80" />
                    </a>
                  </div>

                  {/* Meta Information */}
                  <div className="flex items-center gap-2 mt-1.5 text-[11px] flex-wrap">
                    <span className={`flex items-center gap-1 ${
                      isDark ? 'text-zinc-400' : 'text-zinc-600'
                    }`}>
                      <GitBranch className="w-3 h-3 text-gray-400 opacity-80" />
                      {item.repo}
                    </span>
                    <span className={isDark ? 'text-zinc-700' : 'text-zinc-300'}>•</span>
                    <span className={isDark ? 'text-zinc-500' : 'text-zinc-400'}>
                      {formatRelativeTime(item.date)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
