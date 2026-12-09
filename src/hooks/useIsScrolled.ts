import { useEffect, useState } from 'react';

const DEFAULT_THRESHOLD_PX = 8;

const useIsScrolled = (thresholdPx = DEFAULT_THRESHOLD_PX) => {
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > thresholdPx);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > thresholdPx);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [thresholdPx]);

  return isScrolled;
};

export { useIsScrolled };
