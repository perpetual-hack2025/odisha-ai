import { useEffect, useRef, useCallback } from 'react';

interface PerformanceEntry {
  name: string;
  startTime: number;
  duration: number;
}

export function usePerformanceMonitor() {
  const performanceObserver = useRef<PerformanceObserver | null>(null);

  useEffect(() => {
    // Only monitor in development
    if (process.env.NODE_ENV !== 'development') return;

    try {
      performanceObserver.current = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          // Log slow operations (>100ms)
          if (entry.duration > 100) {
            console.warn(`Slow operation detected: ${entry.name} took ${entry.duration.toFixed(2)}ms`);
          }
        });
      });

      performanceObserver.current.observe({ 
        entryTypes: ['measure', 'navigation', 'resource'] 
      });
    } catch (error) {
      console.warn('Performance monitoring not supported:', error);
    }

    return () => {
      performanceObserver.current?.disconnect();
    };
  }, []);

  const measurePerformance = useCallback((name: string, fn: () => void | Promise<void>) => {
    if (process.env.NODE_ENV !== 'development') {
      return typeof fn === 'function' ? fn() : fn;
    }

    const startMark = `${name}-start`;
    const endMark = `${name}-end`;
    
    performance.mark(startMark);
    
    const result = fn();
    
    if (result instanceof Promise) {
      return result.finally(() => {
        performance.mark(endMark);
        performance.measure(name, startMark, endMark);
      });
    } else {
      performance.mark(endMark);
      performance.measure(name, startMark, endMark);
      return result;
    }
  }, []);

  return { measurePerformance };
}

// Hook for monitoring component render performance
export function useRenderPerformance(componentName: string) {
  const renderCount = useRef(0);
  const lastRenderTime = useRef(performance.now());

  useEffect(() => {
    renderCount.current++;
    const currentTime = performance.now();
    const timeSinceLastRender = currentTime - lastRenderTime.current;
    
    if (process.env.NODE_ENV === 'development') {
      if (timeSinceLastRender < 16.67) { // 60fps = 16.67ms per frame
        console.info(`${componentName} rendered ${renderCount.current} times (${timeSinceLastRender.toFixed(2)}ms since last render)`);
      } else {
        console.warn(`${componentName} slow render: ${timeSinceLastRender.toFixed(2)}ms since last render`);
      }
    }
    
    lastRenderTime.current = currentTime;
  });
}