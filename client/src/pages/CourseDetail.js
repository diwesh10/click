import React from 'react';
import { Container, Typography, Box } from '@mui/material';

const CourseDetail = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Course Detail Page
      </Typography>
      <Typography variant="body1" color="text.secondary">
        This page will show detailed course information, lessons, and enrollment options.
      </Typography>
    </Container>
  );
};

export default CourseDetail;
