import React from 'react';
import { Container, Typography, Box } from '@mui/material';

const Lesson = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Lesson Page
      </Typography>
      <Typography variant="body1" color="text.secondary">
        This page will display lesson content including text, video, and interactive elements.
      </Typography>
    </Container>
  );
};

export default Lesson;
