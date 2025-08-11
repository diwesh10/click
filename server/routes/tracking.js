const express = require('express');
const { auth, optionalAuth } = require('../middleware/auth');
const { trackClick, trackVideo, trackQuiz, trackEvent } = require('../middleware/tracking');
const Clickstream = require('../models/Clickstream');

const router = express.Router();

// Track user clicks
router.post('/click', auth, trackClick, (req, res) => {
  res.json({ message: 'Click tracked successfully' });
});

// Track video interactions
router.post('/video', auth, trackVideo, (req, res) => {
  res.json({ message: 'Video interaction tracked successfully' });
});

// Track quiz interactions
router.post('/quiz', auth, trackQuiz, (req, res) => {
  res.json({ message: 'Quiz interaction tracked successfully' });
});

// Track custom events
router.post('/event', auth, async (req, res) => {
  try {
    const { eventType, data, context } = req.body;
    
    const eventData = {
      userId: req.user._id,
      sessionId: req.session?.sessionId || 'unknown',
      eventType,
      context,
      metadata: data,
      page: {
        url: req.originalUrl,
        title: req.get('Referer') || '',
        referrer: req.get('Referer') || ''
      },
      userAgent: req.get('User-Agent') || '',
      ipAddress: req.ip || req.connection.remoteAddress,
      timestamp: new Date()
    };
    
    await trackEvent(eventData);
    
    res.json({ message: 'Event tracked successfully' });
  } catch (error) {
    console.error('Custom event tracking error:', error);
    res.status(500).json({
      error: 'Failed to track event',
      message: error.message
    });
  }
});

