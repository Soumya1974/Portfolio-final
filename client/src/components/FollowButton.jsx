import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { UserCheck, Loader2, Info } from 'lucide-react';
import { useTheme } from '../ThemeContext';

const BACKEND_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
   window.location.hostname === '127.0.0.1')
    ? ''
    : 'https://soumyaa.in');

export const formatFollowerCount = (count) => {
  if (count === null || count === undefined) return '0';
  if (count > 999) {
    return new Intl.NumberFormat('en', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(count);
  }
  return count.toLocaleString();
};

export default function FollowButton({
  isFollowing: controlledFollowing,
  isSubmitting: controlledSubmitting,
  onFollow: controlledOnFollow,
}) {
  const { isDark } = useTheme();
  const [internalFollowing, setInternalFollowing] = useState(false);
  const [internalSubmitting, setInternalSubmitting] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const infoRef = useRef(null);

  const isControlled = typeof controlledOnFollow === 'function';
  const isFollowing = isControlled ? controlledFollowing : internalFollowing;
  const isSubmitting = isControlled ? controlledSubmitting : internalSubmitting;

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

  // Standalone status fetch only if not controlled by ProfileHeader
  useEffect(() => {
    if (isControlled) return;
    let isMounted = true;

    const fetchStatus = async () => {
      try {
        const { data } = await axios.get(`${BACKEND_URL}/api/followers/status`);
        if (isMounted && data.success) {
          setInternalFollowing(Boolean(data.hasFollowed));
        }
      } catch {
        // Ignore
      }
    };

    fetchStatus();
    return () => {
      isMounted = false;
    };
  }, [isControlled]);

  const handleFollow = async () => {
    if (isControlled) {
      controlledOnFollow();
      return;
    }
    if (internalFollowing || internalSubmitting) return;
    setInternalSubmitting(true);
    try {
      const { data } = await axios.post(`${BACKEND_URL}/api/followers`);
      if (data.success || data.alreadyFollowing) {
        setInternalFollowing(true);
      }
    } catch (err) {
      console.error('Error while following:', err.response?.data?.error || err.message);
    } finally {
      setInternalSubmitting(false);
    }
  };

  return (
    <div className="inline-flex items-center gap-2 font-sans select-none">
      {/* YouTube-style Pill Follow / Following Button */}
      <button
        type="button"
        onClick={handleFollow}
        disabled={isFollowing || isSubmitting}
        title={isFollowing ? 'You are following Soumya' : 'Follow Soumya'}
        aria-label={isFollowing ? 'Following Soumya' : 'Follow Soumya'}
        className={`inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
          isFollowing
            ? isDark
              ? 'bg-zinc-900 border border-zinc-800 text-zinc-300 cursor-default'
              : 'bg-zinc-100 border border-zinc-300 text-zinc-700 cursor-default'
            : isDark
              ? 'bg-white text-black hover:bg-zinc-200 active:scale-95 cursor-pointer'
              : 'bg-zinc-900 text-white hover:bg-black active:scale-95 cursor-pointer'
        } ${isSubmitting ? 'opacity-80' : ''}`}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Following...</span>
          </>
        ) : isFollowing ? (
          <>
            <UserCheck className="w-3.5 h-3.5" />
            <span>Following</span>
          </>
        ) : (
          <span>Follow</span>
        )}
      </button>

      {/* Info (i) icon with YouTube-style attached tooltip */}
      <div ref={infoRef} className="relative inline-flex items-center">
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
          className={`p-1.5 rounded-full transition-colors cursor-pointer flex items-center justify-center ${
            isDark
              ? 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900'
              : 'text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100'
          }`}
        >
          <Info className="w-4 h-4" />
        </button>

        {showTooltip && (
          <div
            role="tooltip"
            className={`absolute top-full mt-2 left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 w-56 sm:w-64 max-w-[80vw] p-2.5 sm:p-3 rounded-lg text-xs leading-relaxed whitespace-normal z-[100] shadow-xl border backdrop-blur-md select-none animate-fadeIn ${
              isDark
                ? 'bg-zinc-900/95 border-zinc-800 text-zinc-300 shadow-black/80'
                : 'bg-white/95 border-zinc-200 text-zinc-700 shadow-zinc-400/40'
            }`}
          >
            <p className="text-[11px] sm:text-xs leading-relaxed font-sans">
              You’ll remain anonymous. No personal data will be stored, and once you follow, you won’t be able to unfollow.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
