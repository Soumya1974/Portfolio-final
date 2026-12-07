import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { UserPlus, UserCheck, Loader2, Info } from 'lucide-react';
import { useTheme } from '../ThemeContext';

const BACKEND_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
   window.location.hostname === '127.0.0.1')
    ? ''
    : 'https://soumyaa.in');

const formatFollowerCount = (count) => {
  if (count === null || count === undefined) return '0';
  if (count > 999) {
    return new Intl.NumberFormat('en', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(count);
  }
  return count.toLocaleString();
};

export default function FollowButton() {
  const { isDark } = useTheme();
  const [followerCount, setFollowerCount] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const infoRef = useRef(null);

  // Close tooltip on tapping outside (especially on mobile)
  useEffect(() => {
    if (!showTooltip) return;

    const handlePointerDown = (e) => {
      if (infoRef.current && !infoRef.current.contains(e.target)) {
        setShowTooltip(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [showTooltip]);

  // Fetch initial follower count and status from backend DB by IP
  useEffect(() => {
    let isMounted = true;

    // Clean up any old localStorage key from previous attempts
    try {
      localStorage.removeItem('has_followed_soumya');
    } catch {
      // Ignore in case storage is restricted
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

  const border = isDark ? 'border-zinc-700' : 'border-zinc-300';

  return (
    <div className="inline-flex items-stretch h-9 sm:h-10 font-sans text-xs sm:text-sm select-none">
      <style>{`
        @keyframes followTipIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .follow-tip-in { animation: followTipIn 0.15s ease-out forwards; }
      `}</style>

      {/* Action segment */}
      <button
        type="button"
        onClick={handleFollow}
        disabled={isFollowing || isSubmitting}
        title={isFollowing ? 'You are following Soumya' : 'Follow Soumya'}
        aria-label={isFollowing ? 'Following Soumya' : 'Follow Soumya'}
        className={`inline-flex items-center gap-2 pl-4 pr-4 sm:pl-5 sm:pr-5 font-semibold rounded-l-full border transition-all duration-200 whitespace-nowrap ${
          isFollowing
            ? isDark
              ? 'bg-zinc-900 border-zinc-700 text-zinc-300 cursor-default'
              : 'bg-zinc-100 border-zinc-300 text-zinc-700 cursor-default'
            : isDark
              ? 'bg-white border-white text-black hover:bg-zinc-200 active:scale-[0.97] cursor-pointer'
              : 'bg-zinc-900 border-zinc-900 text-white hover:bg-black active:scale-[0.97] cursor-pointer'
        } ${isSubmitting ? 'opacity-80' : ''}`}
      >
        {isSubmitting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : isFollowing ? (
          <UserCheck className="w-4 h-4" />
        ) : (
          <UserPlus className="w-4 h-4" />
        )}
        <span>{isFollowing ? 'Following' : 'Follow'}</span>
      </button>

      {/* Count segment (attached to the button) */}
      <div
        ref={infoRef}
        className={`relative inline-flex items-center gap-1.5 pl-3 pr-2 sm:pl-4 sm:pr-3 -ml-px rounded-r-full border whitespace-nowrap transition-colors duration-300 ${border} ${
          isDark ? 'bg-zinc-950 text-zinc-400' : 'bg-white text-zinc-600'
        }`}
      >
        <span
          title={`${(followerCount ?? 0).toLocaleString()} ${followerCount === 1 ? 'follower' : 'followers'}`}
          className={`font-bold tabular-nums ${isDark ? 'text-white' : 'text-black'}`}
        >
          {!hasLoaded && followerCount === null ? (
            <span className="inline-block w-5 h-3.5 animate-pulse bg-zinc-500/40 rounded-sm align-middle" />
          ) : (
            formatFollowerCount(followerCount)
          )}
        </span>
        <span className="hidden sm:inline">
          {followerCount === 1 ? 'follower' : 'followers'}
        </span>

        {/* Info icon + tooltip */}
        <div className="relative inline-flex items-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowTooltip((prev) => !prev);
            }}
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            onFocus={() => setShowTooltip(true)}
            onBlur={() => setShowTooltip(false)}
            aria-label="Follower anonymity information"
            className={`p-1 rounded-full transition-colors cursor-pointer flex items-center justify-center ${
              isDark
                ? 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800'
                : 'text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100'
            }`}
          >
            <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {showTooltip && (
            <div
              role="tooltip"
              className={`follow-tip-in absolute top-full mt-3 right-0 w-56 sm:w-64 max-w-[85vw] p-3 rounded-lg text-xs leading-relaxed whitespace-normal z-[100] shadow-2xl border select-none ${
                isDark
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-300 shadow-black/80'
                  : 'bg-white border-zinc-200 text-zinc-700 shadow-zinc-400/40'
              }`}
            >
              You’ll remain anonymous. No personal data will be stored, and once you follow, you won’t be able to unfollow.
              <div
                className={`absolute right-2.5 bottom-full w-2 h-2 translate-y-1 rotate-45 border-l border-t ${
                  isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'
                }`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}