import React from 'react';
import { Container, Typography, Box } from '@mui/material';

const Analytics = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Analytics Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary">
        This page will display user learning analytics and progress insights.
      </Typography>
    </Container>
  );
};

export default Analytics;
