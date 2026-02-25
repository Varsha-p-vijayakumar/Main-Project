import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Avatar,
  Menu,
  MenuItem
} from "@mui/material";
import {
  Menu as MenuIcon,
  Home,
  Info,
  ContactSupport,
  School,
  Person,
  Logout,
  Psychology
} from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";

function Homepage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [currentQuote, setCurrentQuote] = useState(0);

  const quotes = [
    { text: "The delicate balance of mentoring someone is not creating them in your own image, but giving them the opportunity to create themselves.", author: "Steven Spielberg" },
    { text: "A mentor is someone who allows you to see the hope inside yourself.", author: "Oprah Winfrey" },
    { text: "Mentoring is a brain to pick, an ear to listen, and a push in the right direction.", author: "John Crosby" },
    { text: "Spoon feeding in the long run teaches us nothing but the shape of the spoon.", author: "E.M. Forster" }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % quotes.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem("userData");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleProfileClick = () => {
    if (user?.role === 'mentor') {
      navigate("/mentor-dashboard");
    } else {
      navigate("/student-dashboard");
    }
    handleCloseMenu();
  };

  const handleLogout = () => {
    localStorage.removeItem("userData");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
    handleCloseMenu();
  };

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const toggleSidebar = (open) => (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }
    setSidebarOpen(open);
  };

  const menuItems = [
    { text: 'Home', icon: <Home />, path: '/' },
    { text: 'Features', icon: <School />, path: '/features' },
  ];

  const features = [
    {
      icon: "👥",
      title: "Connect with Mentors",
      description: "Find experienced mentors who match your academic and career goals"
    },
    {
      icon: "📅",
      title: "Schedule Sessions",
      description: "Book one-on-one mentorship sessions at your convenience"
    },
    {
      icon: "💬",
      title: "Real-time Communication",
      description: "Chat and collaborate with mentors through our platform"
    },
    {
      icon: "📈",
      title: "Track Progress",
      description: "Monitor your learning journey and achievements over time"
    },
    {
      icon: "🧠",
      title: "Mental Health Support",
      description: "Access mental health assessments and wellness resources"
    },
    {
      icon: "🎯",
      title: "Goal Setting",
      description: "Set and achieve your academic and personal development goals"
    }
  ];

  const sidebarContent = (
    <Box
      sx={{ 
        width: 280,
        height: '100%',
        background: 'linear-gradient(135deg, #ecfdf5 0%, #dbeafe 100%)'
      }}
      role="presentation"
      onClick={toggleSidebar(false)}
      onKeyDown={toggleSidebar(false)}
    >
      <Box sx={{ 
        p: 3, 
        display: 'flex', 
        alignItems: 'center', 
        gap: 2, 
        borderBottom: '2px solid rgba(16, 185, 129, 0.2)',
        background: 'rgba(255, 255, 255, 0.5)',
        backdropFilter: 'blur(10px)'
      }}>
        <img
          src="/images/logo.png"
          alt="Zenovate Logo"
          style={{ 
            width: 38, 
            height: 38, 
            borderRadius: '8px', 
            objectFit: 'cover',
            boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
          }}
        />
        <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.3rem' }}>
          <span style={{ 
            background: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent' 
          }}>
            Zenovate
          </span>
        </Typography>
      </Box>
      <List sx={{ px: 2, pt: 2 }}>
        {menuItems.map((item, index) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
            <ListItemButton 
              onClick={() => navigate(item.path)}
              sx={{ 
                borderRadius: '12px',
                py: 1.5,
                px: 2,
                '&:hover': { 
                  bgcolor: 'rgba(16, 185, 129, 0.15)',
                  transform: 'translateX(8px)',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)'
                },
                transition: 'all 0.3s ease'
              }}
            >
              <ListItemIcon sx={{ 
                color: '#059669',
                minWidth: 40
              }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                primaryTypographyProps={{
                  fontWeight: 600,
                  fontSize: '1rem',
                  color: '#064e3b'
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ 
      flexGrow: 1, 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #ecfdf5 0%, #dbeafe 50%, #f0fdfa 100%)',
      position: 'relative'
    }}>

      {/* Navbar */}
      <AppBar 
        position="fixed" 
        elevation={0}
        sx={{ 
          background: 'rgba(255, 255, 255, 0.85)', 
          backdropFilter: 'blur(20px)', 
          borderBottom: '1px solid rgba(16, 185, 129, 0.1)',
          boxShadow: '0 4px 30px rgba(16, 185, 129, 0.08)'
        }}
      >
        <Toolbar sx={{ py: 1 }}>
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ 
              mr: 2, 
              color: '#059669',
              '&:hover': { 
                bgcolor: 'rgba(16, 185, 129, 0.1)',
                transform: 'scale(1.05)'
              },
              transition: 'all 0.3s ease'
            }}
            onClick={toggleSidebar(true)}
          >
            <MenuIcon />
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1, gap: 1.5 }}>
            <img
              src="/images/logo.png"
              alt="Zenovate Logo"
              style={{ 
                width: 42, 
                height: 42, 
                borderRadius: '10px', 
                objectFit: 'cover',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)'
              }}
            />
            <Typography 
              variant="h6" 
              component="div" 
              sx={{ 
                fontWeight: 800,
                fontSize: '1.4rem',
                letterSpacing: '-0.5px'
              }}
            >
              <span style={{ 
                background: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent' 
              }}>
                Zenovate
              </span>
            </Typography>
          </Box>

          {user ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Button
                onClick={handleMenu}
                sx={{
                  color: '#059669',
                  textTransform: 'none',
                  border: '2px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '50px',
                  px: 2.5,
                  py: 0.8,
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  '&:hover': { 
                    bgcolor: 'rgba(16, 185, 129, 0.1)',
                    border: '2px solid rgba(16, 185, 129, 0.5)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)'
                  },
                  transition: 'all 0.3s ease'
                }}
                startIcon={
                  user.profile_image ? (
                    <Avatar 
                      src={user.profile_image} 
                      sx={{ 
                        width: 34, 
                        height: 34, 
                        border: '2px solid #10b981',
                        boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                      }} 
                    />
                  ) : (
                    <Avatar sx={{ 
                      width: 34, 
                      height: 34, 
                      bgcolor: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                      fontSize: 15,
                      fontWeight: 700,
                      boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                    }}>
                      {user.username.charAt(0).toUpperCase()}
                    </Avatar>
                  )
                }
              >
                {user.username}
              </Button>
              <Menu
                id="menu-appbar"
                anchorEl={anchorEl}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                keepMounted
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                open={Boolean(anchorEl)}
                onClose={handleCloseMenu}
                PaperProps={{
                  sx: {
                    mt: 1.5,
                    borderRadius: '12px',
                    boxShadow: '0 8px 32px rgba(16, 185, 129, 0.15)',
                    border: '1px solid rgba(16, 185, 129, 0.1)',
                    minWidth: 180
                  }
                }}
              >
                <MenuItem 
                  onClick={handleProfileClick}
                  sx={{ 
                    py: 1.5,
                    '&:hover': { 
                      bgcolor: 'rgba(16, 185, 129, 0.08)' 
                    }
                  }}
                >
                  <ListItemIcon><Person fontSize="small" sx={{ color: '#059669' }} /></ListItemIcon> 
                  <Typography sx={{ fontWeight: 500 }}>Dashboard</Typography>
                </MenuItem>
                <MenuItem 
                  onClick={handleLogout}
                  sx={{ 
                    py: 1.5,
                    '&:hover': { 
                      bgcolor: 'rgba(239, 68, 68, 0.08)' 
                    }
                  }}
                >
                  <ListItemIcon><Logout fontSize="small" sx={{ color: '#dc2626' }} /></ListItemIcon> 
                  <Typography sx={{ fontWeight: 500 }}>Logout</Typography>
                </MenuItem>
              </Menu>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button 
                color="inherit" 
                component={Link} 
                to="/login" 
                sx={{ 
                  color: '#059669', 
                  fontWeight: 700,
                  textTransform: 'none',
                  fontSize: '1rem',
                  px: 3,
                  py: 1,
                  borderRadius: '50px',
                  border: '2px solid #10b981',
                  '&:hover': {
                    bgcolor: '#10b981',
                    color: '#fff',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                Login
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawer */}
      <Drawer anchor="left" open={sidebarOpen} onClose={toggleSidebar(false)}>
        {sidebarContent}
      </Drawer>

      {/* Hero Section */}
      <Box sx={{
        pt: { xs: 12, md: 16 },
        pb: { xs: 8, md: 12 },
        px: { xs: 2, md: 4 },
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        minHeight: { xs: '650px', md: '750px' }
      }}>
        {/* Background Video */}
        <Box
          component="video"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 1,
            opacity: 1
          }}
          autoPlay
          muted
          loop
          playsInline
        >
          <source src="background.mp4" type="video/mp4" />
        </Box>

        {/* Light Overlay with gradient for readability */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.3) 0%, rgba(59, 130, 246, 0.35) 100%)',
            zIndex: 2
          }}
        />

        {/* Decorative circles */}
        <Box
          sx={{
            position: 'absolute',
            top: '10%',
            right: '5%',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.2) 0%, transparent 70%)',
            zIndex: 2,
            animation: 'float 6s ease-in-out infinite',
            '@keyframes float': {
              '0%, 100%': { transform: 'translateY(0px)' },
              '50%': { transform: 'translateY(-20px)' }
            }
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: '5%',
            left: '3%',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 70%)',
            zIndex: 2,
            animation: 'float 8s ease-in-out infinite',
            '@keyframes float': {
              '0%, 100%': { transform: 'translateY(0px)' },
              '50%': { transform: 'translateY(-30px)' }
            }
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          style={{ position: 'relative', zIndex: 3 }}
        >
          <Container maxWidth="lg">
            <Box
              sx={{
                display: 'inline-block',
                mb: 4,
                px: 4,
                py: 1.5,
                borderRadius: '50px',
                bgcolor: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '2px solid rgba(255, 255, 255, 0.5)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)'
              }}
            >
              <Typography variant="subtitle1" sx={{ 
                color: '#10b981', 
                fontWeight: 800,
                fontSize: '1rem',
                letterSpacing: '0.5px'
              }}>
                ✨ Start Your Learning Journey Today
              </Typography>
            </Box>

            <Typography variant="h1" component="h1" sx={{
              fontWeight: 900,
              mb: 3,
              color: '#ffffff',
              fontSize: { xs: '2.8rem', md: '4.2rem' },
              lineHeight: { xs: 1.2, md: 1.1 },
              letterSpacing: '-1px',
              textShadow: '0 4px 30px rgba(0, 0, 0, 0.5), 0 2px 10px rgba(0, 0, 0, 0.3)'
            }}>
              Welcome to <span style={{
                background: 'linear-gradient(135deg, #fff 0%, #e0f2fe 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: 'none',
                filter: 'drop-shadow(0 4px 20px rgba(0, 0, 0, 0.5))'
              }}>Zenovate</span><br />
              Mentorship Platform
            </Typography>

            <Typography variant="h5" sx={{
              mb: 6,
              color: '#ffffff',
              maxWidth: 700,
              mx: 'auto',
              lineHeight: 1.7,
              fontSize: { xs: '1.15rem', md: '1.4rem' },
              fontWeight: 500,
              textShadow: '0 3px 15px rgba(0, 0, 0, 0.5), 0 1px 5px rgba(0, 0, 0, 0.3)'
            }}>
              Connect with mentors and students to grow your skills and knowledge in a supportive, collaborative environment.
            </Typography>

            <Box sx={{ 
              display: 'flex', 
              gap: 3, 
              justifyContent: 'center', 
              mb: 10, 
              flexWrap: 'wrap',
              px: { xs: 2, sm: 0 }
            }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => {
                  if (user) {
                    // Navigate to appropriate dashboard based on role
                    if (user.role === 'admin') {
                      navigate('/admin-dashboard');
                    } else if (user.role === 'mentor') {
                      navigate('/mentor-dashboard');
                    } else {
                      navigate('/student-dashboard');
                    }
                  } else {
                    navigate('/login');
                  }
                }}
                sx={{
                  py: 2,
                  px: { xs: 4, md: 5 },
                  borderRadius: '16px',
                  fontSize: '1.15rem',
                  fontWeight: 700,
                  background: '#fff',
                  color: '#10b981',
                  textTransform: 'none',
                  boxShadow: '0 12px 35px rgba(0, 0, 0, 0.2)',
                  width: { xs: '100%', sm: 'auto' },
                  minWidth: '200px',
                  '&:hover': {
                    background: '#f0fdf4',
                    transform: 'translateY(-3px)',
                    boxShadow: '0 16px 45px rgba(0, 0, 0, 0.25)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                {user ? 'Go to Dashboard' : 'Get Started'}
              </Button>
              {/* Only show Mental Health Check button for students or unauthenticated users */}
              {(!user || (user.role !== 'mentor' && user.role !== 'admin')) && (
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => {
                    const userData = localStorage.getItem("userData");
                    if (userData) {
                      navigate("/survey");
                    } else {
                      navigate("/login", { state: { redirectTo: "/survey" } });
                    }
                  }}
                  startIcon={<Psychology sx={{ fontSize: '1.5rem' }} />}
                  sx={{
                    py: 2,
                    px: { xs: 4, md: 5 },
                    borderRadius: '16px',
                    fontSize: '1.15rem',
                    fontWeight: 700,
                    background: 'rgba(255, 255, 255, 0.25)',
                    backdropFilter: 'blur(10px)',
                    color: '#fff',
                    textTransform: 'none',
                    border: '2px solid rgba(255, 255, 255, 0.4)',
                    boxShadow: '0 12px 35px rgba(0, 0, 0, 0.15)',
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: '240px',
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.35)',
                      transform: 'translateY(-3px)',
                      boxShadow: '0 16px 45px rgba(0, 0, 0, 0.2)',
                      border: '2px solid rgba(255, 255, 255, 0.6)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Mental Health Check
                </Button>
              )}
            </Box>
          </Container>
        </motion.div>
      </Box>

      {/* Motivational Quotes */}
      <Box sx={{ 
        py: 10, 
        px: { xs: 2, md: 4 },
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(59, 130, 246, 0.08) 100%)',
        position: 'relative',
        zIndex: 3
      }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 800, 
              mb: 5,
              background: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Words of Wisdom
          </Typography>
          <Box sx={{ 
            position: 'relative', 
            minHeight: 180, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            mb: 3
          }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuote}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -30, scale: 0.95 }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
                style={{ position: 'absolute', width: '100%' }}
              >
                <Box sx={{ 
                  p: 4, 
                  borderRadius: '20px',
                  background: 'rgba(255, 255, 255, 0.8)',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 8px 32px rgba(16, 185, 129, 0.15)',
                  border: '1px solid rgba(16, 185, 129, 0.1)'
                }}>
                  <Typography 
                    variant="h5" 
                    sx={{ 
                      fontStyle: 'italic', 
                      color: '#064e3b', 
                      fontWeight: 500, 
                      mb: 3,
                      lineHeight: 1.6,
                      fontSize: { xs: '1.1rem', md: '1.4rem' }
                    }}
                  >
                    "{quotes[currentQuote].text}"
                  </Typography>
                  <Typography 
                    variant="subtitle1" 
                    sx={{ 
                      color: '#3b82f6', 
                      fontWeight: 700,
                      fontSize: '1.1rem'
                    }}
                  >
                    — {quotes[currentQuote].author}
                  </Typography>
                </Box>
              </motion.div>
            </AnimatePresence>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, mt: 4 }}>
            {quotes.map((_, index) => (
              <Box
                key={index}
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  bgcolor: index === currentQuote ? '#10b981' : 'rgba(16, 185, 129, 0.3)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  boxShadow: index === currentQuote ? '0 4px 12px rgba(16, 185, 129, 0.4)' : 'none',
                  transform: index === currentQuote ? 'scale(1.2)' : 'scale(1)',
                  '&:hover': {
                    bgcolor: index === currentQuote ? '#10b981' : 'rgba(16, 185, 129, 0.5)',
                    transform: 'scale(1.2)'
                  }
                }}
                onClick={() => setCurrentQuote(index)}
              />
            ))}
          </Box>
        </Container>
      </Box>

      {/* Features */}
      <Box sx={{ py: 10, px: { xs: 2, md: 4 } }}>
        <Container maxWidth="lg">
          <Typography 
            variant="h3" 
            sx={{ 
              fontWeight: 800, 
              mb: 2,
              textAlign: 'center',
              background: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Why Choose Zenovate?
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              mb: 8,
              textAlign: 'center',
              color: '#6b7280',
              maxWidth: 600,
              mx: 'auto'
            }}
          >
            Discover the features that make our platform unique
          </Typography>
          <Grid container spacing={4} justifyContent="center">
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15, duration: 0.6, ease: "easeOut" }}
                >
                  <Card
                    sx={{
                      height: '100%',
                      borderRadius: '24px',
                      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%)',
                      backdropFilter: 'blur(10px)',
                      border: '2px solid rgba(16, 185, 129, 0.15)',
                      boxShadow: '0 10px 40px rgba(16, 185, 129, 0.1)',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      position: 'relative',
                      overflow: 'visible',
                      '&:hover': { 
                        transform: 'translateY(-12px) scale(1.02)', 
                        boxShadow: '0 20px 60px rgba(16, 185, 129, 0.25)',
                        border: '2px solid rgba(16, 185, 129, 0.3)',
                        '& .feature-icon': {
                          transform: 'scale(1.1) rotate(5deg)',
                          background: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)'
                        }
                      }
                    }}
                  >
                    <CardContent sx={{ p: 4, textAlign: 'center' }}>
                      <Box 
                        className="feature-icon"
                        sx={{ 
                          width: 80, 
                          height: 80, 
                          borderRadius: '20px', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          mb: 3,
                          mx: 'auto',
                          fontSize: '2.5rem', 
                          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(59, 130, 246, 0.15) 100%)',
                          boxShadow: '0 8px 24px rgba(16, 185, 129, 0.15)',
                          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                      >
                        {feature.icon}
                      </Box>
                      <Typography 
                        variant="h5" 
                        sx={{ 
                          fontWeight: 800, 
                          mb: 2, 
                          color: '#064e3b',
                          fontSize: '1.5rem'
                        }}
                      >
                        {feature.title}
                      </Typography>
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          color: '#6b7280',
                          lineHeight: 1.7,
                          fontSize: '1rem'
                        }}
                      >
                        {feature.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
}

export default Homepage;