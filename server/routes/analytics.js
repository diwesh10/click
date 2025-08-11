const express = require('express');
const { auth, adminAuth } = require('../middleware/auth');
const Clickstream = require('../models/Clickstream');
const User = require('../models/User');
const Course = require('../models/Course');

const router = express.Router();

// Get analytics dashboard data
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get user's recent activity
    const recentActivity = await Clickstream.find({ userId })
      .sort({ timestamp: -1 })
      .limit(10)
      .select('eventType timestamp page context');
    
    // Get user's course progress
    const userProgress = req.user.enrolledCourses.map(enrollment => ({
      courseId: enrollment.courseId,
      progress: enrollment.progress,
      completedLessons: enrollment.completedLessons.length,
      enrolledAt: enrollment.enrolledAt
    }));
    
    // Get user's learning patterns
    const learningStats = await Clickstream.aggregate([
      { $match: { userId: userId } },
      { $group: {
        _id: '$eventType',
        count: { $sum: 1 },
        lastActivity: { $max: '$timestamp' }
      }},
      { $sort: { count: -1 } }
    ]);
    
    // Get time spent on different content types
    const timeSpent = await Clickstream.aggregate([
      { $match: { 
        userId: userId,
        eventType: { $in: ['video_play', 'lesson_start', 'quiz_start'] }
      }},
      { $group: {
        _id: '$eventType',
        totalSessions: { $sum: 1 },
        avgTimeOnPage: { $avg: '$metadata.timeSpent' || 0 }
      }}
    ]);
    
    res.json({
      recentActivity,
      userProgress,
      learningStats,
      timeSpent,
      totalEvents: learningStats.reduce((sum, stat) => sum + stat.count, 0)
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({
      error: 'Failed to fetch dashboard data',
      message: error.message
    });
  }
});

// Get user-specific analytics
router.get('/user/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user is requesting their own data or is admin
    if (req.user._id.toString() !== id && req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Access denied'
      });
    }
    
    const targetUserId = id;
    
    // Get user's complete clickstream data
    const clickstreamData = await Clickstream.find({ userId: targetUserId })
      .sort({ timestamp: -1 })
      .select('-__v');
    
    // Get user profile
    const user = await User.findById(targetUserId).select('-password');
    
    // Get course engagement metrics
    const courseEngagement = await Clickstream.aggregate([
      { $match: { 
        userId: targetUserId,
        'context.courseId': { $exists: true }
      }},
      { $group: {
        _id: '$context.courseId',
        totalEvents: { $sum: 1 },
        eventTypes: { $addToSet: '$eventType' },
        lastActivity: { $max: '$timestamp' }
      }},
      { $lookup: {
        from: 'courses',
        localField: '_id',
        foreignField: '_id',
        as: 'courseInfo'
      }},
      { $unwind: '$courseInfo' },
      { $project: {
        courseId: '$_id',
        courseTitle: '$courseInfo.title',
        totalEvents: 1,
        eventTypes: 1,
        lastActivity: 1
      }}
    ]);
    
    // Get learning session analysis
    const sessionAnalysis = await Clickstream.aggregate([
      { $match: { userId: targetUserId } },
      { $group: {
        _id: '$sessionId',
        sessionStart: { $min: '$timestamp' },
        sessionEnd: { $max: '$timestamp' },
        totalEvents: { $sum: 1 },
        eventTypes: { $addToSet: '$eventType' }
      }},
      { $addFields: {
        sessionDuration: {
          $divide: [
            { $subtract: ['$sessionEnd', '$sessionStart'] },
            1000 * 60 // Convert to minutes
          ]
        }
      }},
      { $sort: { sessionStart: -1 } }
    ]);
    
    res.json({
      user,
      clickstreamData: {
        totalEvents: clickstreamData.length,
        events: clickstreamData
      },
      courseEngagement,
      sessionAnalysis: {
        totalSessions: sessionAnalysis.length,
        avgSessionDuration: sessionAnalysis.length > 0 
          ? sessionAnalysis.reduce((sum, session) => sum + session.sessionDuration, 0) / sessionAnalysis.length
          : 0,
        sessions: sessionAnalysis
      }
    });
  } catch (error) {
    console.error('User analytics error:', error);
    res.status(500).json({
      error: 'Failed to fetch user analytics',
      message: error.message
    });
  }
});

