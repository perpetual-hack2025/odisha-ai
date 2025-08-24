import { ReactNode } from 'react';
import { useDeviceOptimization, getOptimizedTextClasses, getScaledFontSize } from '@/hooks/use-device-optimization';
import { cn } from '@/lib/utils';

interface OptimizedTextProps {
  children: ReactNode;
  className?: string;
  size?: string;
  weight?: 'light' | 'normal' | 'medium' | 'semibold' | 'bold';
  element?: 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  scalable?: boolean;
  performance?: boolean;
}

export function OptimizedText({
  children,
  className = '',
  size = 'text-base',
  weight = 'normal',
  element = 'p',
  scalable = true,
  performance = true,
  ...props
}: OptimizedTextProps) {
  const deviceInfo = useDeviceOptimization();
  const Element = element;
  
  // Get device-optimized classes
  const optimizedClasses = performance ? getOptimizedTextClasses(deviceInfo) : '';
  
  // Get scaled font size if scalable is enabled
  const finalSize = scalable ? getScaledFontSize(size, deviceInfo) : size;
  
  // Weight adjustments for different devices
  const getWeightClass = () => {
    const weightMap = {
      light: 'font-light',
      normal: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
    };
    
    let baseWeight = weightMap[weight];
    
    // Adjust weight for mobile readability
    if (deviceInfo.isMobile && weight === 'normal') {
      baseWeight = 'font-medium';
    }
    
    return baseWeight;
  };
  
  // Line height adjustments based on device
  const getLineHeightClass = () => {
    if (deviceInfo.isMobile) return 'leading-relaxed';
    if (deviceInfo.isTablet) return 'leading-normal';
    return 'leading-normal';
  };
  
  const combinedClassName = cn(
    finalSize,
    getWeightClass(),
    getLineHeightClass(),
    optimizedClasses,
    className
  );

  return (
    <Element className={combinedClassName} {...props}>
      {children}
    </Element>
  );
}

// Specialized components for common use cases
export function OptimizedHeading({
  children,
  level = 1,
  className = '',
  ...props
}: {
  children: ReactNode;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}) {
  const deviceInfo = useDeviceOptimization();
  
  const sizeMap = {
    1: 'text-4xl md:text-6xl',
    2: 'text-3xl md:text-5xl',
    3: 'text-2xl md:text-4xl',
    4: 'text-xl md:text-3xl',
    5: 'text-lg md:text-2xl',
    6: 'text-base md:text-xl',
  };
  
  return (
    <OptimizedText
      element={`h${level}` as any}
      size={sizeMap[level]}
      weight="bold"
      className={cn('font-poppins', className)}
      scalable={false} // Already responsive
      {...props}
    >
      {children}
    </OptimizedText>
  );
}

export function OptimizedParagraph({
  children,
  className = '',
  ...props
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <OptimizedText
      element="p"
      size="text-base"
      weight="normal"
      className={className}
      {...props}
    >
      {children}
    </OptimizedText>
  );
}

export function OptimizedButton({
  children,
  className = '',
  ...props
}: {
  children: ReactNode;
  className?: string;
}) {
  const deviceInfo = useDeviceOptimization();
  
  // Adjust button text size for touch targets
  const buttonSize = deviceInfo.isMobile ? 'text-base' : 'text-sm';
  
  return (
    <OptimizedText
      element="span"
      size={buttonSize}
      weight="medium"
      className={className}
      scalable={false}
      {...props}
    >
      {children}
    </OptimizedText>
  );
}