import { useEffect, useState } from 'react';
import { useDeviceOptimization } from '@/hooks/use-device-optimization';

interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  fontLoadTime: number;
  textRenderingPerformance: 'excellent' | 'good' | 'fair' | 'poor';
}

export function PerformanceMonitor() {
  const deviceInfo = useDeviceOptimization();
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const measurePerformance = () => {
      const startTime = performance.now();
      
      // Measure text rendering performance
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.font = '16px Inter';
        const textMetrics = ctx.measureText('Sample text for performance testing');
        const endTime = performance.now();
        
        const renderTime = endTime - startTime;
        const memoryUsage = (performance as any).memory?.usedJSHeapSize || 0;
        
        let textRenderingPerformance: PerformanceMetrics['textRenderingPerformance'] = 'excellent';
        if (renderTime > 10) textRenderingPerformance = 'poor';
        else if (renderTime > 5) textRenderingPerformance = 'fair';
        else if (renderTime > 2) textRenderingPerformance = 'good';
        
        setMetrics({
          renderTime,
          memoryUsage: Math.round(memoryUsage / 1024 / 1024), // Convert to MB
          fontLoadTime: 0, // Would need font loading API
          textRenderingPerformance,
        });
      }
    };

    // Only show in development or when explicitly enabled
    const showMonitor = localStorage.getItem('show-performance-monitor') === 'true' || 
                       import.meta.env.DEV;
    
    if (showMonitor) {
      setIsVisible(true);
      measurePerformance();
      
      // Update metrics every 5 seconds
      const interval = setInterval(measurePerformance, 5000);
      return () => clearInterval(interval);
    }
  }, []);

  if (!isVisible || !metrics) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-black/80 text-white p-4 rounded-lg text-xs z-50 max-w-xs">
      <h4 className="font-bold mb-2">Performance Monitor</h4>
      <div className="space-y-1">
        <div>Device: {deviceInfo.isMobile ? 'Mobile' : deviceInfo.isTablet ? 'Tablet' : 'Desktop'}</div>
        <div>Screen: {deviceInfo.screenWidth}x{deviceInfo.screenHeight}</div>
        <div>Pixel Ratio: {deviceInfo.pixelRatio}</div>
        <div>Platform: {deviceInfo.platform}</div>
        <div>Render Time: {metrics.renderTime.toFixed(2)}ms</div>
        <div>Memory: {metrics.memoryUsage}MB</div>
        <div className={`Text Performance: ${
          metrics.textRenderingPerformance === 'excellent' ? 'text-green-400' :
          metrics.textRenderingPerformance === 'good' ? 'text-blue-400' :
          metrics.textRenderingPerformance === 'fair' ? 'text-yellow-400' :
          'text-red-400'
        }`}>
          {metrics.textRenderingPerformance}
        </div>
        <div>Touch: {deviceInfo.supportsTouch ? 'Yes' : 'No'}</div>
        <div>Reduced Motion: {deviceInfo.prefersReducedMotion ? 'Yes' : 'No'}</div>
      </div>
      <button
        onClick={() => setIsVisible(false)}
        className="mt-2 text-gray-400 hover:text-white text-xs"
      >
        Hide
      </button>
    </div>
  );
}

// Export utility to enable/disable monitor
export const togglePerformanceMonitor = () => {
  const current = localStorage.getItem('show-performance-monitor') === 'true';
  localStorage.setItem('show-performance-monitor', (!current).toString());
  window.location.reload();
};