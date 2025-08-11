import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
  Container,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Menu as MenuIcon,
  School as SchoolIcon,
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  Analytics as AnalyticsIcon,
  Logout as LogoutIcon
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTracking } from '../../contexts/TrackingContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { trackElementClick } = useTracking();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState(null);

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMobileMenuOpen = (event) => {
    setMobileMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMobileMenuAnchor(null);
  };

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
    navigate('/');
  };

  const handleNavigation = (path) => {
    handleMenuClose();
    navigate(path);
  };

  const handleClickTracking = (event, action) => {
    trackElementClick(event, { action });
  };

  const renderDesktopMenu = () => (
    <>
      <Button
        color="inherit"
        component={Link}
        to="/courses"
        onClick={(e) => handleClickTracking(e, 'nav_courses')}
        sx={{ mr: 2 }}
      >
        Courses
      </Button>
      
      {user && (
        <>
          <Button
            color="inherit"
            component={Link}
            to="/dashboard"
            onClick={(e) => handleClickTracking(e, 'nav_dashboard')}
            sx={{ mr: 2 }}
            startIcon={<DashboardIcon />}
          >
            Dashboard
          </Button>
          
          <Button
            color="inherit"
            component={Link}
            to="/analytics"
            onClick={(e) => handleClickTracking(e, 'nav_analytics')}
            sx={{ mr: 2 }}
            startIcon={<AnalyticsIcon />}
          >
            Analytics
          </Button>
        </>
      )}
    </>
  );

  const renderMobileMenu = () => (
    <>
      <IconButton
        color="inherit"
        onClick={handleMobileMenuOpen}
        sx={{ display: { xs: 'block', md: 'none' } }}
      >
        <MenuIcon />
      </IconButton>
      
      <Menu
        anchorEl={mobileMenuAnchor}
        open={Boolean(mobileMenuAnchor)}
        onClose={handleMenuClose}
        sx={{ display: { xs: 'block', md: 'none' } }}
      >
        <MenuItem onClick={() => handleNavigation('/courses')}>
          Courses
        </MenuItem>
        
        {user && (
          <>
            <MenuItem onClick={() => handleNavigation('/dashboard')}>
              <DashboardIcon sx={{ mr: 1 }} />
              Dashboard
            </MenuItem>
            
            <MenuItem onClick={() => handleNavigation('/analytics')}>
              <AnalyticsIcon sx={{ mr: 1 }} />
              Analytics
            </MenuItem>
            
            <MenuItem onClick={() => handleNavigation('/profile')}>
              <PersonIcon sx={{ mr: 1 }} />
              Profile
            </MenuItem>
            
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </>
        )}
      </Menu>
    </>
  );

  const renderAuthButtons = () => {
    if (user) {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton
            onClick={handleProfileMenuOpen}
            sx={{ p: 0 }}
          >
            <Avatar
              alt={user.firstName}
              src={user.profilePicture}
              sx={{ width: 32, height: 32 }}
            >
              {user.firstName?.charAt(0)}
            </Avatar>
          </IconButton>
          
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={() => handleNavigation('/profile')}>
              <PersonIcon sx={{ mr: 1 }} />
              Profile
            </MenuItem>
            
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Box>
      );
    }

    return (
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          color="inherit"
          component={Link}
          to="/login"
          onClick={(e) => handleClickTracking(e, 'nav_login')}
        >
          Login
        </Button>
        
        <Button
          variant="contained"
          color="secondary"
          component={Link}
          to="/register"
          onClick={(e) => handleClickTracking(e, 'nav_register')}
        >
          Sign Up
        </Button>
      </Box>
    );
  };

  return (
    <AppBar position="sticky" elevation={1}>
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          {/* Logo/Brand */}
          <Box
            component={Link}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              textDecoration: 'none',
              color: 'inherit',
              mr: 3
            }}
            onClick={(e) => handleClickTracking(e, 'nav_logo')}
          >
            <SchoolIcon sx={{ mr: 1, fontSize: 28 }} />
            <Typography
              variant="h6"
              noWrap
              sx={{
                fontWeight: 700,
                letterSpacing: '.1rem',
                textDecoration: 'none',
              }}
            >
              Learning Platform
            </Typography>
          </Box>

          {/* Desktop Navigation */}
          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' } }}>
            {renderDesktopMenu()}
          </Box>

          {/* Mobile Menu Button */}
          {renderMobileMenu()}

          {/* Auth Buttons */}
          <Box sx={{ ml: 'auto' }}>
            {renderAuthButtons()}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