// Get course analytics (admin only)
router.get('/course/:courseId', adminAuth, async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Get course information
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        error: 'Course not found'
      });
    }
    
    // Get enrollment statistics
    const enrollmentStats = await User.aggregate([
      { $unwind: '$enrolledCourses' },
      { $match: { 'enrolledCourses.courseId': course._id } },
      { $group: {
        _id: null,
        totalEnrollments: { $sum: 1 },
        avgProgress: { $avg: '$enrolledCourses.progress' },
        completedUsers: {
          $sum: { $cond: [{ $eq: ['$enrolledCourses.progress', 100] }, 1, 0] }
        }
      }}
    ]);
    
    // Get course engagement metrics
    const engagementMetrics = await Clickstream.aggregate([
      { $match: { 'context.courseId': course._id } },
      { $group: {
        _id: '$eventType',
        count: { $sum: 1 },
        uniqueUsers: { $addToSet: '$userId' }
      }},
      { $addFields: {
        uniqueUserCount: { $size: '$uniqueUsers' }
      }},
      { $sort: { count: -1 } }
    ]);
    
    // Get lesson completion rates
    const lessonCompletion = await Clickstream.aggregate([
      { $match: { 
        'context.courseId': course._id,
        eventType: 'lesson_complete'
      }},
      { $group: {
        _id: '$context.lessonId',
        completions: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ]);
    
    // Get quiz performance
    const quizPerformance = await Clickstream.aggregate([
      { $match: { 
        'context.courseId': course._id,
        eventType: 'quiz_answer'
      }},
      { $group: {
        _id: '$context.quizId',
        totalAnswers: { $sum: 1 },
        correctAnswers: {
          $sum: { $cond: ['$quiz.isCorrect', 1, 0] }
        }
      }},
      { $addFields: {
        accuracyRate: {
          $multiply: [
            { $divide: ['$correctAnswers', '$totalAnswers'] },
            100
          ]
        }
      }}
    ]);
    
    res.json({
      course: {
        id: course._id,
        title: course.title,
        totalLessons: course.totalLessons,
        totalDuration: course.totalDuration
      },
      enrollmentStats: enrollmentStats[0] || {
        totalEnrollments: 0,
        avgProgress: 0,
        completedUsers: 0
      },
      engagementMetrics,
      lessonCompletion,
      quizPerformance
    });
  } catch (error) {
    console.error('Course analytics error:', error);
    res.status(500).json({
      error: 'Failed to fetch course analytics',
      message: error.message
    });
  }
});

// Get platform-wide analytics (admin only)
router.get('/platform', adminAuth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.timestamp = {};
      if (startDate) dateFilter.timestamp.$gte = new Date(startDate);
      if (endDate) dateFilter.timestamp.$lte = new Date(endDate);
    }
    
    // Get total users and active users
    const userStats = await User.aggregate([
      { $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } }
      }}
    ]);
    
    // Get total courses and enrollments
    const courseStats = await Course.aggregate([
      { $group: {
        _id: null,
        totalCourses: { $sum: 1 },
        publishedCourses: { $sum: { $cond: ['$isPublished', 1, 0] } },
        totalEnrollments: { $sum: '$enrollmentCount' }
      }}
    ]);
    
    // Get event type distribution
    const eventDistribution = await Clickstream.aggregate([
      { $match: dateFilter },
      { $group: {
        _id: '$eventType',
        count: { $sum: 1 },
        uniqueUsers: { $addToSet: '$userId' }
      }},
      { $addFields: {
        uniqueUserCount: { $size: '$uniqueUsers' }
      }},
      { $sort: { count: -1 } }
    ]);
    
    // Get device and browser statistics
    const deviceStats = await Clickstream.aggregate([
      { $match: dateFilter },
      { $group: {
        _id: '$device',
        count: { $sum: 1 }
      }},
      { $sort: { count: -1 } }
    ]);
    
    const browserStats = await Clickstream.aggregate([
      { $match: dateFilter },
      { $group: {
        _id: '$browser.name',
        count: { $sum: 1 }
      }},
      { $sort: { count: -1 } }
    ]);
    
    // Get daily activity trends
    const dailyTrends = await Clickstream.aggregate([
      { $match: dateFilter },
      { $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$timestamp' }
        },
        totalEvents: { $sum: 1 },
        uniqueUsers: { $addToSet: '$userId' }
      }},
      { $addFields: {
        uniqueUserCount: { $size: '$uniqueUsers' }
      }},
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      userStats: userStats[0] || { totalUsers: 0, activeUsers: 0 },
      courseStats: courseStats[0] || { totalCourses: 0, publishedCourses: 0, totalEnrollments: 0 },
      eventDistribution,
      deviceStats,
      browserStats,
      dailyTrends
    });
  } catch (error) {
    console.error('Platform analytics error:', error);
    res.status(500).json({
      error: 'Failed to fetch platform analytics',
      message: error.message
    });
  }
});

// Get real-time analytics (admin only)
router.get('/realtime', adminAuth, async (req, res) => {
  try {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    // Get active users in the last hour
    const activeUsersLastHour = await Clickstream.distinct('userId', {
      timestamp: { $gte: oneHourAgo }
    });
    
    // Get active users in the last day
    const activeUsersLastDay = await Clickstream.distinct('userId', {
      timestamp: { $gte: oneDayAgo }
    });
    
    // Get recent events
    const recentEvents = await Clickstream.find({
      timestamp: { $gte: oneHourAgo }
    })
    .sort({ timestamp: -1 })
    .limit(20)
    .populate('userId', 'username firstName lastName')
    .select('eventType timestamp userId page context');
    
    // Get current online users (active in last 5 minutes)
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const onlineUsers = await Clickstream.distinct('userId', {
      timestamp: { $gte: fiveMinutesAgo }
    });
    
    res.json({
      currentTime: now,
      activeUsersLastHour: activeUsersLastHour.length,
      activeUsersLastDay: activeUsersLastDay.length,
      onlineUsers: onlineUsers.length,
      recentEvents
    });
  } catch (error) {
    console.error('Real-time analytics error:', error);
    res.status(500).json({
      error: 'Failed to fetch real-time analytics',
      message: error.message
    });
  }
});

module.exports = router;
