import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  LinearProgress,
  Chip,
  Button,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction
} from '@mui/material';
import {
  School as SchoolIcon,
  PlayArrow as PlayIcon,
  CheckCircle as CheckIcon,
  TrendingUp as TrendingIcon,
  Schedule as ScheduleIcon,
  Star as StarIcon
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTracking } from '../contexts/TrackingContext';

const Dashboard = () => {
  const { user } = useAuth();
  const { trackElementClick } = useTracking();
  const [recentActivity, setRecentActivity] = useState([]);

  const handleClickTracking = (event, action) => {
    trackElementClick(event, { action });
  };

  // Mock data - in real app, this would come from API
  const mockCourses = [
    {
      id: 1,
      title: 'Introduction to Web Development',
      progress: 75,
      totalLessons: 12,
      completedLessons: 9,
      category: 'Programming',
      difficulty: 'Beginner',
      thumbnail: 'https://via.placeholder.com/150x100'
    },
    {
      id: 2,
      title: 'Data Science Fundamentals',
      progress: 45,
      totalLessons: 15,
      completedLessons: 7,
      category: 'Data Science',
      difficulty: 'Intermediate',
      thumbnail: 'https://via.placeholder.com/150x100'
    }
  ];

  const mockStats = {
    totalCourses: 2,
    totalLessons: 27,
    completedLessons: 16,
    totalTime: 24, // hours
    certificates: 0
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Welcome back, {user?.firstName}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Continue your learning journey from where you left off
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <SchoolIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" component="div" fontWeight="bold">
                {mockStats.totalCourses}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Enrolled Courses
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" component="div" fontWeight="bold">
                {mockStats.completedLessons}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Lessons Completed
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <ScheduleIcon sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
              <Typography variant="h4" component="div" fontWeight="bold">
                {mockStats.totalTime}h
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Time Spent Learning
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <StarIcon sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
              <Typography variant="h4" component="div" fontWeight="bold">
                {mockStats.certificates}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Certificates Earned
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Current Courses */}
      <Grid container spacing={4}>
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" component="h2" fontWeight="bold">
                  Continue Learning
                </Typography>
                <Button
                  component={Link}
                  to="/courses"
                  variant="outlined"
                  onClick={(e) => handleClickTracking(e, 'dashboard_browse_courses')}
                >
                  Browse All Courses
                </Button>
              </Box>

              {mockCourses.map((course) => (
                <Box key={course.id} sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      variant="rounded"
                      src={course.thumbnail}
                      sx={{ width: 60, height: 40, mr: 2 }}
                    >
                      <SchoolIcon />
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" component="h3" gutterBottom>
                        {course.title}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                        <Chip label={course.category} size="small" color="primary" variant="outlined" />
                        <Chip label={course.difficulty} size="small" color="secondary" variant="outlined" />
                      </Box>
                    </Box>
                    <Typography variant="h6" color="primary" fontWeight="bold">
                      {course.progress}%
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Progress
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {course.completedLessons}/{course.totalLessons} lessons
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={course.progress}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>

                  <Button
                    component={Link}
                    to={`/courses/${course.id}`}
                    variant="contained"
                    startIcon={<PlayIcon />}
                    onClick={(e) => handleClickTracking(e, 'dashboard_continue_course')}
                    sx={{ mr: 1 }}
                  >
                    Continue
                  </Button>
                  <Button
                    component={Link}
                    to={`/courses/${course.id}`}
                    variant="outlined"
                    onClick={(e) => handleClickTracking(e, 'dashboard_view_course')}
                  >
                    View Course
                  </Button>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} lg={4}>
          {/* Recent Activity */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" component="h3" gutterBottom fontWeight="bold">
                Recent Activity
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'success.main' }}>
                      <CheckIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary="Completed Lesson 3"
                    secondary="Web Development Basics • 2 hours ago"
                  />
                </ListItem>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <PlayIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary="Started Lesson 4"
                    secondary="Data Science Fundamentals • 1 day ago"
                  />
                </ListItem>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'warning.main' }}>
                      <SchoolIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary="Enrolled in New Course"
                    secondary="Data Science Fundamentals • 3 days ago"
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {/* Learning Goals */}
          <Card>
            <CardContent>
              <Typography variant="h6" component="h3" gutterBottom fontWeight="bold">
                Learning Goals
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Complete 5 lessons this week
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={60}
                  sx={{ height: 6, borderRadius: 3 }}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  3 of 5 completed
                </Typography>
              </Box>
              <Button
                variant="outlined"
                fullWidth
                onClick={(e) => handleClickTracking(e, 'dashboard_set_goals')}
              >
                Set New Goals
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;
