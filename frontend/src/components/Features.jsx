import React from "react";
import { useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  IconButton,
} from "@mui/material";
import {
  ArrowBack,
  People,
  CalendarMonth,
  Chat,
  TrendingUp,
  Psychology,
  Flag,
  VideoCall,
  Assignment,
  Insights,
  Notifications,
  Security,
  EmojiEvents,
} from "@mui/icons-material";
import { motion } from "framer-motion";

function Features() {
  const navigate = useNavigate();

  const mainFeatures = [
    {
      icon: <People sx={{ fontSize: 40 }} />,
      title: "Connect with Mentors",
      description: "Browse and connect with experienced mentors from various fields. Our matching system helps you find the perfect mentor based on your academic interests, career goals, and learning style.",
      color: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    },
    {
      icon: <CalendarMonth sx={{ fontSize: 40 }} />,
      title: "Schedule Sessions",
      description: "Easy-to-use scheduling system that lets you book one-on-one mentorship sessions at times that work for both you and your mentor. Get reminders and manage your upcoming sessions.",
      color: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
    },
    {
      icon: <Chat sx={{ fontSize: 40 }} />,
      title: "Real-time Communication",
      description: "Stay connected with your mentors through our integrated messaging system. Share files, ask questions, and receive guidance whenever you need it.",
      color: "linear-gradient(135deg, #10b981 0%, #3b82f6 100%)",
    },
    {
      icon: <TrendingUp sx={{ fontSize: 40 }} />,
      title: "Track Progress",
      description: "Monitor your learning journey with detailed analytics and progress tracking. View session history, completed goals, and areas of improvement to stay motivated.",
      color: "linear-gradient(135deg, #059669 0%, #047857 100%)",
    },
    {
      icon: <Psychology sx={{ fontSize: 40 }} />,
      title: "Mental Health Support",
      description: "Access comprehensive mental health assessments and wellness resources. Get personalized recommendations and support when you need it most.",
      color: "linear-gradient(135deg, #3b82f6 0%, #10b981 100%)",
    },
    {
      icon: <Flag sx={{ fontSize: 40 }} />,
      title: "Goal Setting & Tracking",
      description: "Set SMART goals with your mentor and track your progress. Celebrate milestones and stay accountable to your academic and personal development objectives.",
      color: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
    },
  ];

  const additionalFeatures = [
    {
      icon: <VideoCall />,
      title: "Video Conferencing",
      description: "Seamless virtual meetings",
    },
    {
      icon: <Assignment />,
      title: "Session Notes",
      description: "Document your learning",
    },
    {
      icon: <Insights />,
      title: "Performance Analytics",
      description: "Data-driven insights",
    },
    {
      icon: <Notifications />,
      title: "Smart Reminders",
      description: "Never miss a session",
    },
    {
      icon: <Security />,
      title: "Secure Platform",
      description: "Your data is protected",
    },
    {
      icon: <EmojiEvents />,
      title: "Achievements",
      description: "Earn badges and rewards",
    },
  ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #ecfdf5 0%, #dbeafe 50%, #f0fdfa 100%)",
      }}
    >
      {/* Navbar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          background: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(16, 185, 129, 0.1)",
          boxShadow: "0 4px 30px rgba(16, 185, 129, 0.08)",
        }}
      >
        <Toolbar sx={{ py: 1 }}>
          <IconButton
            onClick={() => navigate("/")}
            sx={{
              mr: 2,
              color: "#059669",
              "&:hover": {
                bgcolor: "rgba(16, 185, 129, 0.1)",
                transform: "scale(1.05)",
              },
              transition: "all 0.3s ease",
            }}
          >
            <ArrowBack />
          </IconButton>

          <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1, gap: 1.5 }}>
            <img
              src="/images/logo.png"
              alt="Zenovate Logo"
              style={{
                width: 42,
                height: 42,
                borderRadius: "10px",
                objectFit: "cover",
                boxShadow: "0 4px 12px rgba(16, 185, 129, 0.2)",
              }}
            />
            <Typography
              variant="h6"
              component="div"
              sx={{
                fontWeight: 800,
                fontSize: "1.4rem",
                letterSpacing: "-0.5px",
              }}
            >
              <span
                style={{
                  background: "linear-gradient(135deg, #10b981 0%, #3b82f6 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Zenovate
              </span>
            </Typography>
          </Box>

          <Button
            onClick={() => navigate("/")}
            sx={{
              color: "#059669",
              fontWeight: 700,
              textTransform: "none",
              fontSize: "1rem",
              px: 3,
              py: 1,
              borderRadius: "50px",
              border: "2px solid #10b981",
              "&:hover": {
                bgcolor: "#10b981",
                color: "#fff",
                transform: "translateY(-2px)",
                boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
              },
              transition: "all 0.3s ease",
            }}
          >
            Home
          </Button>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{
          pt: { xs: 12, md: 16 },
          pb: { xs: 6, md: 10 },
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative Background Elements */}
        <Box
          sx={{
            position: "absolute",
            top: "10%",
            right: "-5%",
            width: "400px",
            height: "400px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%)",
            zIndex: 0,
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: "20%",
            left: "-5%",
            width: "300px",
            height: "300px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)",
            zIndex: 0,
          }}
        />

        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Typography
              variant="h2"
              sx={{
                fontWeight: 900,
                mb: 3,
                background: "linear-gradient(135deg, #10b981 0%, #3b82f6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontSize: { xs: "2.5rem", md: "3.5rem" },
              }}
            >
              Platform Features
            </Typography>
            <Typography
              variant="h5"
              sx={{
                mb: 6,
                color: "#6b7280",
                maxWidth: 700,
                mx: "auto",
                lineHeight: 1.7,
              }}
            >
              Everything you need to succeed in your mentorship journey
            </Typography>
          </motion.div>
        </Container>
      </Box>

      {/* Main Features */}
      <Container maxWidth="lg" sx={{ pb: 10 }}>
        <Grid container spacing={4}>
          {mainFeatures.map((feature, index) => (
            <Grid item xs={12} md={6} key={index}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
              >
                <Card
                  sx={{
                    height: "100%",
                    borderRadius: "24px",
                    background: "rgba(255, 255, 255, 0.9)",
                    backdropFilter: "blur(10px)",
                    border: "2px solid rgba(16, 185, 129, 0.15)",
                    boxShadow: "0 10px 40px rgba(16, 185, 129, 0.1)",
                    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                    "&:hover": {
                      transform: "translateY(-8px)",
                      boxShadow: "0 20px 60px rgba(16, 185, 129, 0.2)",
                      border: "2px solid rgba(16, 185, 129, 0.3)",
                    },
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: "20px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        mb: 3,
                        background: feature.color,
                        color: "#fff",
                        boxShadow: "0 8px 24px rgba(16, 185, 129, 0.25)",
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 800,
                        mb: 2,
                        color: "#064e3b",
                      }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        color: "#6b7280",
                        lineHeight: 1.8,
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

      {/* Additional Features */}
      <Box
        sx={{
          py: 10,
          background: "linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(59, 130, 246, 0.05) 100%)",
        }}
      >
        <Container maxWidth="lg">
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              mb: 2,
              textAlign: "center",
              background: "linear-gradient(135deg, #10b981 0%, #3b82f6 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            And Much More
          </Typography>
          <Typography
            variant="h6"
            sx={{
              mb: 6,
              textAlign: "center",
              color: "#6b7280",
              maxWidth: 600,
              mx: "auto",
            }}
          >
            Additional tools to enhance your learning experience
          </Typography>

          <Grid container spacing={3}>
            {additionalFeatures.map((feature, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                >
                  <Card
                    sx={{
                      borderRadius: "16px",
                      background: "rgba(255, 255, 255, 0.8)",
                      border: "1px solid rgba(16, 185, 129, 0.1)",
                      boxShadow: "0 4px 20px rgba(16, 185, 129, 0.08)",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: "0 8px 30px rgba(16, 185, 129, 0.15)",
                      },
                    }}
                  >
                    <CardContent sx={{ p: 3, textAlign: "center" }}>
                      <Box
                        sx={{
                          width: 60,
                          height: 60,
                          borderRadius: "12px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          mx: "auto",
                          mb: 2,
                          background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)",
                          color: "#10b981",
                        }}
                      >
                        {feature.icon}
                      </Box>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 700,
                          mb: 1,
                          color: "#064e3b",
                        }}
                      >
                        {feature.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "#6b7280",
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

      {/* Call to Action */}
      <Box sx={{ py: 12, textAlign: "center" }}>
        <Container maxWidth="md">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                mb: 3,
                color: "#064e3b",
              }}
            >
              Ready to Get Started?
            </Typography>
            <Typography
              variant="h6"
              sx={{
                mb: 5,
                color: "#6b7280",
                lineHeight: 1.7,
              }}
            >
              Join thousands of students and mentors transforming their learning journey
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate("/login")}
              sx={{
                py: 2,
                px: 6,
                borderRadius: "16px",
                fontSize: "1.15rem",
                fontWeight: 700,
                background: "linear-gradient(135deg, #10b981 0%, #3b82f6 100%)",
                textTransform: "none",
                boxShadow: "0 12px 35px rgba(16, 185, 129, 0.3)",
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: "0 16px 45px rgba(16, 185, 129, 0.4)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Get Started Now
            </Button>
          </motion.div>
        </Container>
      </Box>
    </Box>
  );
}

export default Features;
