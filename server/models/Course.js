const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['text', 'video', 'quiz', 'interactive'],
    required: true
  },
  content: {
    text: String,
    videoUrl: String,
    videoDuration: Number, // in seconds
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz'
    },
    interactiveContent: mongoose.Schema.Types.Mixed
  },
  order: {
    type: Number,
    required: true
  },
  estimatedDuration: {
    type: Number, // in minutes
    default: 10
  },
  isRequired: {
    type: Boolean,
    default: true
  },
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  }]
}, {
  timestamps: true
});

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  shortDescription: {
    type: String,
    required: true,
    trim: true,
    maxlength: 300
  },
  instructor: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    bio: String,
    avatar: String
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  lessons: [lessonSchema],
  totalLessons: {
    type: Number,
    default: 0
  },
  totalDuration: {
    type: Number, // in minutes
    default: 0
  },
  thumbnail: {
    type: String,
    default: ''
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  isFree: {
    type: Boolean,
    default: true
  },
  price: {
    type: Number,
    default: 0,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  enrollmentCount: {
    type: Number,
    default: 0
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  requirements: [{
    type: String,
    trim: true
  }],
  learningOutcomes: [{
    type: String,
    trim: true
  }],
  certificate: {
    isAvailable: {
      type: Boolean,
      default: false
    },
    requirements: {
      minProgress: {
        type: Number,
        default: 80,
        min: 0,
        max: 100
      },
      minQuizScore: {
        type: Number,
        default: 70,
        min: 0,
        max: 100
      }
    }
  }
}, {
  timestamps: true
});

// Calculate total lessons and duration
courseSchema.pre('save', function(next) {
  this.totalLessons = this.lessons.length;
  this.totalDuration = this.lessons.reduce((total, lesson) => total + lesson.estimatedDuration, 0);
  next();
});

// Index for better query performance
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });
courseSchema.index({ category: 1 });
courseSchema.index({ difficulty: 1 });
courseSchema.index({ isPublished: 1 });
courseSchema.index({ isFree: 1 });
courseSchema.index({ 'rating.average': -1 });
courseSchema.index({ enrollmentCount: -1 });

module.exports = mongoose.model('Course', courseSchema);
