import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link2 } from 'lucide-react';
import YouTubeBanner from './YouTubeBanner';
import FollowButton, { formatFollowerCount } from './FollowButton';
import { useTheme } from '../ThemeContext';

const BACKEND_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
   window.location.hostname === '127.0.0.1')
    ? ''
    : 'https://soumyaa.in');

const FULL_DESCRIPTION =
  "I'm a backend developer by profession, and I also take on freelance projects in my free time.";
const SHORT_DESCRIPTION = 'Backend developer & freelancer';

export default function ProfileHeader() {
  const { isDark } = useTheme();
  const [followerCount, setFollowerCount] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [showMoreLinks, setShowMoreLinks] = useState(false);

  // Fetch initial follower count and follow status by IP
  useEffect(() => {
    let isMounted = true;

    try {
      localStorage.removeItem('has_followed_soumya');
    } catch {
      // Ignore storage errors
    }

    const fetchFollowerStatus = async () => {
      try {
        const { data } = await axios.get(`${BACKEND_URL}/api/followers/status`);
        if (isMounted && data.success) {
          setFollowerCount(typeof data.count === 'number' ? data.count : 0);
          setIsFollowing(Boolean(data.hasFollowed));
        }
      } catch (err) {
        console.warn('Could not fetch follower status from server:', err.response?.data?.error || err.message);
        if (isMounted && followerCount === null) {
          setFollowerCount(0);
        }
      } finally {
        if (isMounted) setHasLoaded(true);
      }
    };

    fetchFollowerStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleFollow = async () => {
    if (isFollowing || isSubmitting) return;
    setIsSubmitting(true);

    try {
      const { data } = await axios.post(`${BACKEND_URL}/api/followers`);
      if (data.success || data.alreadyFollowing) {
        if (typeof data.count === 'number') {
          setFollowerCount(data.count);
        }
        setIsFollowing(true);
      } else {
        throw new Error(data.error || 'Failed to follow');
      }
    } catch (err) {
      console.error('Error while following:', err.response?.data?.error || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full pt-4 sm:pt-6">
      {/* Banner at top, under Navbar */}
      <YouTubeBanner />

      {/* YouTube-style Channel Header Layout: Avatar on Left, Details on Right */}
      <div className="mt-4 sm:mt-6 flex items-start gap-4 sm:gap-6">
        {/* Circular Profile Picture */}
        <div className="relative inline-block flex-shrink-0">
          <div
            className={`w-24 h-24 sm:w-36 sm:h-36 rounded-full overflow-hidden border-2 shadow-md transition-all duration-300 hover:scale-105 ${
              isDark ? 'border-zinc-800 bg-black' : 'border-zinc-200 bg-white'
            }`}
          >
            <img
              src="/images/SoumyaPfp.webp"
              alt="Soumya Ranjan Sahoo"
              className="w-full h-full object-cover grayscale contrast-125 hover:grayscale-0 transition-all duration-500"
              onError={(e) => {
                e.target.src = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Soumya';
              }}
            />
          </div>
          {/* Online Status indicator
          <span
            className={`absolute bottom-1 right-1 sm:bottom-2 sm:right-2 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border-2 shadow-xs transition-colors duration-300 ${
              isDark ? 'bg-zinc-400 border-black' : 'bg-green-200 border-white'
            }`}
            title="Online / Available"
          /> */}
        </div>

        {/* Right Side Details Stack */}
        <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
          {/* Name in previous font style (JetBrains Mono via h1 / font-mono) */}
          <h1
            className={`font-mono text-xl sm:text-3xl font-bold tracking-tight leading-tight transition-colors duration-300 ${
              isDark ? 'text-white' : 'text-black'
            }`}
          >
            Soumya Ranjan Sahoo
          </h1>

          {/* Metadata Line: @1974.soumya • X followers • 22 Years old */}
          <div
            className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs sm:text-sm font-sans ${
              isDark ? 'text-zinc-400' : 'text-zinc-600'
            }`}
          >
            <a
              href="https://www.instagram.com/1974.soumya?stkn=MXU4b3RodGE2d3dpaw=="
              target="_blank"
              rel="noopener noreferrer"
              className={`font-medium transition-colors hover:underline underline-offset-2 ${
                isDark ? 'text-zinc-200 hover:text-white' : 'text-zinc-900 hover:text-black'
              }`}
            >
              @1974.soumya
            </a>
            <span aria-hidden="true">,</span>
            <span
              title={`${(followerCount ?? 0).toLocaleString()} ${followerCount === 1 ? 'follower' : 'followers'}`}
            >
              {!hasLoaded && followerCount === null ? (
                <span className="inline-block w-6 h-3 animate-pulse bg-zinc-500/30 rounded-sm align-middle" />
              ) : (
                `${formatFollowerCount(followerCount)} ${followerCount === 1 ? 'follower' : 'followers'}`
              )}
            </span>
            <span aria-hidden="true">,</span>
            <span>22 Years old</span>
          </div>

          {/* Small description with ...more toggle */}
          <p
            className={`text-xs sm:text-sm leading-relaxed font-sans ${
              isDark ? 'text-zinc-400' : 'text-zinc-600'
            }`}
          >
            {descExpanded ? (
              <>
                {FULL_DESCRIPTION}{' '}
                <button
                  type="button"
                  onClick={() => setDescExpanded(false)}
                  className={`font-semibold cursor-pointer hover:underline ${
                    isDark ? 'text-zinc-200' : 'text-zinc-900'
                  }`}
                >
                  less
                </button>
              </>
            ) : (
              <>
                {SHORT_DESCRIPTION}{' '}
                <button
                  type="button"
                  onClick={() => setDescExpanded(true)}
                  className={`font-semibold cursor-pointer hover:underline ${
                    isDark ? 'text-zinc-200' : 'text-zinc-900'
                  }`}
                >
                  ...more
                </button>
              </>
            )}
          </p>

          {/* YouTube-style Links */}
          <div className="pt-0.5 flex flex-col items-start gap-1">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs sm:text-sm font-sans">
              <a
                href="https://leetcode.com/u/Soumya_1974/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 group"
              >
                <Link2
                  className={`w-3.5 h-3.5 flex-shrink-0 ${
                    isDark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
                />
                <span className="text-sky-500 group-hover:underline underline-offset-2 truncate">
                  LeetCode
                </span>
              </a>
              {!showMoreLinks && (
                <button
                  type="button"
                  onClick={() => setShowMoreLinks(true)}
                  className={`font-semibold cursor-pointer hover:underline underline-offset-2 ${
                    isDark ? 'text-zinc-200' : 'text-zinc-900'
                  }`}
                >
                  and 1 more link
                </button>
              )}
            </div>

            {showMoreLinks && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-sans">
                <a
                  href="https://github.com/Soumya1974"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 group"
                >
                  <Link2
                    className={`w-3.5 h-3.5 flex-shrink-0 ${
                      isDark ? 'text-zinc-400' : 'text-zinc-500'
                    }`}
                  />
                  <span className="text-sky-500 group-hover:underline underline-offset-2 truncate">
                    GitHub
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => setShowMoreLinks(false)}
                  className={`font-semibold cursor-pointer hover:underline underline-offset-2 ${
                    isDark ? 'text-zinc-200' : 'text-zinc-900'
                  }`}
                >
                  less
                </button>
              </div>
            )}
          </div>

          {/* Follow Button & Info (i) Mark */}
          <div className="pt-1.5">
            <FollowButton
              isFollowing={isFollowing}
              isSubmitting={isSubmitting}
              onFollow={handleFollow}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
