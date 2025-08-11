import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Box,
  Chip,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Rating,
  LinearProgress,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  PlayArrow as PlayIcon,
  School as SchoolIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingIcon
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTracking } from '../contexts/TrackingContext';

const Courses = () => {
  const { user } = useAuth();
  const { trackElementClick, trackSearch } = useTracking();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [selectedSort, setSelectedSort] = useState('newest');

  // Mock courses data - in real app, this would come from API
  const mockCourses = [
    {
      id: 1,
      title: 'Introduction to Web Development',
      shortDescription: 'Learn the fundamentals of web development including HTML, CSS, and JavaScript.',
      category: 'Programming',
      difficulty: 'Beginner',
      rating: 4.5,
      ratingCount: 128,
      enrollmentCount: 1250,
      totalLessons: 12,
      totalDuration: 8,
      thumbnail: 'https://via.placeholder.com/300x200',
      instructor: 'John Doe',
      isFree: true,
      price: 0
    },
    {
      id: 2,
      title: 'Data Science Fundamentals',
      shortDescription: 'Master the basics of data science, statistics, and machine learning.',
      category: 'Data Science',
      difficulty: 'Intermediate',
      rating: 4.8,
      ratingCount: 89,
      enrollmentCount: 890,
      totalLessons: 15,
      totalDuration: 12,
      thumbnail: 'https://via.placeholder.com/300x200',
      instructor: 'Jane Smith',
      isFree: false,
      price: 49
    },
    {
      id: 3,
      title: 'Mobile App Development with React Native',
      shortDescription: 'Build cross-platform mobile applications using React Native framework.',
      category: 'Programming',
      difficulty: 'Advanced',
      rating: 4.6,
      ratingCount: 67,
      enrollmentCount: 456,
      totalLessons: 18,
      totalDuration: 15,
      thumbnail: 'https://via.placeholder.com/300x200',
      instructor: 'Mike Johnson',
      isFree: false,
      price: 79
    },
    {
      id: 4,
      title: 'Digital Marketing Masterclass',
      shortDescription: 'Learn modern digital marketing strategies and tools for business growth.',
      category: 'Marketing',
      difficulty: 'Beginner',
      rating: 4.4,
      ratingCount: 156,
      enrollmentCount: 2100,
      totalLessons: 20,
      totalDuration: 10,
      thumbnail: 'https://via.placeholder.com/300x200',
      instructor: 'Sarah Wilson',
      isFree: true,
      price: 0
    },
    {
      id: 5,
      title: 'UI/UX Design Principles',
      shortDescription: 'Master the principles of user interface and user experience design.',
      category: 'Design',
      difficulty: 'Intermediate',
      rating: 4.7,
      ratingCount: 98,
      enrollmentCount: 678,
      totalLessons: 14,
      totalDuration: 9,
      thumbnail: 'https://via.placeholder.com/300x200',
      instructor: 'Alex Brown',
      isFree: false,
      price: 59
    },
    {
      id: 6,
      title: 'Business Analytics',
      shortDescription: 'Learn to analyze business data and make data-driven decisions.',
      category: 'Business',
      difficulty: 'Intermediate',
      rating: 4.3,
      ratingCount: 73,
      enrollmentCount: 445,
      totalLessons: 16,
      totalDuration: 11,
      thumbnail: 'https://via.placeholder.com/300x200',
      instructor: 'David Lee',
      isFree: false,
      price: 69
    }
  ];

  const categories = ['All', 'Programming', 'Data Science', 'Marketing', 'Design', 'Business'];
  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'price', label: 'Price: Low to High' }
  ];

  const handleSearch = (query) => {
    setSearchQuery(query);
    trackSearch({
      query,
      results: mockCourses.length,
      filters: {
        category: selectedCategory,
        difficulty: selectedDifficulty,
        sort: selectedSort
      }
    });
  };

  const handleClickTracking = (event, action, courseId) => {
    trackElementClick(event, { action, courseId });
  };

  const filteredCourses = mockCourses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.shortDescription.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || selectedCategory === 'All' || course.category === selectedCategory;
    const matchesDifficulty = !selectedDifficulty || selectedDifficulty === 'All' || course.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const sortedCourses = [...filteredCourses].sort((a, b) => {
    switch (selectedSort) {
      case 'popular':
        return b.enrollmentCount - a.enrollmentCount;
      case 'rating':
        return b.rating - a.rating;
      case 'price':
        return a.price - b.price;
      default:
        return 0; // newest first (already in order)
    }
  });

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
          Explore Courses
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Discover courses that match your interests and skill level
        </Typography>
      </Box>

      {/* Search and Filters */}
      <Card sx={{ mb: 4, p: 3 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={selectedCategory}
                label="Category"
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Difficulty</InputLabel>
              <Select
                value={selectedDifficulty}
                label="Difficulty"
                onChange={(e) => setSelectedDifficulty(e.target.value)}
              >
                {difficulties.map((difficulty) => (
                  <MenuItem key={difficulty} value={difficulty}>
                    {difficulty}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Sort By</InputLabel>
              <Select
                value={selectedSort}
                label="Sort By"
                onChange={(e) => setSelectedSort(e.target.value)}
              >
                {sortOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Card>

      {/* Results Count */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="body1" color="text.secondary">
          Showing {sortedCourses.length} of {mockCourses.length} courses
        </Typography>
      </Box>

      {/* Courses Grid */}
      <Grid container spacing={3}>
        {sortedCourses.map((course) => (
          <Grid item xs={12} sm={6} lg={4} key={course.id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[8]
                }
              }}
            >
              <CardMedia
                component="img"
                height="200"
                image={course.thumbnail}
                alt={course.title}
                sx={{ objectFit: 'cover' }}
              />
              
              <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <Chip 
                      label={course.category} 
                      size="small" 
                      color="primary" 
                      variant="outlined" 
                    />
                    <Chip 
                      label={course.difficulty} 
                      size="small" 
                      color="secondary" 
                      variant="outlined" 
                    />
                  </Box>
                  
                  <Typography variant="h6" component="h3" gutterBottom fontWeight="bold" sx={{ mb: 1 }}>
                    {course.title}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {course.shortDescription}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Rating value={course.rating} precision={0.5} size="small" readOnly />
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                      ({course.ratingCount})
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <SchoolIcon sx={{ fontSize: 16, mr: 0.5, color: 'action.active' }} />
                      <Typography variant="body2" color="text.secondary">
                        {course.totalLessons} lessons
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <ScheduleIcon sx={{ fontSize: 16, mr: 0.5, color: 'action.active' }} />
                      <Typography variant="body2" color="text.secondary">
                        {course.totalDuration}h
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <TrendingIcon sx={{ fontSize: 16, mr: 0.5, color: 'action.active' }} />
                    <Typography variant="body2" color="text.secondary">
                      {course.enrollmentCount.toLocaleString()} enrolled
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ mt: 'auto' }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Instructor: {course.instructor}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" color="primary" fontWeight="bold">
                      {course.isFree ? 'Free' : `$${course.price}`}
                    </Typography>
                    
                    <Button
                      component={Link}
                      to={`/courses/${course.id}`}
                      variant="contained"
                      startIcon={<PlayIcon />}
                      onClick={(e) => handleClickTracking(e, 'course_view', course.id)}
                      size="small"
                    >
                      View Course
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {sortedCourses.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No courses found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting your search criteria or filters
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default Courses;