// Track scroll events
router.post('/scroll', auth, async (req, res) => {
  try {
    const { scrollDepth, pageHeight, viewportHeight, context } = req.body;
    
    const scrollData = {
      userId: req.user._id,
      sessionId: req.session?.sessionId || 'unknown',
      eventType: 'scroll',
      context,
      metadata: {
        scrollDepth,
        pageHeight,
        viewportHeight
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
    
    await trackEvent(scrollData);
    
    res.json({ message: 'Scroll event tracked successfully' });
  } catch (error) {
    console.error('Scroll tracking error:', error);
    res.status(500).json({
      error: 'Failed to track scroll event',
      message: error.message
    });
  }
});

// Track search queries
router.post('/search', optionalAuth, async (req, res) => {
  try {
    const { query, results, filters, context } = req.body;
    
    const searchData = {
      userId: req.user?._id || null,
      sessionId: req.session?.sessionId || 'unknown',
      eventType: 'search',
      context,
      metadata: {
        query,
        resultsCount: results?.length || 0,
        filters
      },
      page: {
        url: req.originalUrl,
        title: 'Search Results',
        referrer: req.get('Referer') || ''
      },
      userAgent: req.get('User-Agent') || '',
      ipAddress: req.ip || req.connection.remoteAddress,
      timestamp: new Date()
    };
    
    await trackEvent(searchData);
    
    res.json({ message: 'Search event tracked successfully' });
  } catch (error) {
    console.error('Search tracking error:', error);
    res.status(500).json({
      error: 'Failed to track search event',
      message: error.message
    });
  }
});

// Track form submissions
router.post('/form', optionalAuth, async (req, res) => {
  try {
    const { formId, formType, fields, success, context } = req.body;
    
    const formData = {
      userId: req.user?._id || null,
      sessionId: req.session?.sessionId || 'unknown',
      eventType: 'form_submit',
      context,
      metadata: {
        formId,
        formType,
        fieldsCount: fields?.length || 0,
        success
      },
      page: {
        url: req.originalUrl,
        title: 'Form Submission',
        referrer: req.get('Referer') || ''
      },
      userAgent: req.get('User-Agent') || '',
      ipAddress: req.ip || req.connection.remoteAddress,
      timestamp: new Date()
    };
    
    await trackEvent(formData);
    
    res.json({ message: 'Form submission tracked successfully' });
  } catch (error) {
    console.error('Form tracking error:', error);
    res.status(500).json({
      error: 'Failed to track form submission',
      message: error.message
    });
  }
});

// Track navigation events
router.post('/navigation', optionalAuth, async (req, res) => {
  try {
    const { fromUrl, toUrl, navigationType, timeOnPage, context } = req.body;
    
    const navigationData = {
      userId: req.user?._id || null,
      sessionId: req.session?.sessionId || 'unknown',
      eventType: 'navigation',
      context,
      metadata: {
        fromUrl,
        toUrl,
        navigationType,
        timeOnPage
      },
      page: {
        url: req.originalUrl,
        title: 'Navigation',
        referrer: req.get('Referer') || ''
      },
      userAgent: req.get('User-Agent') || '',
      ipAddress: req.ip || req.connection.remoteAddress,
      timestamp: new Date()
    };
    
    await trackEvent(navigationData);
    
    res.json({ message: 'Navigation event tracked successfully' });
  } catch (error) {
    console.error('Navigation tracking error:', error);
    res.status(500).json({
      error: 'Failed to track navigation event',
      message: error.message
    });
  }
});

// Track download events
router.post('/download', optionalAuth, async (req, res) => {
  try {
    const { fileUrl, fileName, fileType, fileSize, context } = req.body;
    
    const downloadData = {
      userId: req.user?._id || null,
      sessionId: req.session?.sessionId || 'unknown',
      eventType: 'download',
      context,
      metadata: {
        fileUrl,
        fileName,
        fileType,
        fileSize
      },
      page: {
        url: req.originalUrl,
        title: 'File Download',
        referrer: req.get('Referer') || ''
      },
      userAgent: req.get('User-Agent') || '',
      ipAddress: req.ip || req.connection.remoteAddress,
      timestamp: new Date()
    };
    
    await trackEvent(downloadData);
    
    res.json({ message: 'Download event tracked successfully' });
  } catch (error) {
    console.error('Download tracking error:', error);
    res.status(500).json({
      error: 'Failed to track download event',
      message: error.message
    });
  }
});

// Track share events
router.post('/share', optionalAuth, async (req, res) => {
  try {
    const { shareType, shareUrl, shareTitle, platform, context } = req.body;
    
    const shareData = {
      userId: req.user?._id || null,
      sessionId: req.session?.sessionId || 'unknown',
      eventType: 'share',
      context,
      metadata: {
        shareType,
        shareUrl,
        shareTitle,
        platform
      },
      page: {
        url: req.originalUrl,
        title: 'Content Share',
        referrer: req.get('Referer') || ''
      },
      userAgent: req.get('User-Agent') || '',
      ipAddress: req.ip || req.connection.remoteAddress,
      timestamp: new Date()
    };
    
    await trackEvent(shareData);
    
    res.json({ message: 'Share event tracked successfully' });
  } catch (error) {
    console.error('Share tracking error:', error);
    res.status(500).json({
      error: 'Failed to track share event',
      message: error.message
    });
  }
});

// Track rating events
router.post('/rating', auth, async (req, res) => {
  try {
    const { rating, itemType, itemId, comment, context } = req.body;
    
    const ratingData = {
      userId: req.user._id,
      sessionId: req.session?.sessionId || 'unknown',
      eventType: 'rating',
      context,
      metadata: {
        rating,
        itemType,
        itemId,
        comment
      },
      page: {
        url: req.originalUrl,
        title: 'Rating Submitted',
        referrer: req.get('Referer') || ''
      },
      userAgent: req.get('User-Agent') || '',
      ipAddress: req.ip || req.connection.remoteAddress,
      timestamp: new Date()
    };
    
    await trackEvent(ratingData);
    
    res.json({ message: 'Rating event tracked successfully' });
  } catch (error) {
    console.error('Rating tracking error:', error);
    res.status(500).json({
      error: 'Failed to track rating event',
      message: error.message
    });
  }
});

// Get user's clickstream data (for debugging/development)
router.get('/user-data', auth, async (req, res) => {
  try {
    const { limit = 100, eventType, startDate, endDate } = req.query;
    
    let query = { userId: req.user._id };
    
    if (eventType) query.eventType = eventType;
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }
    
    const clickstreamData = await Clickstream.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .select('-__v');
    
    res.json({
      count: clickstreamData.length,
      data: clickstreamData
    });
  } catch (error) {
    console.error('User data fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch user data',
      message: error.message
    });
  }
});

module.exports = router;
