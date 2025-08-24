import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X, Cookie, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCookieConsent, cookieUtils } from '@/hooks/use-cookie-consent';

export default function CookieNotification() {
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const { isPending, updateConsent } = useCookieConsent();

  useEffect(() => {
    if (isPending) {
      // Show notification after a short delay for better UX
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isPending]);

  const handleAccept = () => {
    updateConsent('accepted');
    setIsVisible(false);
    
    // You can set essential cookies here if needed
    cookieUtils.setCookie('website_visited', 'true', 365);
  };

  const handleDecline = () => {
    updateConsent('declined');
    setIsVisible(false);
    
    // Clear any non-essential cookies
    cookieUtils.clearNonEssentialCookies();
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="fixed bottom-4 left-4 right-4 z-50 md:left-6 md:right-6 lg:left-auto lg:right-6 lg:max-w-md"
        data-testid="cookie-notification"
      >
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-700 p-4 md:p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Cookie className="h-5 w-5 text-orange-500" />
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm md:text-base">
                Cookie Notice
              </h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              data-testid="cookie-close-button"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Content */}
          <div className="mb-4">
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
              We use cookies to enhance your browsing experience and analyze website traffic. 
              {!showDetails && (
                <span>
                  {' '}By continuing to use our site, you consent to our use of cookies.
                </span>
              )}
            </p>

            {/* Detailed Information */}
            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-slate-600">
                    <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
                      <div>
                        <strong className="text-gray-700 dark:text-gray-300">Essential Cookies:</strong>
                        <br />
                        Required for basic website functionality and user authentication.
                      </div>
                      <div>
                        <strong className="text-gray-700 dark:text-gray-300">Analytics Cookies:</strong>
                        <br />
                        Help us understand how visitors interact with our website.
                      </div>
                      <div>
                        <strong className="text-gray-700 dark:text-gray-300">Preference Cookies:</strong>
                        <br />
                        Remember your settings and preferences for future visits.
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 text-xs"
              data-testid="cookie-details-button"
            >
              <Settings className="h-3 w-3" />
              {showDetails ? 'Hide Details' : 'Cookie Details'}
            </Button>
            
            <div className="flex gap-2 sm:ml-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDecline}
                className="text-xs px-3 py-1.5 border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700"
                data-testid="cookie-decline-button"
              >
                Decline
              </Button>
              <Button
                size="sm"
                onClick={handleAccept}
                className="text-xs px-3 py-1.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white border-0"
                data-testid="cookie-accept-button"
              >
                Accept Cookies
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}