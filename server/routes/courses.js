const express = require('express');
const Course = require('../models/Course');
const User = require('../models/User');
const { auth, optionalAuth } = require('../middleware/auth');
const { trackPageView, trackEvent } = require('../middleware/tracking');

const router = express.Router();

// Apply page view tracking to all course routes
router.use(trackPageView);

// Get all published courses
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { category, difficulty, search, sort = 'newest' } = req.query;
    
    let query = { isPublished: true };
    
    // Apply filters
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (search) {
      query.$text = { $search: search };
    }
    
    // Apply sorting
    let sortOption = {};
    switch (sort) {
      case 'popular':
        sortOption = { enrollmentCount: -1 };
        break;
      case 'rating':
        sortOption = { 'rating.average': -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }
    
    const courses = await Course.find(query)
      .sort(sortOption)
      .limit(20)
      .select('title shortDescription category difficulty thumbnail rating enrollmentCount totalLessons totalDuration');
    
    res.json({ courses });
  } catch (error) {
    console.error('Courses fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch courses',
      message: error.message
    });
  }
});

// Get course by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        error: 'Course not found'
      });
    }
    
    if (!course.isPublished) {
      return res.status(404).json({
        error: 'Course not found'
      });
    }
    
    // Check if user is enrolled
    let isEnrolled = false;
    let userProgress = null;
    
    if (req.user) {
      const enrollment = req.user.enrolledCourses.find(
        e => e.courseId.toString() === req.params.id
      );
      
      if (enrollment) {
        isEnrolled = true;
        userProgress = {
          progress: enrollment.progress,
          completedLessons: enrollment.completedLessons.length,
          quizScores: enrollment.quizScores
        };
      }
    }
    
    res.json({
      course,
      isEnrolled,
      userProgress
    });
  } catch (error) {
    console.error('Course fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch course',
      message: error.message
    });
  }
});

// Enroll in a course
router.post('/:id/enroll', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        error: 'Course not found'
      });
    }
    
    if (!course.isPublished) {
      return res.status(400).json({
        error: 'Cannot enroll in unpublished course'
      });
    }
    
    // Check if already enrolled
    const isAlreadyEnrolled = req.user.enrolledCourses.some(
      e => e.courseId.toString() === req.params.id
    );
    
    if (isAlreadyEnrolled) {
      return res.status(400).json({
        error: 'Already enrolled in this course'
      });
    }
    
    // Add course to user's enrolled courses
    req.user.enrolledCourses.push({
      courseId: course._id,
      enrolledAt: new Date(),
      progress: 0,
      completedLessons: [],
      quizScores: []
    });
    
    await req.user.save();
    
    // Increment course enrollment count
    course.enrollmentCount += 1;
    await course.save();
    
    // Track enrollment event
    await trackEvent({
      userId: req.user._id,
      sessionId: req.session?.sessionId || 'unknown',
      eventType: 'course_enroll',
      context: {
        courseId: course._id
      },
      page: {
        url: req.originalUrl,
        title: course.title,
        referrer: req.get('Referer') || ''
      },
      userAgent: req.get('User-Agent') || '',
      ipAddress: req.ip || req.connection.remoteAddress,
      timestamp: new Date()
    });
    
    res.json({
      message: 'Successfully enrolled in course',
      course: {
        id: course._id,
        title: course.title,
        progress: 0
      }
    });
  } catch (error) {
    console.error('Course enrollment error:', error);
    res.status(500).json({
      error: 'Enrollment failed',
      message: error.message
    });
  }
});

// Get course lessons
router.get('/:id/lessons', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        error: 'Course not found'
      });
    }
    
    // Check if user is enrolled
    const enrollment = req.user.enrolledCourses.find(
      e => e.courseId.toString() === req.params.id
    );
    
    if (!enrollment) {
      return res.status(403).json({
        error: 'Must be enrolled to access lessons'
      });
    }
    
    // Return lessons with completion status
    const lessonsWithStatus = course.lessons.map(lesson => ({
      ...lesson.toObject(),
      isCompleted: enrollment.completedLessons.includes(lesson._id)
    }));
    
    res.json({
      lessons: lessonsWithStatus,
      userProgress: enrollment.progress
    });
  } catch (error) {
    console.error('Lessons fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch lessons',
      message: error.message
    });
  }
});

// Mark lesson as completed
router.post('/:courseId/lessons/:lessonId/complete', auth, async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    
    // Check if user is enrolled
    const enrollment = req.user.enrolledCourses.find(
      e => e.courseId.toString() === courseId
    );
    
    if (!enrollment) {
      return res.status(403).json({
        error: 'Must be enrolled to access lessons'
      });
    }
    
    // Check if lesson is already completed
    if (enrollment.completedLessons.includes(lessonId)) {
      return res.json({
        message: 'Lesson already completed',
        progress: enrollment.progress
      });
    }
    
    // Add lesson to completed list
    enrollment.completedLessons.push(lessonId);
    
    // Calculate new progress
    const course = await Course.findById(courseId);
    const totalLessons = course.lessons.length;
    enrollment.progress = Math.round((enrollment.completedLessons.length / totalLessons) * 100);
    
    await req.user.save();
    
    // Track lesson completion
    await trackEvent({
      userId: req.user._id,
      sessionId: req.session?.sessionId || 'unknown',
      eventType: 'lesson_complete',
      context: {
        courseId,
        lessonId
      },
      page: {
        url: req.originalUrl,
        title: 'Lesson Complete',
        referrer: req.get('Referer') || ''
      },
      userAgent: req.get('User-Agent') || '',
      ipAddress: req.ip || req.connection.remoteAddress,
      timestamp: new Date()
    });
    
    res.json({
      message: 'Lesson marked as completed',
      progress: enrollment.progress
    });
  } catch (error) {
    console.error('Lesson completion error:', error);
    res.status(500).json({
      error: 'Failed to mark lesson as completed',
      message: error.message
    });
  }
});

// Get course categories
router.get('/categories/list', async (req, res) => {
  try {
    const categories = await Course.distinct('category');
    res.json({ categories });
  } catch (error) {
    console.error('Categories fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch categories',
      message: error.message
    });
  }
});

module.exports = router;
