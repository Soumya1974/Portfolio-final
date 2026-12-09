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

  const border = isDark ? 'border-zinc-500' : 'border-zinc-900';

  return (
    <div
      className={`inline-flex items-stretch h-9 font-sans text-xs sm:text-sm select-none border-[1.5px] rounded-[3px] ${border} ${
        isDark ? 'bg-zinc-950' : 'bg-white'
      }`}
    >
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
        className={`inline-flex items-center gap-2 px-3.5 font-semibold transition-colors duration-150 whitespace-nowrap ${
          isFollowing
            ? isDark
              ? 'bg-zinc-900 text-zinc-400 cursor-default'
              : 'bg-zinc-100 text-zinc-600 cursor-default'
            : isDark
              ? 'bg-white text-black hover:bg-zinc-200 cursor-pointer'
              : 'bg-zinc-900 text-white hover:bg-black cursor-pointer'
        } ${isSubmitting ? 'opacity-80' : ''}`}
      >
        {isSubmitting ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : isFollowing ? (
          <UserCheck className="w-3.5 h-3.5" />
        ) : (
          <UserPlus className="w-3.5 h-3.5" />
        )}
        <span>{isFollowing ? 'Following' : 'Follow'}</span>
      </button>

      {/* Dashed divider */}
      <div
        aria-hidden="true"
        className={`self-stretch my-1 border-l border-dashed ${
          isDark ? 'border-zinc-600' : 'border-zinc-400'
        }`}
      />

      {/* Count segment */}
      <div
        ref={infoRef}
        className={`relative inline-flex items-center gap-1.5 pl-3 pr-1.5 whitespace-nowrap ${
          isDark ? 'text-zinc-400' : 'text-zinc-600'
        }`}
      >
        <span
          title={`${(followerCount ?? 0).toLocaleString()} ${followerCount === 1 ? 'follower' : 'followers'}`}
          className={`font-bold tabular-nums ${isDark ? 'text-white' : 'text-black'}`}
        >
          {!hasLoaded && followerCount === null ? (
            <span className="inline-block w-5 h-3.5 animate-pulse bg-zinc-500/40 align-middle" />
          ) : (
            formatFollowerCount(followerCount)
          )}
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
            className={`p-1 rounded-[2px] transition-colors cursor-pointer flex items-center justify-center ${
              isDark
                ? 'text-zinc-500 hover:text-zinc-200'
                : 'text-zinc-400 hover:text-zinc-900'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
          </button>

          {showTooltip && (
            <div
              role="tooltip"
              className={`follow-tip-in absolute top-full mt-3 right-0 w-56 sm:w-64 max-w-[85vw] p-3 rounded-[3px] text-xs leading-relaxed whitespace-normal z-[100] border-[1.5px] select-none ${
                isDark
                  ? 'bg-zinc-900 border-zinc-500 text-zinc-300'
                  : 'bg-white border-zinc-900 text-zinc-800'
              }`}
            >
              You’ll remain anonymous. No personal data will be stored, and once you follow, you won’t be able to unfollow.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}