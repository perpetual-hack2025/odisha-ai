import { useState, useEffect } from 'react';

interface DeviceInfo {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isRetina: boolean;
  screenWidth: number;
  screenHeight: number;
  pixelRatio: number;
  prefersReducedMotion: boolean;
  supportsTouch: boolean;
  platform: string;
}

export function useDeviceOptimization(): DeviceInfo {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    isRetina: false,
    screenWidth: 1920,
    screenHeight: 1080,
    pixelRatio: 1,
    prefersReducedMotion: false,
    supportsTouch: false,
    platform: 'unknown',
  });

  useEffect(() => {
    const updateDeviceInfo = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const pixelRatio = window.devicePixelRatio || 1;
      
      const isMobile = width <= 768;
      const isTablet = width > 768 && width <= 1024;
      const isDesktop = width > 1024;
      const isRetina = pixelRatio >= 2;
      
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const supportsTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      
      // Detect platform
      let platform = 'unknown';
      if (navigator.userAgent.includes('iPhone') || navigator.userAgent.includes('iPad')) {
        platform = 'ios';
      } else if (navigator.userAgent.includes('Android')) {
        platform = 'android';
      } else if (navigator.userAgent.includes('Windows')) {
        platform = 'windows';
      } else if (navigator.userAgent.includes('Mac')) {
        platform = 'mac';
      } else if (navigator.userAgent.includes('Linux')) {
        platform = 'linux';
      }

      setDeviceInfo({
        isMobile,
        isTablet,
        isDesktop,
        isRetina,
        screenWidth: width,
        screenHeight: height,
        pixelRatio,
        prefersReducedMotion,
        supportsTouch,
        platform,
      });
    };

    // Initial setup
    updateDeviceInfo();

    // Listen for resize events
    window.addEventListener('resize', updateDeviceInfo);
    
    // Listen for orientation changes on mobile
    window.addEventListener('orientationchange', updateDeviceInfo);

    return () => {
      window.removeEventListener('resize', updateDeviceInfo);
      window.removeEventListener('orientationchange', updateDeviceInfo);
    };
  }, []);

  return deviceInfo;
}

// Utility function to get optimized CSS classes based on device
export function getOptimizedTextClasses(deviceInfo: DeviceInfo): string {
  const classes = ['gpu-accelerated'];
  
  if (deviceInfo.isMobile) {
    classes.push('mobile-optimized', 'mobile-font-weight');
  } else if (deviceInfo.isTablet) {
    classes.push('tablet-optimized');
  } else {
    classes.push('desktop-optimized', 'desktop-font-weight');
  }
  
  if (deviceInfo.isRetina) {
    classes.push('retina-optimized');
  }
  
  if (deviceInfo.prefersReducedMotion) {
    classes.push('reduced-motion');
  }
  
  return classes.join(' ');
}

// Font size scaling based on device
export function getScaledFontSize(baseSize: string, deviceInfo: DeviceInfo): string {
  const sizeMap: Record<string, { mobile: string; tablet: string; desktop: string }> = {
    'text-xs': { mobile: 'text-sm', tablet: 'text-xs', desktop: 'text-xs' },
    'text-sm': { mobile: 'text-base', tablet: 'text-sm', desktop: 'text-sm' },
    'text-base': { mobile: 'text-lg', tablet: 'text-base', desktop: 'text-base' },
    'text-lg': { mobile: 'text-xl', tablet: 'text-lg', desktop: 'text-lg' },
    'text-xl': { mobile: 'text-2xl', tablet: 'text-xl', desktop: 'text-xl' },
    'text-2xl': { mobile: 'text-3xl', tablet: 'text-2xl', desktop: 'text-2xl' },
    'text-3xl': { mobile: 'text-4xl', tablet: 'text-3xl', desktop: 'text-3xl' },
    'text-4xl': { mobile: 'text-5xl', tablet: 'text-4xl', desktop: 'text-4xl' },
    'text-5xl': { mobile: 'text-6xl', tablet: 'text-5xl', desktop: 'text-5xl' },
    'text-6xl': { mobile: 'text-7xl', tablet: 'text-6xl', desktop: 'text-6xl' },
  };

  const sizes = sizeMap[baseSize];
  if (!sizes) return baseSize;

  if (deviceInfo.isMobile) return sizes.mobile;
  if (deviceInfo.isTablet) return sizes.tablet;
  return sizes.desktop;
}