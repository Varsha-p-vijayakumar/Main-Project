import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Card,
  Grid,
  Button,
  Chip,
  Avatar,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Divider,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  InputAdornment,
  Drawer,
  ListItemButton,
  ListItemIcon,
  Fade,
  Zoom,
} from "@mui/material";
import {
  Dashboard,
  People,
  School,
  Assignment,
  Warning,
  TrendingUp,
  CalendarToday,
  CheckCircle,
  Person,
  Delete,
  Add,
  Search,
  Home,
  Logout,
  Menu as MenuIcon,
  Psychology,
  BarChart,
  AdminPanelSettings,
  Group,
  PersonAdd,
  Edit,
  EventNote,
  Assessment,
  Timeline,
} from "@mui/icons-material";
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

const pulseAnimation = `
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.8; }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-20px); }
  }
  @keyframes slideIn {
    0% { transform: translateY(30px); opacity: 0; }
    100% { transform: translateY(0); opacity: 1; }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes scaleUp {
    from { opacity: 0; transform: scale(0.95); }
    to { opacity: 1; transform: scale(1); }
  }
  @keyframes shimmer {
    0% { background-position: -1000px 0; }
    100% { background-position: 1000px 0; }
  }
  @keyframes slideRight {
    from { width: 0%; }
    to { width: 70%; }
  }
  @keyframes rotateGlow {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [currentUser, setCurrentUser] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "" });

  // Dialogs
  const [openAddUserDialog, setOpenAddUserDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Form states
  const [addUserForm, setAddUserForm] = useState({
    username: "",
    email: "",
    password: "DefaultPass123!",
    role: "student",
    department: "",
    rollnumber: "",
  });

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    const token = localStorage.getItem("token");

    if (!userData || userData.role !== "admin") {
      navigate("/login");
      return;
    }

    setCurrentUser(userData);
    fetchDashboardData();
  }, [navigate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch admin dashboard data
      const adminRes = await axios.get("http://127.0.0.1:8000/api/admin/");
      const { students: studentsData, mentors: mentorsData, analytics: analyticsData } = adminRes.data;

      setStudents(studentsData || []);
      setMentors(mentorsData || []);
      setAnalytics(analyticsData || {});

      // Fetch all sessions
      const sessionsRes = await axios.get("http://127.0.0.1:8000/api/sessions/");
      setSessions(Array.isArray(sessionsRes.data) ? sessionsRes.data : []);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setSnackbar({
        open: true,
        message: "Failed to load dashboard data"
      });
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleBackHome = () => {
    navigate("/");
  };

  const handleAddUser = () => {
    setOpenAddUserDialog(true);
  };

  const handleCloseAddUserDialog = () => {
    setOpenAddUserDialog(false);
    setAddUserForm({
      username: "",
      email: "",
      password: "DefaultPass123!",
      role: "student",
      department: "",
      rollnumber: "",
    });
  };

  const handleAddUserFormChange = (e) => {
    setAddUserForm({ ...addUserForm, [e.target.name]: e.target.value });
  };

  const submitAddUser = async () => {
    try {
      if (!addUserForm.username || !addUserForm.email) {
        setSnackbar({ open: true, message: "Please fill in required fields" });
        return;
      }

      const payload = {
        username: addUserForm.username,
        email: addUserForm.email,
        password: addUserForm.password,
        role: addUserForm.role,
        department: addUserForm.department,
        rollnumber: addUserForm.role === "student" ? addUserForm.rollnumber : "",
      };

      await axios.post("http://127.0.0.1:8000/api/signup/", payload);

      setSnackbar({ open: true, message: `✅ ${addUserForm.role} added successfully!` });
      handleCloseAddUserDialog();
      fetchDashboardData();
    } catch (error) {
      console.error("Error adding user:", error);
      const errorMsg = error.response?.data?.error || "Failed to add user";
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const handleDeleteUser = (user) => {
    setUserToDelete(user);
    setOpenDeleteDialog(true);
  };

  const confirmDeleteUser = async () => {
    try {
      await axios.delete("http://127.0.0.1:8000/api/admin/", {
        data: { user_id: userToDelete.id }
      });

      setSnackbar({ open: true, message: "✅ User deleted successfully!" });
      setOpenDeleteDialog(false);
      setUserToDelete(null);
      fetchDashboardData();
    } catch (error) {
      console.error("Error deleting user:", error);
      setSnackbar({ open: true, message: "❌ Failed to delete user" });
    }
  };

  const filteredStudents = students.filter((student) =>
    student.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.rollnumber?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredMentors = mentors.filter((mentor) =>
    mentor.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mentor.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Chart data
  const getUsersByDepartment = () => {
    const departmentCounts = {};
    [...students, ...mentors].forEach((user) => {
      const dept = user.department || "Unknown";
      departmentCounts[dept] = (departmentCounts[dept] || 0) + 1;
    });
    return Object.keys(departmentCounts).map((dept) => ({
      name: dept,
      count: departmentCounts[dept],
    }));
  };

  const getSessionsOverTime = () => {
    const monthCounts = {};
    sessions.forEach((session) => {
      const month = new Date(session.date).toLocaleDateString('en-US', { month: 'short' });
      monthCounts[month] = (monthCounts[month] || 0) + 1;
    });
    return Object.keys(monthCounts).map((month) => ({
      month,
      sessions: monthCounts[month],
    }));
  };

  const COLORS = ['#6b9e78', '#3b82f6', '#fbbf24', '#ef4444', '#8b5cf6', '#ec4899'];

  const stats = [
    {
      label: "Total Students",
      value: analytics?.totalStudents || 0,
      icon: <School />,
      color: "#3b82f6",
      gradient: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    },
    {
      label: "Total Mentors",
      value: analytics?.totalMentors || 0,
      icon: <Group />,
      color: "#6b9e78",
      gradient: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
    },
    {
      label: "Total Sessions",
      value: analytics?.totalSessions || 0,
      icon: <EventNote />,
      color: "#8b5cf6",
      gradient: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
    },
    {
      label: "Pending Follow-ups",
      value: analytics?.pendingFollowUps || 0,
      icon: <Warning />,
      color: "#fbbf24",
      gradient: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
    },
  ];

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #f5f7fa 0%, #e8f0f2 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Animated Background */}
        <Box
          sx={{
            position: "absolute",
            top: "20%",
            right: "10%",
            width: "400px",
            height: "400px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(107, 158, 120, 0.15) 0%, transparent 70%)",
            filter: "blur(60px)",
            animation: "float 8s ease-in-out infinite",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: "20%",
            left: "10%",
            width: "350px",
            height: "350px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)",
            filter: "blur(60px)",
            animation: "float 8s ease-in-out infinite",
            animationDelay: "2s",
          }}
        />

        {/* Loading Content */}
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            textAlign: "center",
          }}
        >
          <Box
            sx={{
              width: 100,
              height: 100,
              borderRadius: "24px",
              background: "linear-gradient(135deg, #6b9e78 0%, #3b82f6 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px",
              boxShadow: "0 20px 60px rgba(107, 158, 120, 0.3)",
              animation: "pulse 2s ease-in-out infinite",
            }}
          >
            <Dashboard sx={{ fontSize: 50, color: "white" }} />
          </Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              mb: 2,
              background: "linear-gradient(135deg, #6b9e78 0%, #3b82f6 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Loading Dashboard
          </Typography>
          <Box
            sx={{
              width: "200px",
              height: "6px",
              borderRadius: "3px",
              background: "rgba(107, 158, 120, 0.1)",
              margin: "0 auto",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                width: "100%",
                height: "100%",
                background: "linear-gradient(90deg, #6b9e78 0%, #3b82f6 50%, #6b9e78 100%)",
                backgroundSize: "200% 100%",
                animation: "shimmer 1.5s ease-in-out infinite",
              }}
            />
          </Box>
        </Box>
      </Box>
    );
  }

  const renderOverview = () => (
    <Fade in timeout={500}>
      <Box sx={{ animation: 'fadeIn 0.5s ease' }}>
        {/* Welcome Header */}
        <Card
          sx={{
            p: 4,
            mb: 4,
            borderRadius: "24px",
            background: "linear-gradient(135deg, #6b9e78 0%, #3b82f6 50%, #8b5cf6 100%)",
            border: "none",
            boxShadow: "0 20px 60px rgba(107, 158, 120, 0.3)",
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: "-50%",
              right: "-10%",
              width: "400px",
              height: "400px",
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.1)",
              filter: "blur(60px)",
            },
          }}
        >
          <Box sx={{ position: "relative", zIndex: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
              <Box>
                <Typography
                  sx={{
                    fontSize: { xs: "24px", md: "32px" },
                    fontWeight: 900,
                    color: "white",
                    mb: 1,
                    textShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
                  }}
                >
                  Welcome back, Admin! 👋
                </Typography>
                <Typography
                  sx={{
                    fontSize: { xs: "14px", md: "16px" },
                    color: "rgba(255, 255, 255, 0.9)",
                    maxWidth: "600px",
                  }}
                >
                  Here's what's happening with your mentorship platform today. Monitor system health, manage users, and track performance metrics.
                </Typography>
              </Box>
              <Box
                sx={{
                  width: { xs: 60, md: 80 },
                  height: { xs: 60, md: 80 },
                  borderRadius: "20px",
                  background: "rgba(255, 255, 255, 0.2)",
                  backdropFilter: "blur(10px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "2px solid rgba(255, 255, 255, 0.3)",
                }}
              >
                <AdminPanelSettings sx={{ fontSize: { xs: 40, md: 50 }, color: "white" }} />
              </Box>
            </Box>
          </Box>
        </Card>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {stats.map((stat, index) => (
            <Grid item xs={12} sm={6} lg={3} key={index}>
              <Zoom in timeout={300 + index * 100}>
                <Card
                  sx={{
                    p: 3.5,
                    height: "100%",
                    background: "rgba(255, 255, 255, 0.95)",
                    backdropFilter: "blur(20px)",
                    borderRadius: "24px",
                    border: "2px solid rgba(168, 213, 186, 0.15)",
                    boxShadow: "0 8px 32px rgba(107, 158, 120, 0.12)",
                    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                    position: "relative",
                    overflow: "hidden",
                    cursor: "pointer",
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "5px",
                      background: stat.gradient,
                    },
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: stat.gradient,
                      opacity: 0,
                      transition: "opacity 0.4s ease",
                    },
                    "&:hover": {
                      transform: "translateY(-10px) scale(1.03)",
                      boxShadow: `0 20px 60px ${stat.color}30`,
                      borderColor: `${stat.color}30`,
                      "&::after": {
                        opacity: 0.03,
                      },
                    },
                  }}
                >
                  <Box sx={{ position: "relative", zIndex: 1 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        mb: 2
                      }}
                    >
                      <Box
                        sx={{
                          width: 64,
                          height: 64,
                          borderRadius: "18px",
                          background: stat.gradient,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "white",
                          boxShadow: `0 10px 30px ${stat.color}40`,
                          transition: "all 0.3s ease",
                          "&:hover": {
                            transform: "rotate(5deg) scale(1.1)",
                          },
                        }}
                      >
                        {React.cloneElement(stat.icon, { sx: { fontSize: 32 } })}
                      </Box>
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: "8px",
                          background: `${stat.color}15`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <TrendingUp sx={{ fontSize: 18, color: stat.color }} />
                      </Box>
                    </Box>
                    <Box>
                      <Typography
                        sx={{
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "#64748b",
                          mb: 1,
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                        }}
                      >
                        {stat.label}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: "36px",
                          fontWeight: 900,
                          background: stat.gradient,
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          lineHeight: 1,
                          mb: 1,
                        }}
                      >
                        {stat.value}
                      </Typography>
                      <Box
                        sx={{
                          width: "100%",
                          height: "4px",
                          borderRadius: "2px",
                          background: `${stat.color}10`,
                          overflow: "hidden",
                          mt: 2,
                        }}
                      >
                        <Box
                          sx={{
                            height: "100%",
                            width: "70%",
                            background: stat.gradient,
                            animation: "slideIn 1s ease",
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                </Card>
              </Zoom>
            </Grid>
          ))}
        </Grid>

        {/* Charts Section */}
        <Grid container spacing={3} sx={{ mt: 10, mb: 4, position: "relative" }}>
          {/* Department Distribution */}
          <Grid item xs={12} sm={6} lg={3}>
            <Card
              sx={{
                p: 3,
                borderRadius: "24px",
                background: "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(20px)",
                border: "1.5px solid rgba(168, 213, 186, 0.2)",
                boxShadow: "0 8px 32px rgba(107, 158, 120, 0.12)",
                height: "500px",
                transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                overflow: "hidden",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "4px",
                  background: "linear-gradient(90deg, #6b9e78 0%, #3b82f6 50%, #8b5cf6 100%)",
                },
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 16px 48px rgba(107, 158, 120, 0.2)",
                },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "12px",
                    background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    boxShadow: "0 8px 24px rgba(139, 92, 246, 0.3)",
                  }}
                >
                  <BarChart sx={{ fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography
                    sx={{
                      fontSize: "20px",
                      fontWeight: 800,
                      color: "#db2777", // Pinkish color to match screenshot
                    }}
                  >
                    Users by Department
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "12px",
                      color: "#64748b",
                      fontWeight: 600,
                    }}
                  >
                    Distribution across {getUsersByDepartment().length} departments
                  </Typography>
                </Box>
              </Box>
              <Box sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "360px",
                position: "relative",
                zIndex: 1
              }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <defs>
                      <linearGradient id="colorGrad1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6b9e78" stopOpacity={0.9} />
                        <stop offset="95%" stopColor="#5a8566" stopOpacity={0.9} />
                      </linearGradient>
                      <linearGradient id="colorGrad2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9} />
                        <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.9} />
                      </linearGradient>
                      <linearGradient id="colorGrad3" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.9} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.9} />
                      </linearGradient>
                      <linearGradient id="colorGrad4" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.9} />
                        <stop offset="95%" stopColor="#dc2626" stopOpacity={0.9} />
                      </linearGradient>
                      <linearGradient id="colorGrad5" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.9} />
                        <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.9} />
                      </linearGradient>
                      <linearGradient id="colorGrad6" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.9} />
                        <stop offset="95%" stopColor="#db2777" stopOpacity={0.9} />
                      </linearGradient>
                    </defs>
                    <Pie
                      data={getUsersByDepartment()}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={75}
                      innerRadius={45}
                      paddingAngle={5}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={{
                        stroke: '#3b82f6', // Match blue color from screenshot
                        strokeWidth: 1,
                      }}
                    >
                      {getUsersByDepartment().map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={`url(#colorGrad${(index % 6) + 1})`}
                          stroke="#ffffff"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "rgba(255, 255, 255, 0.95)",
                        backdropFilter: "blur(10px)",
                        border: "1px solid rgba(107, 158, 120, 0.2)",
                        borderRadius: "12px",
                        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      iconType="circle"
                      wrapperStyle={{
                        paddingTop: "20px",
                        fontSize: "14px",
                        fontWeight: 600,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </Card>
          </Grid>
        </Grid>

        {/* Activity Overview */}
        <Card
          sx={{
            p: 4,
            borderRadius: "24px",
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            border: "1.5px solid rgba(168, 213, 186, 0.2)",
            boxShadow: "0 8px 32px rgba(107, 158, 120, 0.12)",
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "4px",
              background: "linear-gradient(90deg, #6b9e78 0%, #3b82f6 25%, #8b5cf6 50%, #fbbf24 75%, #ef4444 100%)",
            },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: "12px",
                background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                boxShadow: "0 8px 24px rgba(139, 92, 246, 0.3)",
              }}
            >
              <Assessment sx={{ fontSize: 28 }} />
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "#1e293b",
                }}
              >
                System Activity Summary
              </Typography>
              <Typography
                sx={{
                  fontSize: "12px",
                  color: "#64748b",
                }}
              >
                Real-time platform metrics
              </Typography>
            </Box>
          </Box>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Zoom in timeout={400}>
                <Box
                  sx={{
                    p: 3,
                    borderRadius: "16px",
                    background: "linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(29, 78, 216, 0.03) 100%)",
                    border: "2px solid rgba(59, 130, 246, 0.15)",
                    transition: "all 0.3s ease",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden",
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      background: "linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, transparent 100%)",
                      opacity: 0,
                      transition: "opacity 0.3s ease",
                    },
                    "&:hover": {
                      transform: "translateY(-4px) scale(1.02)",
                      boxShadow: "0 12px 32px rgba(59, 130, 246, 0.2)",
                      borderColor: "rgba(59, 130, 246, 0.3)",
                      "&::before": {
                        opacity: 1,
                      },
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: "10px",
                        background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        boxShadow: "0 4px 14px rgba(59, 130, 246, 0.3)",
                      }}
                    >
                      <CheckCircle sx={{ fontSize: 22 }} />
                    </Box>
                  </Box>
                  <Typography sx={{ fontSize: "13px", color: "#64748b", mb: 1, fontWeight: 600 }}>
                    Completed Sessions
                  </Typography>
                  <Typography sx={{ fontSize: "28px", fontWeight: 800, color: "#3b82f6" }}>
                    {analytics?.completedSessions || 0}
                  </Typography>
                </Box>
              </Zoom>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Zoom in timeout={500}>
                <Box
                  sx={{
                    p: 3,
                    borderRadius: "16px",
                    background: "linear-gradient(135deg, rgba(251, 191, 36, 0.08) 0%, rgba(245, 158, 11, 0.03) 100%)",
                    border: "2px solid rgba(251, 191, 36, 0.15)",
                    transition: "all 0.3s ease",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden",
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      background: "linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, transparent 100%)",
                      opacity: 0,
                      transition: "opacity 0.3s ease",
                    },
                    "&:hover": {
                      transform: "translateY(-4px) scale(1.02)",
                      boxShadow: "0 12px 32px rgba(251, 191, 36, 0.2)",
                      borderColor: "rgba(251, 191, 36, 0.3)",
                      "&::before": {
                        opacity: 1,
                      },
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: "10px",
                        background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        boxShadow: "0 4px 14px rgba(251, 191, 36, 0.3)",
                      }}
                    >
                      <Warning sx={{ fontSize: 22 }} />
                    </Box>
                  </Box>
                  <Typography sx={{ fontSize: "13px", color: "#64748b", mb: 1, fontWeight: 600 }}>
                    Risk Students
                  </Typography>
                  <Typography sx={{ fontSize: "28px", fontWeight: 800, color: "#fbbf24" }}>
                    {analytics?.riskStudents || 0}
                  </Typography>
                </Box>
              </Zoom>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Zoom in timeout={600}>
                <Box
                  sx={{
                    p: 3,
                    borderRadius: "16px",
                    background: "linear-gradient(135deg, rgba(107, 158, 120, 0.08) 0%, rgba(90, 133, 102, 0.03) 100%)",
                    border: "2px solid rgba(107, 158, 120, 0.15)",
                    transition: "all 0.3s ease",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden",
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      background: "linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, transparent 100%)",
                      opacity: 0,
                      transition: "opacity 0.3s ease",
                    },
                    "&:hover": {
                      transform: "translateY(-4px) scale(1.02)",
                      boxShadow: "0 12px 32px rgba(107, 158, 120, 0.2)",
                      borderColor: "rgba(107, 158, 120, 0.3)",
                      "&::before": {
                        opacity: 1,
                      },
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: "10px",
                        background: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        boxShadow: "0 4px 14px rgba(107, 158, 120, 0.3)",
                      }}
                    >
                      <EventNote sx={{ fontSize: 22 }} />
                    </Box>
                  </Box>
                  <Typography sx={{ fontSize: "13px", color: "#64748b", mb: 1, fontWeight: 600 }}>
                    Active Sessions
                  </Typography>
                  <Typography sx={{ fontSize: "28px", fontWeight: 800, color: "#6b9e78" }}>
                    {analytics?.activeSessions || 0}
                  </Typography>
                </Box>
              </Zoom>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Zoom in timeout={700}>
                <Box
                  sx={{
                    p: 3,
                    borderRadius: "16px",
                    background: "linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(124, 58, 237, 0.03) 100%)",
                    border: "2px solid rgba(139, 92, 246, 0.15)",
                    transition: "all 0.3s ease",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden",
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      background: "linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, transparent 100%)",
                      opacity: 0,
                      transition: "opacity 0.3s ease",
                    },
                    "&:hover": {
                      transform: "translateY(-4px) scale(1.02)",
                      boxShadow: "0 12px 32px rgba(139, 92, 246, 0.2)",
                      borderColor: "rgba(139, 92, 246, 0.3)",
                      "&::before": {
                        opacity: 1,
                      },
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: "10px",
                        background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        boxShadow: "0 4px 14px rgba(139, 92, 246, 0.3)",
                      }}
                    >
                      <People sx={{ fontSize: 22 }} />
                    </Box>
                  </Box>
                  <Typography sx={{ fontSize: "13px", color: "#64748b", mb: 1, fontWeight: 600 }}>
                    Total Users
                  </Typography>
                  <Typography sx={{ fontSize: "28px", fontWeight: 800, color: "#8b5cf6" }}>
                    {(analytics?.totalStudents || 0) + (analytics?.totalMentors || 0)}
                  </Typography>
                </Box>
              </Zoom>
            </Grid>
          </Grid>
        </Card>
      </Box>
    </Fade>
  );

  const renderStudents = () => (
    <Fade in timeout={500}>
      <Box>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Typography sx={{ fontSize: "24px", fontWeight: 700, color: "#1e293b" }}>
            Student Management
          </Typography>
          <Button
            startIcon={<PersonAdd />}
            onClick={handleAddUser}
            sx={{
              px: 3,
              py: 1.25,
              borderRadius: "12px",
              fontWeight: 600,
              color: "white",
              background: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
              boxShadow: "0 4px 14px rgba(107, 158, 120, 0.25)",
              transition: "all 0.3s ease",
              textTransform: "none",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 6px 20px rgba(107, 158, 120, 0.35)",
              },
            }}
          >
            Add Student
          </Button>
        </Box>

        <Card
          sx={{
            borderRadius: "20px",
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            border: "1.5px solid rgba(168, 213, 186, 0.2)",
            boxShadow: "0 8px 32px rgba(107, 158, 120, 0.12)",
            overflow: "hidden",
          }}
        >
          <Box sx={{ p: 3 }}>
            <TextField
              fullWidth
              placeholder="Search students by name, email, or roll number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: "#94a3b8" }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 3,
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                  background: "rgba(248, 250, 252, 0.8)",
                  "&:hover": {
                    background: "rgba(248, 250, 252, 1)",
                  },
                },
              }}
            />

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>Roll Number</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>Department</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#64748b" }} align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow
                      key={student.id}
                      sx={{
                        "&:hover": {
                          background: "rgba(107, 158, 120, 0.05)",
                        },
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              background: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
                            }}
                          >
                            {student.name?.[0]?.toUpperCase()}
                          </Avatar>
                          <Typography sx={{ fontWeight: 600 }}>{student.name}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{student.email}</TableCell>
                      <TableCell>{student.rollnumber || "-"}</TableCell>
                      <TableCell>
                        <Chip
                          label={student.department || "Unknown"}
                          size="small"
                          sx={{
                            background: "rgba(59, 130, 246, 0.1)",
                            color: "#3b82f6",
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          onClick={() => handleDeleteUser(student)}
                          sx={{
                            color: "#ef4444",
                            "&:hover": {
                              background: "rgba(239, 68, 68, 0.1)",
                            },
                          }}
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {filteredStudents.length === 0 && (
              <Box sx={{ textAlign: "center", py: 8 }}>
                <Typography sx={{ color: "#94a3b8", fontSize: "16px" }}>
                  No students found
                </Typography>
              </Box>
            )}
          </Box>
        </Card>
      </Box>
    </Fade>
  );

  const renderMentors = () => (
    <Fade in timeout={500}>
      <Box>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Typography sx={{ fontSize: "24px", fontWeight: 700, color: "#1e293b" }}>
            Mentor Management
          </Typography>
          <Button
            startIcon={<PersonAdd />}
            onClick={() => {
              setAddUserForm({ ...addUserForm, role: "mentor" });
              setOpenAddUserDialog(true);
            }}
            sx={{
              px: 3,
              py: 1.25,
              borderRadius: "12px",
              fontWeight: 600,
              color: "white",
              background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
              boxShadow: "0 4px 14px rgba(59, 130, 246, 0.25)",
              transition: "all 0.3s ease",
              textTransform: "none",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 6px 20px rgba(59, 130, 246, 0.35)",
              },
            }}
          >
            Add Mentor
          </Button>
        </Box>

        <Card
          sx={{
            borderRadius: "20px",
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            border: "1.5px solid rgba(168, 213, 186, 0.2)",
            boxShadow: "0 8px 32px rgba(107, 158, 120, 0.12)",
            overflow: "hidden",
          }}
        >
          <Box sx={{ p: 3 }}>
            <TextField
              fullWidth
              placeholder="Search mentors by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: "#94a3b8" }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 3,
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                  background: "rgba(248, 250, 252, 0.8)",
                  "&:hover": {
                    background: "rgba(248, 250, 252, 1)",
                  },
                },
              }}
            />

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>Department</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#64748b" }} align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredMentors.map((mentor) => (
                    <TableRow
                      key={mentor.id}
                      sx={{
                        "&:hover": {
                          background: "rgba(59, 130, 246, 0.05)",
                        },
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
                            }}
                          >
                            {mentor.name?.[0]?.toUpperCase()}
                          </Avatar>
                          <Typography sx={{ fontWeight: 600 }}>{mentor.name}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{mentor.email}</TableCell>
                      <TableCell>
                        <Chip
                          label={mentor.department || "Unknown"}
                          size="small"
                          sx={{
                            background: "rgba(107, 158, 120, 0.1)",
                            color: "#6b9e78",
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          onClick={() => handleDeleteUser(mentor)}
                          sx={{
                            color: "#ef4444",
                            "&:hover": {
                              background: "rgba(239, 68, 68, 0.1)",
                            },
                          }}
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {filteredMentors.length === 0 && (
              <Box sx={{ textAlign: "center", py: 8 }}>
                <Typography sx={{ color: "#94a3b8", fontSize: "16px" }}>
                  No mentors found
                </Typography>
              </Box>
            )}
          </Box>
        </Card>
      </Box>
    </Fade>
  );

  const renderReports = () => (
    <Fade in timeout={500}>
      <Box>
        <Typography sx={{ fontSize: "24px", fontWeight: 700, color: "#1e293b", mb: 3 }}>
          System Reports & Analytics
        </Typography>

        <Grid container spacing={3}>
          {/* Mentorship Effectiveness */}
          <Grid item xs={12} lg={6}>
            <Card
              sx={{
                p: 3,
                borderRadius: "20px",
                background: "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(20px)",
                border: "1.5px solid rgba(168, 213, 186, 0.2)",
                boxShadow: "0 8px 32px rgba(107, 158, 120, 0.12)",
              }}
            >
              <Typography
                sx={{
                  fontSize: "18px",
                  fontWeight: 700,
                  mb: 3,
                  color: "#1e293b",
                }}
              >
                Mentorship Effectiveness
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography sx={{ fontSize: "14px", color: "#64748b" }}>
                    Session Completion Rate
                  </Typography>
                  <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#6b9e78" }}>
                    {analytics?.totalSessions > 0
                      ? Math.round((analytics?.completedSessions / analytics?.totalSessions) * 100)
                      : 0}%
                  </Typography>
                </Box>
                <Box
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    background: "rgba(107, 158, 120, 0.1)",
                    overflow: "hidden",
                  }}
                >
                  <Box
                    sx={{
                      height: "100%",
                      width: `${analytics?.totalSessions > 0
                        ? (analytics?.completedSessions / analytics?.totalSessions) * 100
                        : 0}%`,
                      background: "linear-gradient(90deg, #6b9e78 0%, #5a8566 100%)",
                      transition: "width 1s ease",
                    }}
                  />
                </Box>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography sx={{ fontSize: "14px", color: "#64748b" }}>
                    Follow-up Completion Rate
                  </Typography>
                  <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#3b82f6" }}>
                    {analytics?.completedSessions + analytics?.pendingFollowUps > 0
                      ? Math.round(
                        (analytics?.completedSessions /
                          (analytics?.completedSessions + analytics?.pendingFollowUps)) *
                        100
                      )
                      : 0}%
                  </Typography>
                </Box>
                <Box
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    background: "rgba(59, 130, 246, 0.1)",
                    overflow: "hidden",
                  }}
                >
                  <Box
                    sx={{
                      height: "100%",
                      width: `${analytics?.completedSessions + analytics?.pendingFollowUps > 0
                        ? (analytics?.completedSessions /
                          (analytics?.completedSessions + analytics?.pendingFollowUps)) *
                        100
                        : 0
                        }%`,
                      background: "linear-gradient(90deg, #3b82f6 0%, #1d4ed8 100%)",
                      transition: "width 1s ease",
                    }}
                  />
                </Box>
              </Box>

              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography sx={{ fontSize: "14px", color: "#64748b" }}>
                    Student-Mentor Ratio
                  </Typography>
                  <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#8b5cf6" }}>
                    {analytics?.totalMentors > 0
                      ? Math.round((analytics?.totalStudents / analytics?.totalMentors) * 10) / 10
                      : 0}
                    :1
                  </Typography>
                </Box>
                <Box
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    background: "rgba(139, 92, 246, 0.1)",
                    overflow: "hidden",
                  }}
                >
                  <Box
                    sx={{
                      height: "100%",
                      width: `${Math.min(
                        (analytics?.totalStudents / analytics?.totalMentors / 20) * 100,
                        100
                      )}%`,
                      background: "linear-gradient(90deg, #8b5cf6 0%, #7c3aed 100%)",
                      transition: "width 1s ease",
                    }}
                  />
                </Box>
              </Box>
            </Card>
          </Grid>

          {/* Quick Stats */}
          <Grid item xs={12} lg={6}>
            <Card
              sx={{
                p: 3,
                borderRadius: "20px",
                background: "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(20px)",
                border: "1.5px solid rgba(168, 213, 186, 0.2)",
                boxShadow: "0 8px 32px rgba(107, 158, 120, 0.12)",
              }}
            >
              <Typography
                sx={{
                  fontSize: "18px",
                  fontWeight: 700,
                  mb: 3,
                  color: "#1e293b",
                }}
              >
                System Health
              </Typography>

              <List>
                <ListItem>
                  <ListItemIcon>
                    <CheckCircle sx={{ color: "#6b9e78" }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Active Users"
                    secondary={`${(analytics?.totalStudents || 0) + (analytics?.totalMentors || 0)} total users in system`}
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemIcon>
                    <EventNote sx={{ color: "#3b82f6" }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Session Activity"
                    secondary={`${analytics?.totalSessions || 0} sessions recorded`}
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemIcon>
                    <Warning sx={{ color: "#fbbf24" }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Pending Actions"
                    secondary={`${analytics?.pendingFollowUps || 0} follow-ups pending`}
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemIcon>
                    <TrendingUp sx={{ color: "#8b5cf6" }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="System Growth"
                    secondary="Stable and operational"
                  />
                </ListItem>
              </List>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Fade>
  );

  return (
    <Box
      sx={{
        width: "100vw",
        minHeight: "100vh",
        margin: 0,
        padding: 0,
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(135deg, #f5f7fa 0%, #e8f0f2 50%, #fef9f3 100%)",
      }}
    >
      <style>{pulseAnimation}</style>

      {/* Background Effects */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: 0.05,
          pointerEvents: "none",
          backgroundImage: `radial-gradient(circle at 25px 25px, #a8d5ba 2%, transparent 0%),
                           radial-gradient(circle at 75px 75px, #87b5d6 2%, transparent 0%)`,
          backgroundSize: "100px 100px",
          animation: "float 20s ease-in-out infinite",
        }}
      />

      {/* Floating Orbs */}
      <Box
        sx={{
          position: "absolute",
          top: "10%",
          right: "5%",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(107, 158, 120, 0.1) 0%, transparent 70%)",
          filter: "blur(60px)",
          animation: "float 15s ease-in-out infinite",
          pointerEvents: "none",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: "15%",
          left: "8%",
          width: "250px",
          height: "250px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)",
          filter: "blur(50px)",
          animation: "float 18s ease-in-out infinite",
          animationDelay: "3s",
          pointerEvents: "none",
        }}
      />

      {/* Navbar */}
      <Box
        component="nav"
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          background: "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(30px) saturate(180%)",
          borderBottom: "1.5px solid rgba(168, 213, 186, 0.25)",
          boxShadow: "0 4px 24px rgba(107, 158, 120, 0.08)",
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              py: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <IconButton
                onClick={() => setSidebarOpen(true)}
                sx={{
                  mr: 1,
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "rotate(90deg)",
                    background: "rgba(107, 158, 120, 0.1)",
                  },
                }}
              >
                <MenuIcon />
              </IconButton>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: "8px",
                  overflow: "hidden",
                  border: "2px solid rgba(107, 158, 120, 0.2)",
                  boxShadow: "0 4px 12px rgba(107, 158, 120, 0.15)",
                }}
              >
                <img
                  src="/images/logo.png"
                  alt="Zenovate Logo"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Box>
              <Typography
                sx={{
                  fontSize: { xs: "18px", sm: "22px" },
                  fontWeight: 900,
                  background: "linear-gradient(135deg, #6b9e78 0%, #3b82f6 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  letterSpacing: "-0.03em",
                }}
              >
                Admin Portal
              </Typography>
            </Box>

            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                onClick={handleBackHome}
                startIcon={<Home />}
                sx={{
                  px: 3,
                  py: 1.25,
                  borderRadius: "14px",
                  fontWeight: 700,
                  color: "white",
                  background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
                  boxShadow: "0 4px 14px rgba(59, 130, 246, 0.3)",
                  transition: "all 0.3s ease",
                  textTransform: "none",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 6px 20px rgba(59, 130, 246, 0.45)",
                  },
                }}
              >
                Home
              </Button>
              <Button
                onClick={handleLogout}
                startIcon={<Logout />}
                sx={{
                  px: 3,
                  py: 1.25,
                  borderRadius: "14px",
                  fontWeight: 700,
                  color: "white",
                  background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                  boxShadow: "0 4px 14px rgba(239, 68, 68, 0.3)",
                  transition: "all 0.3s ease",
                  textTransform: "none",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 6px 20px rgba(239, 68, 68, 0.45)",
                  },
                }}
              >
                Logout
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Sidebar */}
      <Drawer anchor="left" open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
        <Box
          sx={{
            width: 280,
            height: "100%",
            background: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
            p: 2,
          }}
        >
          <Box sx={{ mb: 3, p: 2 }}>
            <Typography sx={{ fontSize: "20px", fontWeight: 800, color: "#1e293b" }}>
              Admin Menu
            </Typography>
          </Box>
          <List>
            <ListItemButton
              selected={activeSection === "overview"}
              onClick={() => {
                setActiveSection("overview");
                setSidebarOpen(false);
              }}
              sx={{
                borderRadius: "12px",
                mb: 1,
                "&.Mui-selected": {
                  background: "linear-gradient(135deg, rgba(107, 158, 120, 0.15) 0%, rgba(90, 133, 102, 0.1) 100%)",
                  "&:hover": {
                    background: "linear-gradient(135deg, rgba(107, 158, 120, 0.2) 0%, rgba(90, 133, 102, 0.15) 100%)",
                  },
                },
              }}
            >
              <ListItemIcon>
                <Dashboard sx={{ color: "#6b9e78" }} />
              </ListItemIcon>
              <ListItemText primary="Overview" />
            </ListItemButton>

            <ListItemButton
              selected={activeSection === "students"}
              onClick={() => {
                setActiveSection("students");
                setSidebarOpen(false);
                setSearchQuery("");
              }}
              sx={{
                borderRadius: "12px",
                mb: 1,
                "&.Mui-selected": {
                  background: "linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(29, 78, 216, 0.1) 100%)",
                  "&:hover": {
                    background: "linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(29, 78, 216, 0.15) 100%)",
                  },
                },
              }}
            >
              <ListItemIcon>
                <School sx={{ color: "#3b82f6" }} />
              </ListItemIcon>
              <ListItemText primary="Students" />
            </ListItemButton>

            <ListItemButton
              selected={activeSection === "mentors"}
              onClick={() => {
                setActiveSection("mentors");
                setSidebarOpen(false);
                setSearchQuery("");
              }}
              sx={{
                borderRadius: "12px",
                mb: 1,
                "&.Mui-selected": {
                  background: "linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(124, 58, 237, 0.1) 100%)",
                  "&:hover": {
                    background: "linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(124, 58, 237, 0.15) 100%)",
                  },
                },
              }}
            >
              <ListItemIcon>
                <Group sx={{ color: "#8b5cf6" }} />
              </ListItemIcon>
              <ListItemText primary="Mentors" />
            </ListItemButton>

            <ListItemButton
              selected={activeSection === "reports"}
              onClick={() => {
                setActiveSection("reports");
                setSidebarOpen(false);
              }}
              sx={{
                borderRadius: "12px",
                mb: 1,
                "&.Mui-selected": {
                  background: "linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.1) 100%)",
                  "&:hover": {
                    background: "linear-gradient(135deg, rgba(251, 191, 36, 0.2) 0%, rgba(245, 158, 11, 0.15) 100%)",
                  },
                },
              }}
            >
              <ListItemIcon>
                <Assessment sx={{ color: "#fbbf24" }} />
              </ListItemIcon>
              <ListItemText primary="Reports" />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ pt: 12, pb: 6 }}>
        {activeSection === "overview" && renderOverview()}
        {activeSection === "students" && renderStudents()}
        {activeSection === "mentors" && renderMentors()}
        {activeSection === "reports" && renderReports()}
      </Container>

      {/* Add User Dialog */}
      <Dialog
        open={openAddUserDialog}
        onClose={handleCloseAddUserDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "20px",
            background: "rgba(255, 255, 255, 0.98)",
            backdropFilter: "blur(20px)",
          },
        }}
      >
        <DialogTitle>
          <Typography sx={{ fontSize: "20px", fontWeight: 700, color: "#1e293b" }}>
            Add New User
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              label="Full Name"
              name="username"
              value={addUserForm.username}
              onChange={handleAddUserFormChange}
              required
            />
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={addUserForm.email}
              onChange={handleAddUserFormChange}
              required
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              type="password"
              value={addUserForm.password}
              onChange={handleAddUserFormChange}
              required
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                name="role"
                value={addUserForm.role}
                onChange={handleAddUserFormChange}
                label="Role"
              >
                <MenuItem value="student">Student</MenuItem>
                <MenuItem value="mentor">Mentor</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Department"
              name="department"
              value={addUserForm.department}
              onChange={handleAddUserFormChange}
            />
            {addUserForm.role === "student" && (
              <TextField
                fullWidth
                label="Roll Number"
                name="rollnumber"
                value={addUserForm.rollnumber}
                onChange={handleAddUserFormChange}
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={handleCloseAddUserDialog}
            sx={{
              px: 3,
              py: 1,
              borderRadius: "10px",
              fontWeight: 600,
              textTransform: "none",
              color: "#64748b",
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={submitAddUser}
            sx={{
              px: 3,
              py: 1,
              borderRadius: "10px",
              fontWeight: 600,
              color: "white",
              background: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
              textTransform: "none",
              "&:hover": {
                boxShadow: "0 4px 14px rgba(107, 158, 120, 0.3)",
              },
            }}
          >
            Add User
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "20px",
            background: "rgba(255, 255, 255, 0.98)",
          },
        }}
      >
        <DialogTitle>
          <Typography sx={{ fontSize: "18px", fontWeight: 700, color: "#ef4444" }}>
            Confirm Deletion
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{userToDelete?.name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={() => setOpenDeleteDialog(false)}
            sx={{
              px: 3,
              py: 1,
              borderRadius: "10px",
              fontWeight: 600,
              textTransform: "none",
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDeleteUser}
            sx={{
              px: 3,
              py: 1,
              borderRadius: "10px",
              fontWeight: 600,
              color: "white",
              background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
              textTransform: "none",
              "&:hover": {
                boxShadow: "0 4px 14px rgba(239, 68, 68, 0.3)",
              },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </Box>
  );
}

export default AdminDashboard;
