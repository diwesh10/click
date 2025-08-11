import React, { createContext, useContext, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';

const TrackingContext = createContext();

export const useTracking = () => {
  const context = useContext(TrackingContext);
  if (!context) {
    throw new Error('useTracking must be used within a TrackingProvider');
  }
  return context;
};

export const TrackingProvider = ({ children }) => {
  const location = useLocation();
  const sessionId = useRef(null);
  const pageStartTime = useRef(Date.now());

  // Generate session ID on mount
  useEffect(() => {
    if (!sessionId.current) {
      sessionId.current = generateSessionId();
    }
  }, []);

  // Track page views on route changes
  useEffect(() => {
    trackPageView();
    pageStartTime.current = Date.now();
  }, [location]);

  // Track page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      const timeOnPage = Date.now() - pageStartTime.current;
      trackTimeOnPage(timeOnPage);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const generateSessionId = () => {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  };

  const trackPageView = async () => {
    try {
      const pageData = {
        url: window.location.href,
        title: document.title,
        referrer: document.referrer,
        timestamp: new Date().toISOString()
      };

      // Send to backend if user is authenticated
      const token = localStorage.getItem('token');
      if (token) {
        await axios.post('/api/tracking/event', {
          eventType: 'pageview',
          data: pageData,
          context: {
            sessionId: sessionId.current
          }
        });
      }
    } catch (error) {
      console.error('Page view tracking failed:', error);
    }
  };

  const trackTimeOnPage = async (timeOnPage) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.post('/api/tracking/event', {
          eventType: 'time_on_page',
          data: { timeOnPage },
          context: {
            sessionId: sessionId.current,
            pageUrl: window.location.href
          }
        });
      }
    } catch (error) {
      console.error('Time on page tracking failed:', error);
    }
  };

  const trackClick = async (elementData) => {
    try {
      const clickData = {
        elementId: elementData.id,
        elementClass: elementData.className,
        elementText: elementData.text,
        position: {
          x: elementData.x || 0,
          y: elementData.y || 0
        },
        timestamp: new Date().toISOString()
      };

      const token = localStorage.getItem('token');
      if (token) {
        await axios.post('/api/tracking/click', clickData);
      }
    } catch (error) {
      console.error('Click tracking failed:', error);
    }
  };

  const trackScroll = async (scrollData) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.post('/api/tracking/scroll', {
          ...scrollData,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Scroll tracking failed:', error);
    }
  };

  const trackVideo = async (videoData) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.post('/api/tracking/video', {
          ...videoData,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Video tracking failed:', error);
    }
  };

  const trackQuiz = async (quizData) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.post('/api/tracking/quiz', {
          ...quizData,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Quiz tracking failed:', error);
    }
  };

  const trackSearch = async (searchData) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.post('/api/tracking/search', {
          ...searchData,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Search tracking failed:', error);
    }
  };

  const trackFormSubmission = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.post('/api/tracking/form', {
          ...formData,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Form submission tracking failed:', error);
    }
  };

  const trackNavigation = async (navigationData) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.post('/api/tracking/navigation', {
          ...navigationData,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Navigation tracking failed:', error);
    }
  };

  const trackCustomEvent = async (eventType, data, context = {}) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.post('/api/tracking/event', {
          eventType,
          data,
          context: {
            ...context,
            sessionId: sessionId.current
          },
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Custom event tracking failed:', error);
    }
  };

  // Enhanced click tracking with automatic element detection
  const trackElementClick = (event, additionalData = {}) => {
    const target = event.target;
    const rect = target.getBoundingClientRect();
    
    const elementData = {
      id: target.id || '',
      className: target.className || '',
      tagName: target.tagName || '',
      text: target.textContent?.trim().substring(0, 100) || '',
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      ...additionalData
    };

    trackClick(elementData);
  };

  // Enhanced scroll tracking
  const trackScrollDepth = (event) => {
    const scrollTop = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;
    
    const scrollDepth = Math.round((scrollTop / (scrollHeight - clientHeight)) * 100);
    
    if (scrollDepth % 25 === 0) { // Track at 25%, 50%, 75%, 100%
      trackScroll({
        scrollDepth,
        pageHeight: scrollHeight,
        viewportHeight: clientHeight,
        context: {
          sessionId: sessionId.current,
          pageUrl: window.location.href
        }
      });
    }
  };

  const value = {
    sessionId: sessionId.current,
    trackClick,
    trackScroll,
    trackVideo,
    trackQuiz,
    trackSearch,
    trackFormSubmission,
    trackNavigation,
    trackCustomEvent,
    trackElementClick,
    trackScrollDepth
  };

  return (
    <TrackingContext.Provider value={value}>
      {children}
    </TrackingContext.Provider>
  );
};
