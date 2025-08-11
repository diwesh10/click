const mongoose = require('mongoose');

const clickstreamSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionId: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  eventType: {
    type: String,
    enum: [
      'pageview',
      'click',
      'scroll',
      'video_play',
      'video_pause',
      'video_seek',
      'video_complete',
      'quiz_start',
      'quiz_answer',
      'quiz_complete',
      'course_enroll',
      'lesson_start',
      'lesson_complete',
      'search',
      'navigation',
      'form_submit',
      'download',
      'share',
      'rating',
      'comment'
    ],
    required: true
  },
  page: {
    url: {
      type: String,
      required: true
    },
    title: String,
    referrer: String
  },
  element: {
    id: String,
    className: String,
    tagName: String,
    text: String,
    position: {
      x: Number,
      y: Number
    }
  },
  context: {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz'
    }
  },
  video: {
    videoId: String,
    currentTime: Number,
    duration: Number,
    action: String,
    quality: String
  },
  quiz: {
    questionId: String,
    answer: String,
    isCorrect: Boolean,
    timeSpent: Number
  },
  userAgent: {
    type: String
  },
  ipAddress: {
    type: String
  },
  device: {
    type: String,
    enum: ['desktop', 'tablet', 'mobile']
  },
  browser: {
    name: String,
    version: String
  },
  os: {
    name: String,
    version: String
  },
  screen: {
    width: Number,
    height: Number
  },
  viewport: {
    width: Number,
    height: Number
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes for better query performance
clickstreamSchema.index({ userId: 1, timestamp: -1 });
clickstreamSchema.index({ sessionId: 1, timestamp: -1 });
clickstreamSchema.index({ eventType: 1, timestamp: -1 });
clickstreamSchema.index({ 'context.courseId': 1, timestamp: -1 });
clickstreamSchema.index({ 'context.lessonId': 1, timestamp: -1 });
clickstreamSchema.index({ timestamp: -1 });
clickstreamSchema.index({ 'page.url': 1, timestamp: -1 });

// Compound indexes for common queries
clickstreamSchema.index({ userId: 1, eventType: 1, timestamp: -1 });
clickstreamSchema.index({ sessionId: 1, eventType: 1, timestamp: -1 });

module.exports = mongoose.model('Clickstream', clickstreamSchema);
