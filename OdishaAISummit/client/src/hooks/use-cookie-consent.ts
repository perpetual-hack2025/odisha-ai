import { useState, useEffect } from 'react';

const COOKIE_CONSENT_KEY = 'odisha-ai-summit-cookie-consent';

export type CookieConsentStatus = 'accepted' | 'declined' | 'pending';

export function useCookieConsent() {
  const [consentStatus, setConsentStatus] = useState<CookieConsentStatus>('pending');

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (consent === 'accepted') {
      setConsentStatus('accepted');
    } else if (consent === 'declined') {
      setConsentStatus('declined');
    } else {
      setConsentStatus('pending');
    }
  }, []);

  const updateConsent = (status: 'accepted' | 'declined') => {
    localStorage.setItem(COOKIE_CONSENT_KEY, status);
    setConsentStatus(status);
  };

  const resetConsent = () => {
    localStorage.removeItem(COOKIE_CONSENT_KEY);
    setConsentStatus('pending');
  };

  return {
    consentStatus,
    isAccepted: consentStatus === 'accepted',
    isDeclined: consentStatus === 'declined',
    isPending: consentStatus === 'pending',
    updateConsent,
    resetConsent,
  };
}

// Utility functions for cookie management
export const cookieUtils = {
  // Set a cookie (only if consent is given)
  setCookie: (name: string, value: string, days: number = 30) => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (consent !== 'accepted') {
      console.warn('Cookie consent not given. Cookie not set.');
      return;
    }

    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
  },

  // Get a cookie
  getCookie: (name: string): string | null => {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  },

  // Delete a cookie
  deleteCookie: (name: string) => {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
  },

  // Clear all non-essential cookies (when user declines)
  clearNonEssentialCookies: () => {
    // List of non-essential cookies to clear
    const nonEssentialCookies = [
      'analytics_session',
      'user_preferences',
      'marketing_consent'
    ];

    nonEssentialCookies.forEach(cookieName => {
      cookieUtils.deleteCookie(cookieName);
    });
  }
};