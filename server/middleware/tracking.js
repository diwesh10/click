const Clickstream = require('../models/Clickstream');
const { v4: uuidv4 } = require('uuid');

// Generate or retrieve session ID
const getSessionId = (req) => {
  if (!req.session) {
    req.session = {};
  }
  
  if (!req.session.sessionId) {
    req.session.sessionId = uuidv4();
  }
  
  return req.session.sessionId;
};

// Extract device and browser information
const parseUserAgent = (userAgent) => {
  const device = /Mobile|Android|iPhone|iPad/.test(userAgent) ? 'mobile' : 
                 /Tablet|iPad/.test(userAgent) ? 'tablet' : 'desktop';
  
  let browser = { name: 'Unknown', version: 'Unknown' };
  let os = { name: 'Unknown', version: 'Unknown' };
  
  // Browser detection
  if (userAgent.includes('Chrome')) {
    browser = { name: 'Chrome', version: userAgent.match(/Chrome\/(\d+)/)?.[1] || 'Unknown' };
  } else if (userAgent.includes('Firefox')) {
    browser = { name: 'Firefox', version: userAgent.match(/Firefox\/(\d+)/)?.[1] || 'Unknown' };
  } else if (userAgent.includes('Safari')) {
    browser = { name: 'Safari', version: userAgent.match(/Version\/(\d+)/)?.[1] || 'Unknown' };
  } else if (userAgent.includes('Edge')) {
    browser = { name: 'Edge', version: userAgent.match(/Edge\/(\d+)/)?.[1] || 'Unknown' };
  }
  
  // OS detection
  if (userAgent.includes('Windows')) {
    os = { name: 'Windows', version: userAgent.match(/Windows NT (\d+\.\d+)/)?.[1] || 'Unknown' };
  } else if (userAgent.includes('Mac OS X')) {
    os = { name: 'macOS', version: userAgent.match(/Mac OS X (\d+_\d+)/)?.[1]?.replace('_', '.') || 'Unknown' };
  } else if (userAgent.includes('Linux')) {
    os = { name: 'Linux', version: 'Unknown' };
  } else if (userAgent.includes('Android')) {
    os = { name: 'Android', version: userAgent.match(/Android (\d+\.\d+)/)?.[1] || 'Unknown' };
  } else if (userAgent.includes('iOS')) {
    os = { name: 'iOS', version: userAgent.match(/OS (\d+_\d+)/)?.[1]?.replace('_', '.') || 'Unknown' };
  }
  
  return { device, browser, os };
};

// Track page view
const trackPageView = async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const userAgent = req.get('User-Agent') || '';
    const { device, browser, os } = parseUserAgent(userAgent);
    
    const clickstreamData = {
      userId: req.user?._id || null,
      sessionId,
      eventType: 'pageview',
      page: {
        url: req.originalUrl,
        title: req.get('Referer') || '',
        referrer: req.get('Referer') || ''
      },
      userAgent,
      device,
      browser,
      os,
      ipAddress: req.ip || req.connection.remoteAddress,
      timestamp: new Date()
    };
    
    // Store in database
    await Clickstream.create(clickstreamData);
    
    // Add session ID to response headers for frontend tracking
    res.set('X-Session-ID', sessionId);
    
    next();
  } catch (error) {
    console.error('Page view tracking error:', error);
    next(); // Continue even if tracking fails
  }
};

// Track custom events
const trackEvent = async (eventData) => {
  try {
    await Clickstream.create(eventData);
  } catch (error) {
    console.error('Event tracking error:', error);
  }
};

// Track user clicks
const trackClick = async (req, res, next) => {
  try {
    const { elementId, elementClass, elementText, position, context } = req.body;
    
    if (req.user) {
      const clickData = {
        userId: req.user._id,
        sessionId: getSessionId(req),
        eventType: 'click',
        element: {
          id: elementId,
          className: elementClass,
          text: elementText,
          position
        },
        context,
        page: {
          url: req.originalUrl,
          title: req.get('Referer') || '',
          referrer: req.get('Referer') || ''
        },
        userAgent: req.get('User-Agent') || '',
        ipAddress: req.ip || req.connection.remoteAddress,
        timestamp: new Date()
      };
      
      await trackEvent(clickData);
    }
    
    next();
  } catch (error) {
    console.error('Click tracking error:', error);
    next();
  }
};

// Track video interactions
const trackVideo = async (req, res, next) => {
  try {
    const { videoId, action, currentTime, duration, quality } = req.body;
    
    if (req.user) {
      const videoData = {
        userId: req.user._id,
        sessionId: getSessionId(req),
        eventType: `video_${action}`,
        video: {
          videoId,
          currentTime,
          duration,
          action,
          quality
        },
        page: {
          url: req.originalUrl,
          title: req.get('Referer') || '',
          referrer: req.get('Referer') || ''
        },
        userAgent: req.get('User-Agent') || '',
        ipAddress: req.ip || req.connection.remoteAddress,
        timestamp: new Date()
      };
      
      await trackEvent(videoData);
    }
    
    next();
  } catch (error) {
    console.error('Video tracking error:', error);
    next();
  }
};

// Track quiz interactions
const trackQuiz = async (req, res, next) => {
  try {
    const { quizId, questionId, answer, isCorrect, timeSpent } = req.body;
    
    if (req.user) {
      const quizData = {
        userId: req.user._id,
        sessionId: getSessionId(req),
        eventType: 'quiz_answer',
        quiz: {
          questionId,
          answer,
          isCorrect,
          timeSpent
        },
        context: {
          quizId
        },
        page: {
          url: req.originalUrl,
          title: req.get('Referer') || '',
          referrer: req.get('Referer') || ''
        },
        userAgent: req.get('User-Agent') || '',
        ipAddress: req.ip || req.connection.remoteAddress,
        timestamp: new Date()
      };
      
      await trackEvent(quizData);
    }
    
    next();
  } catch (error) {
    console.error('Quiz tracking error:', error);
    next();
  }
};

module.exports = {
  trackPageView,
  trackClick,
  trackVideo,
  trackQuiz,
  trackEvent,
  getSessionId
};
