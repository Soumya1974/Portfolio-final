import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import ProfileHeader from './components/ProfileHeader';
import HomeAboutSection from './components/HomeAboutSection';
import ProjectsSection from './components/ProjectsSection';
import HobbiesSection from './components/HobbiesSection';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import ConnectSection from './components/ConnectSection';
import TechStackPage from './components/TechStackPage';
import { useTheme } from './ThemeContext';
import GithubActivity from './components/GithubActivity';
import RecentCommits from './components/RecentCommits';
import Footer from './components/Footer';
import GitHubPushChart from './components/GitHubPushChart';

// 6 Slides for Seamless Bi-Directional Infinite Looping:
// [Hobbies-Clone, Home, About, Contact, Hobbies, Home-Clone]
const SLIDES = [
  { id: 'hobbies-clone', page: 'hobbies', isClone: true },
  { id: 'home', page: 'home', isClone: false },
  { id: 'about', page: 'about', isClone: false },
  { id: 'contact', page: 'contact', isClone: false },
  { id: 'hobbies', page: 'hobbies', isClone: false },
  { id: 'home-clone', page: 'home', isClone: true },
];

const PAGES = ['home', 'about', 'contact', 'hobbies'];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [pageLoading, setPageLoading] = useState(true);
  const { isDark } = useTheme();

  const scrollContainerRef = useRef(null);
  const pageRefs = useRef([]);
  const progressBarRef = useRef(null);
  const profileSectionRef = useRef(null);
  const lenisRef = useRef(null);
  const isInternalScrollRef = useRef(false);
  const isResettingRef = useRef(false);
  const isInitializedRef = useRef(false);
  const scrollDebounceTimerRef = useRef(null);
  const lastWheelTimeRef = useRef(0);      // last time ANY wheel event arrived (incl. trackpad inertia)
  const wheelBlockUntilRef = useRef(0);    // ignore leftover wheel events until this timestamp
  const touchActiveRef = useRef(false);    // finger currently on screen

  // Mouse drag refs
  const isMouseDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const startSlideIdxRef = useRef(1);
  const isDraggingRef = useRef(false);
  const didDragRef = useRef(false);

  // Lock initial scroll position to Primary Home (Index 1) BEFORE first paint
  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    if (width > 0) {
      container.classList.add('no-smooth-scroll');
      container.scrollLeft = width * 1;
    }
  }, []);

  // Splash screen timer
  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 850);
    return () => clearTimeout(timer);
  }, []);

  // Buttery smooth vertical scrolling via Lenis
  useEffect(() => {
    if (pageLoading) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [pageLoading]);

  // Smooth scroll persistence: if scrolled past the bottom of the newly active page,
  // smoothly glide into its visible bottom area instead of leaving empty space or jumping
  useEffect(() => {
    if (pageLoading || !isInitializedRef.current) return;
    const primaryIndexMap = { home: 1, about: 2, contact: 3, hobbies: 4 };
    const activeSlideEl = pageRefs.current[primaryIndexMap[activeTab] ?? 1];
    if (!activeSlideEl) return;

    // Temporarily uncollapse the active slide to measure its true height
    activeSlideEl.style.maxHeight = '';
    activeSlideEl.style.overflow = '';

    const headerHeight = 64 + (profileSectionRef.current?.offsetHeight || 0);
    const contentHeight = activeSlideEl.firstElementChild?.offsetHeight || activeSlideEl.scrollHeight;
    const totalPageHeight = headerHeight + contentHeight;
    const maxScrollY = Math.max(0, totalPageHeight - window.innerHeight);

    if (window.scrollY > maxScrollY + 4) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(maxScrollY, { duration: 0.55 });
      } else {
        window.scrollTo({ top: maxScrollY, behavior: 'smooth' });
      }
    }
  }, [activeTab, pageLoading]);

  // When splash ends, make sure Home is locked, run a brief classic sideways peek hint, then enable snapping/smooth scrolling
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    if (width > 0) container.scrollLeft = width * 1;

    if (!pageLoading) {
      let animFrameId = null;
      let startDelayTimer = null;
      let cancelled = false;

      const finishIntro = () => {
        if (container) {
          container.classList.remove('no-smooth-scroll');
        }
        isInternalScrollRef.current = false;
        isInitializedRef.current = true;
      };

      const cancelIntro = () => {
        if (cancelled) return;
        cancelled = true;
        if (startDelayTimer) clearTimeout(startDelayTimer);
        if (animFrameId) cancelAnimationFrame(animFrameId);
        finishIntro();
      };

      // Cancel immediately if user interacts during the hint
      window.addEventListener('pointerdown', cancelIntro, { once: true, passive: true });
      window.addEventListener('touchstart', cancelIntro, { once: true, passive: true });
      window.addEventListener('wheel', cancelIntro, { once: true, passive: true });
      window.addEventListener('keydown', cancelIntro, { once: true, passive: true });

      startDelayTimer = setTimeout(() => {
        if (cancelled || !container) return;
        const w = container.clientWidth || window.innerWidth;
        if (w <= 0) {
          finishIntro();
          return;
        }

        const baseLeft = w * 1;
        const peekOffset = Math.min(64, Math.round(w * 0.14));
        const outDuration = 360;
        const holdDuration = 100;
        const backDuration = 420;
        const totalDuration = outDuration + holdDuration + backDuration;

        isInternalScrollRef.current = true;
        container.classList.add('no-smooth-scroll');

        const easeInOutCubic = (t) =>
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        let startTime = null;
        const step = (timestamp) => {
          if (cancelled || !container) return;
          if (!startTime) startTime = timestamp;
          const elapsed = timestamp - startTime;

          if (elapsed < outDuration) {
            const p = easeInOutCubic(elapsed / outDuration);
            container.scrollLeft = baseLeft + peekOffset * p;
            animFrameId = requestAnimationFrame(step);
          } else if (elapsed < outDuration + holdDuration) {
            container.scrollLeft = baseLeft + peekOffset;
            animFrameId = requestAnimationFrame(step);
          } else if (elapsed < totalDuration) {
            const p = easeInOutCubic((elapsed - outDuration - holdDuration) / backDuration);
            container.scrollLeft = baseLeft + peekOffset * (1 - p);
            animFrameId = requestAnimationFrame(step);
          } else {
            container.scrollLeft = baseLeft;
            finishIntro();
          }
        };

        animFrameId = requestAnimationFrame(step);
      }, 220);

      return () => {
        cancelled = true;
        if (startDelayTimer) clearTimeout(startDelayTimer);
        if (animFrameId) cancelAnimationFrame(animFrameId);
        window.removeEventListener('pointerdown', cancelIntro);
        window.removeEventListener('touchstart', cancelIntro);
        window.removeEventListener('wheel', cancelIntro);
        window.removeEventListener('keydown', cancelIntro);
      };
    }
  }, [pageLoading]);

  // Keep exact page alignment on resize / orientation change
  useEffect(() => {
    const handleResize = () => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const width = container.clientWidth;
      if (width <= 0) return;

      const currentIdx = Math.round(container.scrollLeft / width);
      container.classList.add('no-smooth-scroll');
      container.scrollLeft = width * currentIdx;

      setTimeout(() => {
        if (isInitializedRef.current && container) {
          container.classList.remove('no-smooth-scroll');
        }
      }, 50);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Toggling overflow off/on for one frame cancels native momentum scrolling,
  // so it can't fight our manual scrollLeft change right after a teleport.
  const killMomentumScroll = (container) => {
    const prevOverflow = container.style.overflowX;
    container.style.overflowX = 'hidden';
    void container.offsetHeight; // force reflow
    container.style.overflowX = prevOverflow;
  };

  // Infinite boundary teleport: only runs once the swipe has fully settled
  const checkInfiniteBoundary = () => {
    const container = scrollContainerRef.current;
    if (!container || isResettingRef.current || !isInitializedRef.current) return;
    const width = container.clientWidth;
    if (width <= 0) return;

    // Don't teleport while the user's input (finger, trackpad inertia, mouse drag) is still going
    if (
      touchActiveRef.current ||
      isMouseDownRef.current ||
      Date.now() - lastWheelTimeRef.current < 250
    ) {
      if (scrollDebounceTimerRef.current) clearTimeout(scrollDebounceTimerRef.current);
      scrollDebounceTimerRef.current = setTimeout(checkInfiniteBoundary, 120);
      return;
    }

    const exactIndex = container.scrollLeft / width;
    const roundedIndex = Math.round(exactIndex);

    const teleportTo = (fromIdx, toIdx, pageName) => {
      isResettingRef.current = true;
      wheelBlockUntilRef.current = Date.now() + 500; // swallow any trailing inertia after the jump
      const cloneEl = pageRefs.current[fromIdx];
      const targetEl = pageRefs.current[toIdx];
      if (cloneEl && targetEl) {
        targetEl.scrollTop = cloneEl.scrollTop;
      }

      killMomentumScroll(container);
      container.classList.add('no-smooth-scroll');
      const targetX = width * toIdx;
      container.scrollLeft = targetX;
      void container.offsetHeight; // force synchronous layout
      setActiveTab(pageName);

      setTimeout(() => {
        if (Math.round(container.scrollLeft / width) !== toIdx) {
          container.scrollLeft = targetX;
          void container.offsetHeight;
        }
        requestAnimationFrame(() => {
          container.classList.remove('no-smooth-scroll');
          isResettingRef.current = false;
        });
      }, 150);
    };

    if (roundedIndex === 0 && Math.abs(exactIndex - 0) < 0.04) {
      teleportTo(0, 4, 'hobbies'); // left clone -> primary Hobbies
    } else if (roundedIndex === 5 && Math.abs(exactIndex - 5) < 0.04) {
      teleportTo(5, 1, 'home'); // right clone -> primary Home
    }
  };

  // 3D tilt applied directly to the DOM (no React re-render per frame)
  useEffect(() => {
    if (pageLoading) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    let ticking = false;

    const update3DTransforms = () => {
      const width = container.clientWidth;
      if (width <= 0) return;

      const progress = container.scrollLeft / width;

      // Sync live swipe indicator bar across the 4 primary tabs [1..4]
      if (progressBarRef.current) {
        const normalized = ((progress - 1) % 4 + 4) % 4;
        progressBarRef.current.style.transform = `translateX(${(normalized * 100).toFixed(2)}%)`;
      }

      pageRefs.current.forEach((el, slideIdx) => {
        if (!el) return;
        const diff = slideIdx - progress;
        const absDiff = Math.abs(diff);

        if (absDiff < 0.005) {
          el.style.transform = '';
          el.style.transformOrigin = '';
          el.style.opacity = '';
        } else {
          const rotateY = Math.max(-14, Math.min(14, diff * -12));
          const scale = 1 - Math.min(0.06, absDiff * 0.06);
          const translateZ = -Math.min(40, absDiff * 36);
          const opacity = 1 - Math.min(0.35, absDiff * 0.35);
          const origin = diff > 0.01 ? 'left center' : diff < -0.01 ? 'right center' : 'center center';

          el.style.transform = `perspective(1200px) translateZ(${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          el.style.transformOrigin = origin;
          el.style.opacity = opacity.toFixed(3);
        }

        // Collapse off-screen slides so shorter tabs (About/Contact/Hobbies) don't inherit Home's tall scroll height
        if (absDiff >= 0.99) {
          el.style.maxHeight = '100vh';
          el.style.overflow = 'hidden';
        } else {
          el.style.maxHeight = '';
          el.style.overflow = '';
        }
      });
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          update3DTransforms();
          ticking = false;
        });
        ticking = true;
      }

      // Debounce longer than the snap-settle pause so teleport never fires mid-animation
      if (scrollDebounceTimerRef.current) clearTimeout(scrollDebounceTimerRef.current);
      scrollDebounceTimerRef.current = setTimeout(checkInfiniteBoundary, 140);
    };

    // Modern browsers tell us exactly when scrolling (incl. snapping) has finished
    const handleScrollEnd = () => {
      if (scrollDebounceTimerRef.current) clearTimeout(scrollDebounceTimerRef.current);
      checkInfiniteBoundary();
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    container.addEventListener('scrollend', handleScrollEnd);
    update3DTransforms();

    return () => {
      container.removeEventListener('scroll', handleScroll);
      container.removeEventListener('scrollend', handleScrollEnd);
      if (scrollDebounceTimerRef.current) clearTimeout(scrollDebounceTimerRef.current);
    };
  }, [pageLoading]);

  // Keep Navbar tab in sync while swiping
  useEffect(() => {
    if (pageLoading) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isInternalScrollRef.current || !isInitializedRef.current) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const pageName = entry.target.getAttribute('data-page');
            if (pageName && PAGES.includes(pageName)) {
              setActiveTab(pageName);
            }
          }
        });
      },
      { root: container, threshold: 0.55 }
    );

    pageRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pageLoading]);

  // Navbar click -> smooth scroll to primary page (with snap temporarily disabled so mobile lands dead-center)
  const navScrollTimerRef = useRef(null);
  const handleNavClick = (pageName) => {
    setActiveTab(pageName);
    const primaryIndexMap = { home: 1, about: 2, contact: 3, hobbies: 4 };
    const targetIdx = primaryIndexMap[pageName] ?? 1;

    const container = scrollContainerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    if (width <= 0) return;

    if (navScrollTimerRef.current) clearTimeout(navScrollTimerRef.current);
    isInternalScrollRef.current = true;
    container.classList.add('programmatic-scroll');

    const targetX = width * targetIdx;
    container.scrollTo({ left: targetX, behavior: 'smooth' });

    const finishNavScroll = () => {
      container.removeEventListener('scrollend', finishNavScroll);
      if (navScrollTimerRef.current) clearTimeout(navScrollTimerRef.current);

      const finalWidth = container.clientWidth || width;
      const exactTarget = finalWidth * targetIdx;
      if (Math.abs(container.scrollLeft - exactTarget) > 1) {
        container.classList.add('no-smooth-scroll');
        container.scrollLeft = exactTarget;
        void container.offsetHeight;
        container.classList.remove('no-smooth-scroll');
      }
      container.classList.remove('programmatic-scroll');
      isInternalScrollRef.current = false;
    };

    container.addEventListener('scrollend', finishNavScroll, { once: true });
    navScrollTimerRef.current = setTimeout(finishNavScroll, 750);
  };

  // Wheel / trackpad: exactly one page per gesture, using native smooth scroll
  useEffect(() => {
    if (pageLoading) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    let locked = false;
    let unlockTimer = null;

    const handleWheel = (e) => {
      // Only intercept horizontal gestures (or Shift + wheel); vertical stays vertical
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horizontal) return;
      e.preventDefault();

      // Every horizontal event (even tiny inertia tail ones) keeps the gesture "alive"
      lastWheelTimeRef.current = Date.now();
      clearTimeout(unlockTimer);
      unlockTimer = setTimeout(() => {
        locked = false;
      }, 200);

      // Swallow events during a teleport and for a moment after it
      if (isResettingRef.current || Date.now() < wheelBlockUntilRef.current) {
        locked = true;
        return;
      }

      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 4) return;
      if (locked) return;
      locked = true;

      const width = container.clientWidth;
      if (width <= 0) return;
      const idx = Math.round(container.scrollLeft / width);
      const next = Math.max(0, Math.min(SLIDES.length - 1, idx + (delta > 0 ? 1 : -1)));
      container.scrollTo({ left: next * width, behavior: 'smooth' });
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
      clearTimeout(unlockTimer);
    };
  }, [pageLoading]);

  // Track finger-down so the teleport never fires while a touch swipe is in progress
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const onStart = () => {
      touchActiveRef.current = true;
    };
    const onEnd = () => {
      touchActiveRef.current = false;
      // re-check once the snap animation has had time to settle
      if (scrollDebounceTimerRef.current) clearTimeout(scrollDebounceTimerRef.current);
      scrollDebounceTimerRef.current = setTimeout(checkInfiniteBoundary, 200);
    };

    container.addEventListener('touchstart', onStart, { passive: true });
    container.addEventListener('touchend', onEnd, { passive: true });
    container.addEventListener('touchcancel', onEnd, { passive: true });
    return () => {
      container.removeEventListener('touchstart', onStart);
      container.removeEventListener('touchend', onEnd);
      container.removeEventListener('touchcancel', onEnd);
    };
  }, []);

  // Keyboard arrows (clamped; the clone slides make the loop seamless)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const container = scrollContainerRef.current;
      if (!container || isResettingRef.current) return;
      const width = container.clientWidth;
      if (width <= 0) return;

      const idx = Math.round(container.scrollLeft / width);
      const next =
        e.key === 'ArrowRight'
          ? Math.min(SLIDES.length - 1, idx + 1)
          : Math.max(0, idx - 1);

      isInternalScrollRef.current = true;
      container.scrollTo({ left: next * width, behavior: 'smooth' });
      setTimeout(() => {
        isInternalScrollRef.current = false;
      }, 400);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Mouse drag (desktop): snap is switched off while dragging, then glides one page
  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('a, button, input, textarea, select')) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const width = container.clientWidth || 1;
    isMouseDownRef.current = true;
    isDraggingRef.current = false;
    didDragRef.current = false;
    startXRef.current = e.pageX - container.offsetLeft;
    scrollLeftRef.current = container.scrollLeft;
    startSlideIdxRef.current = Math.round(container.scrollLeft / width);
  };

  const handleMouseMove = (e) => {
    if (!isMouseDownRef.current) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const width = container.clientWidth || 1;
    const walk = (e.pageX - container.offsetLeft - startXRef.current) * 1.2;

    if (Math.abs(walk) > 5 && !isDraggingRef.current) {
      isDraggingRef.current = true;
      didDragRef.current = true;
      container.classList.add('dragging');
    }
    if (isDraggingRef.current) {
      const s = startSlideIdxRef.current;
      const minX = Math.max(0, (s - 1) * width);
      const maxX = Math.min((SLIDES.length - 1) * width, (s + 1) * width);
      container.scrollLeft = Math.max(minX, Math.min(maxX, scrollLeftRef.current - walk));
    }
  };

  const handleMouseUpOrLeave = () => {
    if (!isMouseDownRef.current) return;
    isMouseDownRef.current = false;
    const container = scrollContainerRef.current;
    if (!container || !isDraggingRef.current) {
      didDragRef.current = false;
      return;
    }
    isDraggingRef.current = false;

    const width = container.clientWidth;
    if (width <= 0) {
      container.classList.remove('dragging');
      didDragRef.current = false;
      return;
    }
    const s = startSlideIdxRef.current;
    const delta = container.scrollLeft - s * width;
    const threshold = Math.min(100, width * 0.15);

    let target = s;
    if (delta > threshold) target = Math.min(SLIDES.length - 1, s + 1);
    else if (delta < -threshold) target = Math.max(0, s - 1);

    container.classList.remove('dragging'); // snapping back on
    container.scrollTo({ left: target * width, behavior: 'smooth' });

    // Clear didDragRef after the click event phase so it can never get stuck true
    setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  };

  // Don't fire link/button clicks at the end of a drag
  const handleClickCapture = (e) => {
    if (didDragRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = false;
    }
  };

  const renderPageContent = (pageName, isClone = false) => {
    switch (pageName) {
      case 'home':
        return (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 w-full space-y-6 pb-12 pt-4">
            <div className="relative">
              <div className="relative z-10">
                <HomeAboutSection />
              </div>
            </div>
            <ProjectsSection isClone={isClone} />
            <TechStackPage />
            <GithubActivity />
            <RecentCommits />
            <GitHubPushChart />
            <ConnectSection setActiveTab={handleNavClick} />
          </div>
        );
      case 'about':
        return (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 w-full pb-12 pt-4">
            <AboutSection />
          </div>
        );
      case 'contact':
        return (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 w-full pb-12 pt-4">
            <ContactSection setActiveTab={handleNavClick} />
          </div>
        );
      case 'hobbies':
        return (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 w-full pb-12 pt-4">
            <HobbiesSection />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`min-h-screen font-sans transition-colors duration-300 overflow-x-clip ${
        isDark
          ? 'bg-black text-white selection:bg-white selection:text-black'
          : 'bg-white text-black selection:bg-zinc-900 selection:text-white'
      }`}
    >
      {/* Splash Screen Loading Overlay */}
      {pageLoading && (
        <div
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center transition-opacity duration-300 ${
            isDark ? 'bg-black text-white' : 'bg-white text-black'
          }`}
        >
          <style>{`
            @keyframes waveBounce {
              0%, 60%, 100% { transform: translateY(0); opacity: 0.3; }
              30% { transform: translateY(-10px); opacity: 1; }
            }
            .wave-dot-1 { animation: waveBounce 1.2s infinite ease-in-out 0s; }
            .wave-dot-2 { animation: waveBounce 1.2s infinite ease-in-out 0.2s; }
            .wave-dot-3 { animation: waveBounce 1.2s infinite ease-in-out 0.4s; }
          `}</style>
          <div className="flex items-center space-x-2.5">
            <div className={`w-2.5 h-2.5 rounded-full wave-dot-1 ${isDark ? 'bg-white' : 'bg-black'}`}></div>
            <div className={`w-2.5 h-2.5 rounded-full wave-dot-2 ${isDark ? 'bg-white' : 'bg-black'}`}></div>
            <div className={`w-2.5 h-2.5 rounded-full wave-dot-3 ${isDark ? 'bg-white' : 'bg-black'}`}></div>
          </div>
        </div>
      )}

      {/* Top Navbar Header */}
      <Navbar activeTab={activeTab} setActiveTab={handleNavClick} />

      {/* Profile Section (scrolls vertically with page, stays fixed horizontally during swipes) */}
      <div ref={profileSectionRef} className="w-full z-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 w-full pb-2 sm:pb-4">
          <ProfileHeader />
        </div>
        {/* Interactive Channel Tabs + Live Swipe Progress Track */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 w-full">
          <div className="grid grid-cols-4 font-mono text-xs sm:text-sm">
            {PAGES.map((page) => {
              const isActive = activeTab === page;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => handleNavClick(page)}
                  className={`py-1.5 sm:py-2 text-center transition-colors cursor-pointer ${
                    isActive
                      ? isDark
                        ? 'text-white font-semibold'
                        : 'text-black font-semibold'
                      : isDark
                        ? 'text-zinc-500 hover:text-zinc-300'
                        : 'text-zinc-400 hover:text-zinc-700'
                  }`}
                >
                  {page}
                </button>
              );
            })}
          </div>
          <div className={`relative w-full h-[1px] overflow-hidden ${
            isDark ? 'bg-zinc-900' : 'bg-zinc-200'
          }`}>
            <div
              ref={progressBarRef}
              className={`h-full w-1/4 will-change-transform ${
                isDark ? 'bg-white' : 'bg-black'
              }`}
              style={{ transform: 'translateX(0%)' }}
            />
          </div>
        </div>
      </div>

      {/* Infinite horizontal snap container for content below ProfileHeader */}
      <main
        ref={scrollContainerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onClickCapture={handleClickCapture}
        className={`snap-slider-container w-full items-start select-none cursor-grab active:cursor-grabbing border-0 p-0 m-0 outline-none ring-0 ${
          isDark ? 'bg-black text-white' : 'bg-white text-black'
        }`}
      >
        {SLIDES.map((slide, slideIdx) => (
          <div
            key={slide.id}
            ref={(el) => (pageRefs.current[slideIdx] = el)}
            data-page={slide.page}
            className={`snap-slider-page box-border border-0 p-0 m-0 outline-none ring-0 ${
              isDark ? 'bg-black text-white' : 'bg-white text-black'
            }`}
          >
            {renderPageContent(slide.page, slide.isClone)}
          </div>
        ))}
      </main>
    </div>
  );
}