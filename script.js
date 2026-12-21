const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav nav');

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});

nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const signalPath = document.querySelector('.run-line');
const signalPlayhead = document.querySelector('.signal-playhead');
const signalScrubber = document.querySelector('.signal-scrubber');
const signalToggle = document.querySelector('.signal-toggle');
const signalChart = document.querySelector('.chart');

if (
  signalPath instanceof SVGPathElement &&
  signalPlayhead instanceof SVGGElement &&
  signalScrubber instanceof HTMLInputElement &&
  signalToggle instanceof HTMLButtonElement &&
  signalChart instanceof HTMLElement
) {
  const playheadLine = signalPlayhead.querySelector('line');
  const playheadDot = signalPlayhead.querySelector('circle');

  if (playheadLine && playheadDot) {
    const pathLength = signalPath.getTotalLength();
    const duration = 10000;
    let progress = 0;
    let isPlaying = !reducedMotion;
    let chartIsVisible = !('IntersectionObserver' in window);
    let frameId = 0;
    let lastFrameTime = 0;

    const renderSignal = () => {
      const point = signalPath.getPointAtLength(progress * pathLength);
      playheadLine.setAttribute('x1', String(point.x));
      playheadLine.setAttribute('x2', String(point.x));
      playheadDot.setAttribute('cx', String(point.x));
      playheadDot.setAttribute('cy', String(point.y));
      signalScrubber.value = String(Math.round(progress * 100));
    };

    const updateToggle = () => {
      signalToggle.textContent = isPlaying ? 'Pause' : 'Play';
      signalToggle.setAttribute('aria-label', `${isPlaying ? 'Pause' : 'Play'} example signal`);
    };

    const animateSignal = timestamp => {
      if (!isPlaying || !chartIsVisible) {
        frameId = 0;
        return;
      }

      if (lastFrameTime) {
        progress = (progress + (timestamp - lastFrameTime) / duration) % 1;
        renderSignal();
      }
      lastFrameTime = timestamp;
      frameId = window.requestAnimationFrame(animateSignal);
    };

    const startSignal = () => {
      isPlaying = true;
      updateToggle();
      if (chartIsVisible && !frameId) {
        lastFrameTime = 0;
        frameId = window.requestAnimationFrame(animateSignal);
      }
    };

    const pauseSignal = () => {
      isPlaying = false;
      lastFrameTime = 0;
      updateToggle();
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    signalToggle.addEventListener('click', () => {
      if (isPlaying) {
        pauseSignal();
      } else {
        startSignal();
      }
    });

    signalScrubber.addEventListener('input', () => {
      pauseSignal();
      progress = Number(signalScrubber.value) / 100;
      renderSignal();
    });

    signalScrubber.addEventListener('focus', pauseSignal);

    if ('IntersectionObserver' in window) {
      const chartObserver = new IntersectionObserver(([entry]) => {
        chartIsVisible = entry.isIntersecting;
        if (chartIsVisible && isPlaying && !frameId) {
          lastFrameTime = 0;
          frameId = window.requestAnimationFrame(animateSignal);
        } else if (!chartIsVisible && frameId) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
          lastFrameTime = 0;
        }
      }, { threshold: 0.1 });
      chartObserver.observe(signalChart);
    }

    renderSignal();
    updateToggle();
    if (chartIsVisible && isPlaying) {
      frameId = window.requestAnimationFrame(animateSignal);
    }
  }
}

if ('IntersectionObserver' in window && !reducedMotion) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
  document.querySelectorAll('.section-head, .problem-copy, .idea-copy, .idea-points, .how-grid, .baseline-copy, .chart, .app-intro, .screens, .difference-list, .team-intro, .team-list, .price-copy, .closing').forEach(element => {
    element.classList.add('reveal');
    observer.observe(element);
  });
}
