# Learning Platform with Clickstream Tracking

A modern, interactive learning website that tracks user behavior and provides comprehensive analytics for educational content engagement.

## Features

- **User Authentication**: Secure registration and login system
- **Interactive Learning Content**: Text, video, and quiz-based learning modules
- **Real-time Clickstream Tracking**: Monitor user interactions, page views, video actions, and quiz attempts
- **Analytics Dashboard**: View detailed user engagement metrics
- **Responsive Design**: Modern UI that works on all devices
- **Secure API**: JWT-based authentication with rate limiting

## Tech Stack

- **Frontend**: React.js with Material-UI
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Deployment**: Render (Backend) + Vercel (Frontend)

## Project Structure

```
learning-platform/
├── client/                 # React frontend
├── server/                 # Node.js backend
├── models/                 # Database models
├── routes/                 # API routes
├── middleware/             # Custom middleware
├── package.json            # Backend dependencies
└── README.md              # This file
```

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB database
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd learning-platform
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   Create a `.env` file in the server directory:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   NODE_ENV=development
   ```

4. **Start Development Servers**
   ```bash
   npm run dev
   ```

   This will start both the backend (port 5000) and frontend (port 3000)

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Learning Content
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get specific course
- `POST /api/courses/:id/enroll` - Enroll in course

### Clickstream Tracking
- `POST /api/tracking/pageview` - Track page views
- `POST /api/tracking/click` - Track user clicks
- `POST /api/tracking/video` - Track video interactions
- `POST /api/tracking/quiz` - Track quiz attempts

### Analytics
- `GET /api/analytics/dashboard` - Get analytics dashboard data
- `GET /api/analytics/user/:id` - Get user-specific analytics

## Clickstream Data Structure

The platform tracks various user interactions:

- **Page Views**: URL, timestamp, user agent, referrer
- **Clicks**: Element ID, coordinates, timestamp, page context
- **Video Actions**: Play, pause, seek, completion percentage
- **Quiz Interactions**: Question attempts, answers, time spent
- **Navigation**: Page transitions, time on page

## Deployment

### Backend (Render)
1. Connect your GitHub repository to Render
2. Set environment variables
3. Deploy as a Web Service

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `client/build`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@learningplatform.com or create an issue in the repository.
