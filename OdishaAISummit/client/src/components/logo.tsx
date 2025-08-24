import { useState } from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  animated?: boolean;
}

export default function Logo({ 
  className = '', 
  size = 'md', 
  showText = true,
  animated = false 
}: LogoProps) {
  const [isHovered, setIsHovered] = useState(false);

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-xl',
    xl: 'text-2xl'
  };

  return (
    <div 
      className={`flex items-center gap-3 ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Logo SVG */}
      <div className={`relative ${sizeClasses[size]} flex-shrink-0`}>
        <svg
          viewBox="0 0 120 120"
          className={`w-full h-full transition-transform duration-300 ${
            animated && isHovered ? 'scale-110' : ''
          }`}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background circle with gradient */}
          <defs>
            <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B35" />
              <stop offset="50%" stopColor="#F7931E" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
            
            <linearGradient id="neuralGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>

            <linearGradient id="cultureGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>

            {/* Animated glow effect */}
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Main circle background */}
          <circle 
            cx="60" 
            cy="60" 
            r="58" 
            fill="url(#bgGradient)"
            className={`${animated ? 'animate-pulse' : ''}`}
          />

          {/* Odisha-inspired decorative pattern (Kalinga art style) */}
          <g transform="translate(60,60)">
            {/* Traditional lotus petals pattern */}
            <g fill="url(#cultureGradient)" opacity="0.7">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                <g key={i} transform={`rotate(${angle})`}>
                  <path
                    d="M 0,-45 Q -8,-35 0,-25 Q 8,-35 0,-45 Z"
                    className={`${animated && isHovered ? 'animate-bounce' : ''}`}
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                </g>
              ))}
            </g>

            {/* AI Neural Network Pattern */}
            <g stroke="url(#neuralGradient)" strokeWidth="2" fill="none" opacity="0.9">
              {/* Central neural node */}
              <circle cx="0" cy="0" r="4" fill="url(#neuralGradient)" />
              
              {/* Neural connections */}
              <g className={`${animated ? 'animate-spin' : ''}`} style={{ animationDuration: '20s' }}>
                {/* Inner ring of nodes */}
                {[0, 60, 120, 180, 240, 300].map((angle, i) => {
                  const x = Math.cos((angle * Math.PI) / 180) * 15;
                  const y = Math.sin((angle * Math.PI) / 180) * 15;
                  return (
                    <g key={`inner-${i}`}>
                      <line x1="0" y1="0" x2={x} y2={y} strokeWidth="1.5" opacity="0.8" />
                      <circle cx={x} cy={y} r="2.5" fill="url(#neuralGradient)" />
                    </g>
                  );
                })}

                {/* Outer ring of nodes */}
                {[30, 90, 150, 210, 270, 330].map((angle, i) => {
                  const x = Math.cos((angle * Math.PI) / 180) * 25;
                  const y = Math.sin((angle * Math.PI) / 180) * 25;
                  const innerX = Math.cos(((angle - 30) * Math.PI) / 180) * 15;
                  const innerY = Math.sin(((angle - 30) * Math.PI) / 180) * 15;
                  return (
                    <g key={`outer-${i}`}>
                      <line x1={innerX} y1={innerY} x2={x} y2={y} strokeWidth="1" opacity="0.6" />
                      <circle cx={x} cy={y} r="2" fill="url(#neuralGradient)" />
                    </g>
                  );
                })}
              </g>
            </g>

            {/* Central "O" for Odisha with AI circuit pattern */}
            <g>
              <circle 
                cx="0" 
                cy="0" 
                r="12" 
                fill="none" 
                stroke="white" 
                strokeWidth="3"
                className={`${animated && isHovered ? 'animate-ping' : ''}`}
              />
              
              {/* AI circuit lines inside the O */}
              <g stroke="white" strokeWidth="1" opacity="0.8">
                <path d="M -6,-6 L 6,6 M -6,6 L 6,-6" />
                <path d="M -8,0 L 8,0 M 0,-8 L 0,8" />
              </g>
            </g>
          </g>

        </svg>

        {/* Floating AI particles effect */}
        {animated && (
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-blue-400 rounded-full animate-ping"
                style={{
                  top: `${20 + (i * 10)}%`,
                  left: `${15 + (i * 12)}%`,
                  animationDelay: `${i * 0.5}s`,
                  animationDuration: '2s'
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Logo Text */}
      {showText && (
        <div className="flex flex-col">
          <h1 className={`font-bold text-gray-900 dark:text-white leading-tight ${textSizes[size]}`}>
            <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
              Odisha
            </span>{' '}
            <span className="bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent">
              AI Summit
            </span>
          </h1>
          {size !== 'sm' && (
            <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
              December 21, 2025
            </p>
          )}
        </div>
      )}
    </div>
  );
}