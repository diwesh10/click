const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Course = require('./models/Course');
const Quiz = require('./models/Quiz');

// Sample data
const sampleUsers = [
  {
    username: 'admin',
    email: 'admin@learningplatform.com',
    password: 'Admin123!',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin'
  },
  {
    username: 'learner1',
    email: 'learner1@example.com',
    password: 'Learner123!',
    firstName: 'John',
    lastName: 'Doe'
  },
  {
    username: 'learner2',
    email: 'learner2@example.com',
    password: 'Learner123!',
    firstName: 'Jane',
    lastName: 'Smith'
  }
];

const sampleCourses = [
  {
    title: 'Introduction to Web Development',
    description: 'A comprehensive course covering the fundamentals of web development including HTML, CSS, JavaScript, and modern web technologies.',
    shortDescription: 'Learn the fundamentals of web development including HTML, CSS, and JavaScript.',
    instructor: {
      name: 'John Doe',
      bio: 'Experienced web developer with 10+ years in the industry',
      avatar: 'https://via.placeholder.com/150'
    },
    category: 'Programming',
    tags: ['web development', 'html', 'css', 'javascript', 'frontend'],
    difficulty: 'beginner',
    lessons: [
      {
        title: 'HTML Basics',
        description: 'Learn the fundamentals of HTML markup',
        type: 'text',
        content: {
          text: 'HTML (HyperText Markup Language) is the standard markup language for creating web pages...'
        },
        order: 1,
        estimatedDuration: 15
      },
      {
        title: 'CSS Fundamentals',
        description: 'Style your HTML with CSS',
        type: 'text',
        content: {
          text: 'CSS (Cascading Style Sheets) is used to style and layout web pages...'
        },
        order: 2,
        estimatedDuration: 20
      },
      {
        title: 'JavaScript Introduction',
        description: 'Add interactivity with JavaScript',
        type: 'video',
        content: {
          videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
          videoDuration: 300
        },
        order: 3,
        estimatedDuration: 25
      }
    ],
    requirements: ['Basic computer skills', 'No prior programming experience required'],
    learningOutcomes: [
      'Understand HTML structure and semantics',
      'Style web pages with CSS',
      'Add interactivity with JavaScript',
      'Build responsive web layouts'
    ],
    isPublished: true,
    isFree: true
  },
  {
    title: 'Data Science Fundamentals',
    description: 'Master the basics of data science, statistics, and machine learning with hands-on projects.',
    shortDescription: 'Master the basics of data science, statistics, and machine learning.',
    instructor: {
      name: 'Jane Smith',
      bio: 'Data scientist and educator with expertise in machine learning',
      avatar: 'https://via.placeholder.com/150'
    },
    category: 'Data Science',
    tags: ['data science', 'statistics', 'machine learning', 'python', 'analytics'],
    difficulty: 'intermediate',
    lessons: [
      {
        title: 'Introduction to Data Science',
        description: 'Overview of data science field and applications',
        type: 'text',
        content: {
          text: 'Data science is an interdisciplinary field that uses scientific methods, processes, algorithms...'
        },
        order: 1,
        estimatedDuration: 20
      },
      {
        title: 'Statistical Foundations',
        description: 'Essential statistics for data analysis',
        type: 'text',
        content: {
          text: 'Statistics provides the foundation for data analysis and inference...'
        },
        order: 2,
        estimatedDuration: 30
      },
      {
        title: 'Python for Data Science',
        description: 'Learn Python programming for data analysis',
        type: 'video',
        content: {
          videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
          videoDuration: 600
        },
        order: 3,
        estimatedDuration: 45
      }
    ],
    requirements: ['Basic programming knowledge', 'High school mathematics'],
    learningOutcomes: [
      'Understand data science workflow',
      'Apply statistical methods to data',
      'Program in Python for data analysis',
      'Build basic machine learning models'
    ],
    isPublished: true,
    isFree: false,
    price: 49
  }
];

const sampleQuizzes = [
  {
    title: 'Web Development Quiz 1',
    description: 'Test your knowledge of HTML and CSS basics',
    courseId: null, // Will be set after course creation
    questions: [
      {
        question: 'What does HTML stand for?',
        type: 'multiple-choice',
        options: [
          { text: 'HyperText Markup Language', isCorrect: true },
          { text: 'High Tech Modern Language', isCorrect: false },
          { text: 'Home Tool Markup Language', isCorrect: false },
          { text: 'Hyperlink and Text Markup Language', isCorrect: false }
        ],
        correctAnswer: 'HyperText Markup Language',
        explanation: 'HTML stands for HyperText Markup Language, which is the standard markup language for creating web pages.',
        points: 1,
        difficulty: 'easy'
      },
      {
        question: 'Which CSS property is used to change the text color?',
        type: 'multiple-choice',
        options: [
          { text: 'text-color', isCorrect: false },
          { text: 'color', isCorrect: true },
          { text: 'font-color', isCorrect: false },
          { text: 'foreground-color', isCorrect: false }
        ],
        correctAnswer: 'color',
        explanation: 'The CSS color property is used to set the color of text.',
        points: 1,
        difficulty: 'easy'
      }
    ],
    timeLimit: 10,
    passingScore: 70,
    maxAttempts: 3,
    isActive: true
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learning-platform');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Quiz.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      await user.save();
      createdUsers.push(user);
      console.log(`Created user: ${user.username}`);
    }

    // Create courses
    const createdCourses = [];
    for (const courseData of sampleCourses) {
      const course = new Course(courseData);
      await course.save();
      createdCourses.push(course);
      console.log(`Created course: ${course.title}`);
    }

    // Create quizzes and link them to courses
    for (let i = 0; i < sampleQuizzes.length; i++) {
      const quizData = { ...sampleQuizzes[i] };
      quizData.courseId = createdCourses[i]._id;
      
      const quiz = new Quiz(quizData);
      await quiz.save();
      console.log(`Created quiz: ${quiz.title}`);
    }

    console.log('Database seeding completed successfully!');
    console.log(`Created ${createdUsers.length} users`);
    console.log(`Created ${createdCourses.length} courses`);
    console.log(`Created ${sampleQuizzes.length} quizzes`);

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seeding function
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
