import React from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Stack,
  Chip,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  School as SchoolIcon,
  Analytics as AnalyticsIcon,
  VideoLibrary as VideoIcon,
  Quiz as QuizIcon,
  TrendingUp as TrendingIcon,
  Security as SecurityIcon,
  PlayArrow as PlayIcon
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTracking } from '../contexts/TrackingContext';

const Home = () => {
  const { user } = useAuth();
  const { trackElementClick } = useTracking();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleClickTracking = (event, action) => {
    trackElementClick(event, { action });
  };

  const features = [
    {
      icon: <SchoolIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Interactive Learning',
      description: 'Engage with text, video, and quiz-based content designed for optimal learning outcomes.'
    },
    {
      icon: <AnalyticsIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Progress Tracking',
      description: 'Monitor your learning journey with detailed analytics and performance insights.'
    },
    {
      icon: <VideoIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Video Lessons',
      description: 'High-quality video content with interactive elements and progress tracking.'
    },
    {
      icon: <QuizIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Interactive Quizzes',
      description: 'Test your knowledge with adaptive quizzes and get instant feedback.'
    },
    {
      icon: <TrendingIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Performance Analytics',
      description: 'Track your progress, identify areas for improvement, and celebrate achievements.'
    },
    {
      icon: <SecurityIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Secure Platform',
      description: 'Your data is protected with enterprise-grade security and privacy measures.'
    }
  ];

  const stats = [
    { number: '1000+', label: 'Active Learners' },
    { number: '50+', label: 'Courses Available' },
    { number: '95%', label: 'Completion Rate' },
    { number: '24/7', label: 'Access Available' }
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: { xs: 8, md: 12 },
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography
                variant={isMobile ? 'h3' : 'h2'}
                component="h1"
                gutterBottom
                sx={{ fontWeight: 700, mb: 3 }}
              >
                Master New Skills with
                <Box component="span" sx={{ color: 'secondary.main', display: 'block' }}>
                  Interactive Learning
                </Box>
              </Typography>
              
              <Typography
                variant="h6"
                sx={{ mb: 4, opacity: 0.9, lineHeight: 1.6 }}
              >
                Join thousands of learners who are advancing their careers and expanding their knowledge 
                through our comprehensive learning platform with real-time progress tracking.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                {user ? (
                  <Button
                    component={Link}
                    to="/dashboard"
                    variant="contained"
                    size="large"
                    color="secondary"
                    onClick={(e) => handleClickTracking(e, 'hero_dashboard')}
                    sx={{ py: 1.5, px: 4 }}
                  >
                    Go to Dashboard
                  </Button>
                ) : (
                  <>
                    <Button
                      component={Link}
                      to="/register"
                      variant="contained"
                      size="large"
                      color="secondary"
                      onClick={(e) => handleClickTracking(e, 'hero_signup')}
                      sx={{ py: 1.5, px: 4 }}
                    >
                      Get Started Free
                    </Button>
                    
                    <Button
                      component={Link}
                      to="/courses"
                      variant="outlined"
                      size="large"
                      color="inherit"
                      onClick={(e) => handleClickTracking(e, 'hero_browse_courses')}
                      sx={{ py: 1.5, px: 4, borderColor: 'white', color: 'white' }}
                    >
                      Browse Courses
                    </Button>
                  </>
                )}
              </Stack>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: 400,
                  position: 'relative'
                }}
              >
                <Box
                  sx={{
                    width: 300,
                    height: 300,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}
                >
                  <PlayIcon sx={{ fontSize: 80, color: 'white' }} />
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Stats Section */}
      <Box sx={{ py: 6, bgcolor: 'background.default' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} justifyContent="center">
            {stats.map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" component="div" color="primary" fontWeight="bold">
                    {stat.number}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Box sx={{ py: 8 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h3" component="h2" gutterBottom fontWeight="bold">
              Why Choose Our Platform?
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
              Experience the future of learning with cutting-edge technology and proven methodologies
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: theme.shadows[8]
                    }
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                    <Box sx={{ mb: 2 }}>
                      {feature.icon}
                    </Box>
                    <Typography variant="h6" component="h3" gutterBottom fontWeight="600">
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          py: 8,
          textAlign: 'center'
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h3" component="h2" gutterBottom fontWeight="bold">
            Ready to Start Learning?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            Join our community of learners and take the first step towards your goals today.
          </Typography>
          
          {user ? (
            <Button
              component={Link}
              to="/courses"
              variant="contained"
              size="large"
              color="secondary"
              onClick={(e) => handleClickTracking(e, 'cta_browse_courses')}
              sx={{ py: 1.5, px: 4 }}
            >
              Browse Courses
            </Button>
          ) : (
            <Button
              component={Link}
              to="/register"
              variant="contained"
              size="large"
              color="secondary"
              onClick={(e) => handleClickTracking(e, 'cta_signup')}
              sx={{ py: 1.5, px: 4 }}
            >
              Sign Up Now
            </Button>
          )}
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
