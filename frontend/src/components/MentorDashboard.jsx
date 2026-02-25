import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import {
  Box,
  Container,
  Typography,
  Card,
  Grid,
  Button,
  Chip,
  Fade,
  Zoom,
  LinearProgress,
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
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import Drawer from "@mui/material/Drawer";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import {
  Logout,
  Home,
  Group,
  Warning,
  EventNote,
  School,
  Person,
  Search,
  Schedule,
  CheckCircle,
  Assignment,
} from "@mui/icons-material";
import MenuIcon from "@mui/icons-material/Menu";
import BarChartIcon from "@mui/icons-material/BarChart";
import { useNavigate } from "react-router-dom";

const pulseAnimation = `
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.8; }
  }
  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes scaleUp {
    from { opacity: 0; transform: scale(0.95); }
    to { opacity: 1; transform: scale(1); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-20px); }
  }
  @keyframes slideInRight {
    0% { transform: translateX(100px); opacity: 0; }
    100% { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideInLeft {
    0% { transform: translateX(-100px); opacity: 0; }
    100% { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideInUp {
    0% { transform: translateY(30px); opacity: 0; }
    100% { transform: translateY(0); opacity: 1; }
  }
  @keyframes scaleIn {
    0% { transform: scale(0.9); opacity: 0; }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes shimmerMove {
    0% { backgroundPosition: '-200% 0'; }
    100% { backgroundPosition: '200% 0'; }
  }
  @keyframes gradientMove {
    0% { backgroundPosition: '0% 0%'; }
    100% { backgroundPosition: '200% 0%'; }
  }
`;

function MentorDashboard() {
  const navigate = useNavigate();
  const toISO = (value) => value ? new Date(value).toISOString() : null;
  const [mentorData, setMentorData] = useState(null);
  const [students, setStudents] = useState([]);
  const [recentSessions, setRecentSessions] = useState([]);
  const [openAddStudentDialog, setOpenAddStudentDialog] = useState(false);
  const [openAssignStudentDialog, setOpenAssignStudentDialog] = useState(false);
  const [assignStudentForm, setAssignStudentForm] = useState({ student_id: "" });
  const [availableStudentsForAssign, setAvailableStudentsForAssign] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [addStudentForm, setAddStudentForm] = useState({ name: "", email: "", rollnumber: "", department: "" });
  const [recentlyAddedStudents, setRecentlyAddedStudents] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredStudent, setHoveredStudent] = useState(null);
  const [hoveredSession, setHoveredSession] = useState(null);
  const [sessionRequests, setSessionRequests] = useState([]);
  const [mentalHealthSummary, setMentalHealthSummary] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [openProfileDialog, setOpenProfileDialog] = useState(false);
  const [profileFormData, setProfileFormData] = useState({
    username: "",
    email: "",
    phone: "",
    department: "",
  });

  // Section refs for sidebar navigation
  const topRef = useRef(null);
  const quickActionsRef = useRef(null);
  const profileHeaderRef = useRef(null);
  const recentSessionsRef = useRef(null);
  const sessionRequestsRef = useRef(null);
  const assignedStudentsRef = useRef(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    const token = localStorage.getItem("token");

    console.log("📦 User Data:", userData);
    console.log("🔑 Token:", token);

    // 🔐 Auth guard
    if (!userData || userData.role !== "mentor") {
      console.log("❌ Not authenticated or not a mentor");
      navigate("/login");
      return;
    }

    setCurrentUser(userData);

    const loadProfile = async () => {
      if (!token) return;

      try {
        const profileRes = await axios.get("http://127.0.0.1:8000/api/profile/", {
          headers: {
            Authorization: `Token ${token}`,
          },
        });
        setCurrentUser(profileRes.data);
        localStorage.setItem("userData", JSON.stringify(profileRes.data));
      } catch (error) {
        console.warn("Profile fetch failed:", error.response?.data || error.message);
      }
    };

    loadProfile();

    const fetchData = async () => {
      try {
        const mentorId = userData.id;
        console.log("🆔 Mentor ID:", mentorId);

        // Fetch mentor details
        const mentorUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/`;
        const mentorRes = await axios.get(mentorUrl);
        setMentorData(mentorRes.data);

        // Fetch assigned students
        const studentsUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/students/`;
        const studentsRes = await axios.get(studentsUrl);
        console.log("✅ Students Response:", studentsRes.data);
        setStudents(studentsRes.data.students || []);

        // Fetch sessions for this mentor
        const sessionsUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/sessions/`;
        const sessionsRes = await axios.get(sessionsUrl);
        console.log("✅ Sessions Response:", sessionsRes.data);
        const sessionsData = Array.isArray(sessionsRes.data) ? sessionsRes.data : [];

        // Fetch session requests for this mentor
        let requestsData = [];
        const requestsUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/session-requests/`;
        try {
          const requestsRes = await axios.get(requestsUrl);
          requestsData = Array.isArray(requestsRes.data) ? requestsRes.data : [];
          console.log("📨 Session Requests fetched:", requestsData);
          console.log(`📌 ${requestsData.length} total request(s):`);
          requestsData.forEach(r => console.log(`   - ${r.student_name}: ${r.preferred_date} (${r.status})`));
          setSessionRequests(requestsData);
        } catch (requestError) {
          console.warn("⚠️ Could not fetch session requests:", requestError.message);
          setSessionRequests([]);
        }

        // Format sessions for display with request status
        const formattedSessions = sessionsData.map(session => {
          // Find corresponding request for this session
          const relatedRequest = requestsData.find(r => r.student === session.student);

          // Determine session display status
          let displayStatus = session.status || 'completed';

          return {
            id: session.id,
            student: session.student_name,
            student_id: session.student,
            date: session.date,
            status: displayStatus,
            notes: session.notes,
            requestStatus: relatedRequest?.status || null,
            requestId: relatedRequest?.id || null
          };
        });
        setRecentSessions(formattedSessions);

        // Fetch latest mental health assessments for mentor's students
        const mhUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/mental-health/`;
        const mhRes = await axios.get(mhUrl);
        const mhData = Array.isArray(mhRes.data) ? mhRes.data : [];
        setMentalHealthSummary(mhData);

        setError(null);
      } catch (error) {
        console.error("❌ Full Error:", error);
        console.error("❌ Error Response:", error.response);
        console.error("❌ Error Data:", error.response?.data);
        console.error("❌ Error Status:", error.response?.status);

        const errorMsg =
          error.response?.data?.error ||
          error.response?.data?.message ||
          error.response?.data?.detail ||
          error.message ||
          "Failed to load dashboard data";

        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleBackHome = () => {
    navigate("/");
  };

  const handleOpenProfileDialog = () => {
    setProfileFormData({
      username: currentUser?.username || mentorData?.name || "",
      email: currentUser?.email || "",
      phone: currentUser?.phone || mentorData?.phone || "",
      department: currentUser?.department || mentorData?.department || "",
      profile_image: null,
      current_image: currentUser?.profile_image || null
    });
    setOpenProfileDialog(true);
  };

  const closeProfileDialog = () => {
    setOpenProfileDialog(false);
    setProfileFormData({
      username: "",
      email: "",
      phone: "",
      department: "",
      profile_image: null,
      current_image: null
    });
  };

  const handleProfileChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "profile_image") {
      setProfileFormData((prev) => ({ ...prev, profile_image: files[0] }));
    } else {
      setProfileFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const updateProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setSnackbar({ open: true, message: "❌ Authentication error" });
        return;
      }

      const formData = new FormData();
      formData.append("username", profileFormData.username);
      formData.append("phone", profileFormData.phone);
      formData.append("department", profileFormData.department);

      if (profileFormData.profile_image) {
        formData.append("profile_image", profileFormData.profile_image);
      }

      const res = await axios.patch("http://127.0.0.1:8000/api/profile/", formData, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setCurrentUser(res.data);
      localStorage.setItem("userData", JSON.stringify(res.data));

      setMentorData((prev) => ({
        ...prev,
        name: res.data.username,
        phone: res.data.phone,
        department: res.data.department,
        profile_image: res.data.profile_image
      }));

      setSnackbar({ open: true, message: "✅ Profile updated successfully!" });
      closeProfileDialog();
    } catch (error) {
      console.error("Error updating profile:", error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || "Failed to update profile";
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const openAddStudent = () => setOpenAddStudentDialog(true);
  const closeAddStudent = () => {
    setOpenAddStudentDialog(false);
    setAddStudentForm({ name: "", email: "", rollnumber: "", department: "" });
  };

  const handleAddStudentChange = (e) => {
    setAddStudentForm({ ...addStudentForm, [e.target.name]: e.target.value });
  };

  const submitAddStudent = async () => {
    try {
      if (!addStudentForm.name || !addStudentForm.email) {
        setSnackbar({ open: true, message: 'Please fill in required fields' });
        return;
      }

      const payload = {
        username: addStudentForm.name,
        email: addStudentForm.email,
        password: "DefaultPass123!",
        role: "student",
        rollnumber: addStudentForm.rollnumber,
        department: addStudentForm.department,
      };

      console.log("📤 Adding student:", payload);
      const res = await axios.post(
        `http://127.0.0.1:8000/api/signup/`,
        payload,
        { headers: { 'Content-Type': 'application/json' } }
      );
      console.log("✅ Student added:", res.data);

      const userId = res.data.user_id;
      const mentorData = JSON.parse(localStorage.getItem("userData"));
      const mentorId = mentorData.id;

      // 🔗 Automatically create an initial session to link student to mentor
      try {
        const sessionPayload = {
          mentor: mentorId,
          student: userId,
          date: new Date().toISOString(),
          duration_minutes: 0,
          notes: "Student added to roster",
          status: 'completed'
        };

        console.log("🔗 Linking student via initial session...", sessionPayload);
        const sessionRes = await axios.post(
          `http://127.0.0.1:8000/api/mentor/${mentorId}/sessions/`,
          sessionPayload,
          { headers: { 'Content-Type': 'application/json' } }
        );
        console.log("✅ Link established:", sessionRes.data);
      } catch (linkError) {
        console.warn("⚠️ Failed to create initial session link:", linkError);
      }

      const newStudent = {
        id: res.data.user_id || Date.now(),
        name: addStudentForm.name,
        email: addStudentForm.email,
        roll: addStudentForm.rollnumber,
        department: addStudentForm.department,
        added_at: new Date().toLocaleString(),
      };

      setRecentlyAddedStudents([newStudent, ...recentlyAddedStudents]);
      setStudents([...students, newStudent]);
      setSnackbar({ open: true, message: '✅ Student added successfully!' });
      closeAddStudent();
    } catch (e) {
      console.error('Error adding student', e);
      const errorMsg = e.response?.data?.error || e.message || 'Failed to add student';
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const deleteSession = async (sessionId) => {
    try {
      console.log("🗑️ Deleting session:", sessionId);
      await axios.delete(`http://127.0.0.1:8000/api/sessions/${sessionId}/`);
      setRecentSessions((prev) => prev.filter((s) => s.id !== sessionId));
      setSnackbar({ open: true, message: "✅ Session deleted successfully!" });
    } catch (e) {
      console.error("Error deleting session:", e);
      const errorMsg = e.response?.data?.error || e.message || "Failed to delete session";
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const updateSessionStatus = async (sessionId, newStatus) => {
    try {
      console.log("📝 Updating session status:", sessionId, "to", newStatus);
      const res = await axios.patch(`http://127.0.0.1:8000/api/sessions/${sessionId}/`, { status: newStatus });
      setRecentSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, status: newStatus } : s))
      );
      setSnackbar({ open: true, message: `✅ Session marked as ${newStatus}!` });
    } catch (e) {
      console.error("Error updating session:", e);
      const errorMsg = e.response?.data?.error || e.message || "Failed to update session";
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const openAssignStudent = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/");
      const allStudents = res.data.students || [];
      const assignedIds = new Set(students.map((s) => s.id));
      const unassigned = allStudents.filter((s) => !assignedIds.has(s.id));
      setAvailableStudentsForAssign(unassigned);
      setOpenAssignStudentDialog(true);
    } catch (e) {
      console.error("Error loading students", e);
      setSnackbar({ open: true, message: "❌ Failed to load students" });
    }
  };

  const closeAssignStudent = () => {
    setOpenAssignStudentDialog(false);
    setAssignStudentForm({ student_id: "" });
    setAvailableStudentsForAssign([]);
  };

  const handleAssignStudentChange = (e) => {
    setAssignStudentForm({ student_id: e.target.value });
  };

  const submitAssignStudent = async () => {
    try {
      if (!assignStudentForm.student_id) {
        setSnackbar({ open: true, message: "Please select a student" });
        return;
      }

      const userData = JSON.parse(localStorage.getItem("userData"));
      const mentorId = userData.id;
      const studentId = parseInt(assignStudentForm.student_id);

      const payload = {
        mentor: mentorId,
        student: studentId,
        date: new Date().toISOString(),
        duration_minutes: 0,
        notes: "Student assigned to mentor",
      };

      const res = await axios.post(
        `http://127.0.0.1:8000/api/mentor/${mentorId}/sessions/`,
        payload
      );

      const assignedStudent = availableStudentsForAssign.find((s) => s.id === studentId);
      if (assignedStudent) {
        setStudents([...students, assignedStudent]);
      }

      setRecentSessions([
        {
          id: res.data.id,
          student: assignedStudent?.name || "Student",
          student_id: studentId,
          date: res.data.date || payload.date,
          status: "Completed",
          notes: res.data.notes || payload.notes,
        },
        ...recentSessions,
      ]);

      setSnackbar({ open: true, message: "✅ Student assigned successfully!" });
      closeAssignStudent();
    } catch (e) {
      console.error("Error assigning student", e);
      const errorMsg = e.response?.data?.error || e.message || "Failed to assign student";
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const respondToRequest = async (id, action) => {
    try {
      console.log(`📨 ${action === 'accepted' ? 'Accepting' : 'Dismissing'} session request ${id}`);

      const url = `http://127.0.0.1:8000/api/session-requests/${id}/`;
      const payload = {
        status: action,
        responded_at: new Date().toISOString()
      };

      const response = await axios.patch(url, payload);
      console.log(`✅ Request ${action}:`, response.data);

      // Update request status in UI
      setSessionRequests((prev) => {
        const updated = prev.map((r) => {
          if (r.id === id) {
            return { ...r, status: action, responded_at: payload.responded_at };
          }
          return r;
        });
        return updated;
      });

      // Update session with request status in UI immediately
      setRecentSessions((prev) => {
        return prev.map((session) => {
          // Find the request that was just updated
          const updatedRequest = sessionRequests.find(r => r.id === id);
          if (updatedRequest && session.student_id === updatedRequest.student) {
            return { ...session, requestStatus: action, requestId: id };
          }
          return session;
        });
      });

      // Refresh sessions when accepting
      if (action === 'accepted') {
        const mentorId = JSON.parse(localStorage.getItem('userData'))?.id;
        if (mentorId) {
          const sessionsUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/sessions/`;
          const sessionsRes = await axios.get(sessionsUrl);
          const sessionsData = Array.isArray(sessionsRes.data) ? sessionsRes.data : [];

          // Get updated requests
          const requestsUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/session-requests/`;
          const requestsRes = await axios.get(requestsUrl);
          const updatedRequests = Array.isArray(requestsRes.data) ? requestsRes.data : [];

          setRecentSessions(sessionsData.map(session => {
            // Find corresponding request for this session
            const relatedRequest = updatedRequests.find(r => r.student === session.student);
            return {
              id: session.id,
              student: session.student_name,
              student_id: session.student,
              date: session.date,
              status: 'Completed',
              notes: session.notes,
              requestStatus: relatedRequest?.status || null,
              requestId: relatedRequest?.id || null
            };
          }));
        }
      }

      setSnackbar({
        open: true,
        message: action === 'accepted'
          ? '✅ Session request accepted! New session created.'
          : '✅ Session request dismissed.'
      });
    } catch (e) {
      console.error(`❌ Error ${action} request:`, e);
      const errorMsg = e.response?.data?.detail || e.response?.data?.error || 'Failed to update request';
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #ecfdf5 0%, #dbeafe 50%, #f0fdfa 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <style>{pulseAnimation}</style>
        {/* Floating Orbs in Loading */}
        <Box
          sx={{
            position: "absolute",
            top: '20%',
            right: '10%',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(107, 158, 120, 0.15) 0%, transparent 70%)',
            filter: 'blur(40px)',
            animation: 'float 4s ease-in-out infinite',
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: '20%',
            left: '10%',
            width: '180px',
            height: '180px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(135, 181, 214, 0.12) 0%, transparent 70%)',
            filter: 'blur(35px)',
            animation: 'float 5s ease-in-out infinite',
            animationDelay: '1s',
          }}
        />
        
        {/* Loading Icon */}
        <Box
          sx={{
            position: 'relative',
            width: '100px',
            height: '100px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 4,
            boxShadow: '0 10px 40px rgba(107, 158, 120, 0.2)',
            border: '2px solid rgba(107, 158, 120, 0.2)',
            animation: 'pulse 2s ease-in-out infinite',
          }}
        >
          <School sx={{ fontSize: 50, color: "#6b9e78" }} />
        </Box>

        {/* Loading Text */}
        <Typography
          variant="h5"
          sx={{ 
            color: "#2d5a3d", 
            mb: 2, 
            fontWeight: 900, 
            letterSpacing: "-0.02em",
            background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textAlign: 'center',
          }}
        >
          Loading your dashboard...
        </Typography>
        
        <Typography
          sx={{
            color: "#6b7280",
            mb: 4,
            fontSize: '14px',
            fontWeight: 500,
          }}
        >
          Please wait while we prepare your content
        </Typography>

        {/* Enhanced Progress Bar */}
        <Box sx={{ position: 'relative', width: '280px' }}>
          <LinearProgress
            sx={{
              height: 8,
              borderRadius: "999px",
              bgcolor: "rgba(107, 158, 120, 0.15)",
              overflow: 'hidden',
              "& .MuiLinearProgress-bar": {
                background: "linear-gradient(90deg, #6b9e78 0%, #87b5d6 50%, #6b9e78 100%)",
                backgroundSize: '200% 100%',
                borderRadius: "999px",
                animation: 'shimmerMove 2s linear infinite',
              },
            }}
          />
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f5f7fa 0%, #e8f0f2 50%, #fef9f3 100%)",
          p: 4,
        }}
      >
        <Card
          elevation={0}
          sx={{
            p: 4,
            borderRadius: "24px",
            border: "1px solid rgba(248, 113, 113, 0.2)",
            background: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
            maxWidth: 500,
            textAlign: "center",
          }}
        >
          <Warning sx={{ fontSize: 60, color: "#f87171", mb: 2 }} />
          <Typography variant="h6" sx={{ color: "#2d5a3d", mb: 2, fontWeight: 600 }}>
            Error Loading Dashboard
          </Typography>
          <Typography sx={{ color: "#5a6c7d", mb: 3 }}>{error}</Typography>
          <Button
            onClick={() => navigate("/login")}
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
            Back to Login
          </Button>
        </Card>
      </Box>
    );
  }

  if (!mentorData) {
    return null;
  }

  const stats = [
    {
      label: "Assigned Students",
      value: students.length,
      icon: <Group />,
      color: "#87b5d6",
    },
    {
      label: "Risk Students",
      value: students.filter((s) => s.risk).length,
      icon: <Warning />,
      color: "#fbbf24",
    },
    {
      label: "Total Sessions",
      value: recentSessions.length,
      icon: <EventNote />,
      color: "#6b9e78",
    },
  ];

  const getStudentRiskFlag = (studentId) => {
    if (!studentId) return null;
    const student = students.find((s) => s.id === studentId || String(s.id) === String(studentId));
    return student ? !!student.risk : null;
  };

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
      
      {/* Enhanced Background Pattern with Animation */}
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
          animation: 'float 20s ease-in-out infinite',
        }}
      />
      {/* Floating Orbs */}
      <Box
        sx={{
          position: "absolute",
          top: '10%',
          right: '5%',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(107, 158, 120, 0.1) 0%, transparent 70%)',
          filter: 'blur(60px)',
          animation: 'float 15s ease-in-out infinite',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: '15%',
          left: '8%',
          width: '250px',
          height: '250px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(135, 181, 214, 0.08) 0%, transparent 70%)',
          filter: 'blur(50px)',
          animation: 'float 18s ease-in-out infinite',
          animationDelay: '3s',
          pointerEvents: 'none',
        }}
      />

      {/* Enhanced Floating Navbar with Glassmorphism */}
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
          boxShadow: '0 4px 24px rgba(107, 158, 120, 0.08)',
          transition: 'all 0.3s ease',
          '&::before': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: 'linear-gradient(90deg, transparent 0%, rgba(107, 158, 120, 0.3) 50%, transparent 100%)',
            opacity: 0,
            transition: 'opacity 0.3s ease',
          },
          '&:hover::before': {
            opacity: 1,
          },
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
                aria-label="menu" 
                onClick={() => setSidebarOpen(true)} 
                sx={{ 
                  mr: 1,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'rotate(90deg)',
                    background: 'rgba(107, 158, 120, 0.1)',
                  }
                }}
              >
                <MenuIcon />
              </IconButton>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '8px',
                  overflow: 'hidden',
                  border: '2px solid rgba(107, 158, 120, 0.2)',
                  boxShadow: '0 4px 12px rgba(107, 158, 120, 0.15)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'rotate(-10deg) scale(1.1)',
                    boxShadow: '0 6px 16px rgba(107, 158, 120, 0.25)',
                  },
                }}
              >
                <img
                  src="/images/logo.png"
                  alt="Zenovate Logo"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Box>
              <Typography
                sx={{
                  fontSize: { xs: "18px", sm: "22px" },
                  fontWeight: 900,
                  background: "linear-gradient(135deg, #6b9e78 0%, #3b82f6 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  letterSpacing: "-0.03em",
                  position: 'relative',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: -2,
                    left: 0,
                    width: '0%',
                    height: '2px',
                    background: 'linear-gradient(90deg, #6b9e78, #3b82f6)',
                    transition: 'width 0.3s ease',
                  },
                  '&:hover::after': {
                    width: '100%',
                  },
                }}
              >
                Mentor Portal
              </Typography>
            </Box>

            <Box sx={{ display: "flex", gap: { xs: 1.5, sm: 2 } }}>
              <Button
                onClick={handleBackHome}
                startIcon={<Home sx={{ display: { xs: "none", sm: "block" } }} />}
                sx={{
                  px: { xs: 2, sm: 3 },
                  py: 1.25,
                  borderRadius: "14px",
                  fontWeight: 700,
                  color: "white",
                  background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
                  boxShadow: "0 4px 14px rgba(59, 130, 246, 0.3)",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  textTransform: "none",
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: '-100%',
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                    transition: 'left 0.5s ease',
                  },
                  "&:hover": {
                    transform: "translateY(-3px) scale(1.05)",
                    boxShadow: "0 8px 24px rgba(59, 130, 246, 0.45)",
                    background: "linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)",
                    '&::before': {
                      left: '100%',
                    },
                  },
                  "&:active": {
                    transform: "translateY(-1px) scale(1.02)",
                  },
                }}
              >
                <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                  Home
                </Box>
                <Home sx={{ display: { xs: "block", sm: "none" }, fontSize: 20 }} />
              </Button>

              <Button
                onClick={handleLogout}
                startIcon={<Logout sx={{ display: { xs: "none", sm: "block" } }} />}
                sx={{
                  px: { xs: 2, sm: 3 },
                  py: 1.25,
                  borderRadius: "14px",
                  fontWeight: 700,
                  color: "white",
                  background: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
                  boxShadow: "0 4px 14px rgba(107, 158, 120, 0.3)",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  textTransform: "none",
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: '-100%',
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                    transition: 'left 0.5s ease',
                  },
                  "&:hover": {
                    transform: "translateY(-3px) scale(1.05)",
                    boxShadow: "0 8px 24px rgba(107, 158, 120, 0.45)",
                    background: "linear-gradient(135deg, #5a8566 0%, #4a7456 100%)",
                    '&::before': {
                      left: '100%',
                    },
                  },
                  "&:active": {
                    transform: "translateY(-1px) scale(1.02)",
                  },
                }}
              >
                <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                  Logout
                </Box>
                <Logout sx={{ display: { xs: "block", sm: "none" }, fontSize: 20 }} />
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Enhanced Sidebar Drawer with Glassmorphism */}
      <Drawer anchor="left" open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
        <Box sx={{ width: 280 }} role="presentation">
          <Box sx={{ 
            p: 2.5, 
            display: "flex", 
            alignItems: "center", 
            gap: 1.5, 
            borderBottom: '2px solid rgba(107, 158, 120, 0.15)',
            background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.05) 0%, rgba(135, 181, 214, 0.05) 100%)',
          }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '10px',
                overflow: 'hidden',
                border: '2px solid rgba(107, 158, 120, 0.3)',
                boxShadow: '0 4px 12px rgba(107, 158, 120, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'rotate(360deg) scale(1.1)',
                },
              }}
            >
              <img
                src="/images/logo.png"
                alt="Zenovate Logo"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Box>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 900, 
                color: "#2d5a3d",
                background: "linear-gradient(135deg, #6b9e78 0%, #3b82f6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                letterSpacing: "-0.02em",
              }}
            >
              Zenovate
            </Typography>
          </Box>
          <Box sx={{ px: 2.5, py: 2 }}>
            <Box
              onClick={handleOpenProfileDialog}
              sx={{
                p: 2.5,
                borderRadius: "20px",
                border: "2px solid rgba(107, 158, 120, 0.2)",
                background: "linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(107, 158, 120, 0.08) 100%)",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                cursor: "pointer",
                transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: '-100%',
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent, rgba(107, 158, 120, 0.1), transparent)',
                  transition: 'left 0.6s ease',
                },
                "&:hover": {
                  background: "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(107, 158, 120, 0.15) 100%)",
                  border: "2px solid rgba(107, 158, 120, 0.4)",
                  boxShadow: "0 8px 24px rgba(107, 158, 120, 0.2)",
                  transform: 'translateY(-2px)',
                  '&::before': {
                    left: '100%',
                  },
                }
              }}
            >
              <Avatar
                sx={{
                  width: 52,
                  height: 52,
                  background: "linear-gradient(135deg, rgba(107, 158, 120, 0.2), rgba(135, 181, 214, 0.25))",
                  color: "#2d5a3d",
                  fontWeight: 900,
                  fontSize: '20px',
                  border: '3px solid rgba(107, 158, 120, 0.3)',
                  boxShadow: '0 4px 16px rgba(107, 158, 120, 0.25)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'rotate(360deg) scale(1.1)',
                  },
                }}
              >
                {(mentorData?.name || currentUser?.username || "M").charAt(0).toUpperCase()}
              </Avatar>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontWeight: 800, color: "#2d5a3d", fontSize: "15px", mb: 0.5 }} noWrap>
                  {mentorData?.name || currentUser?.username || "Mentor"}
                </Typography>
                <Typography sx={{ color: "#5a6c7d", fontSize: "12px", mb: 0.75 }} noWrap>
                  {currentUser?.email || ""}
                </Typography>
                <Box
                  sx={{
                    display: 'inline-block',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.15) 0%, rgba(135, 181, 214, 0.15) 100%)',
                    border: '1.5px solid rgba(107, 158, 120, 0.3)',
                  }}
                >
                  <Typography sx={{ color: "#6b9e78", fontSize: "10px", fontWeight: 800, letterSpacing: '0.5px' }}>
                    {currentUser?.role ? currentUser.role.toUpperCase() : "MENTOR"}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
          <Divider sx={{ borderColor: 'rgba(107, 158, 120, 0.15)' }} />
          <List sx={{ px: 1, py: 1 }}>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); setActiveSection("overview"); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.2)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><Person /></ListItemIcon>
              <ListItemText primary="Overview" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); setActiveSection("analytics"); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.2)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><BarChartIcon /></ListItemIcon>
              <ListItemText primary="Analytics" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); setActiveSection("students"); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.2)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><Group /></ListItemIcon>
              <ListItemText primary="Assigned Students" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); setActiveSection("sessions"); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.2)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><Schedule /></ListItemIcon>
              <ListItemText primary="Sessions" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); setActiveSection("requests"); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.2)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><EventNote /></ListItemIcon>
              <ListItemText primary="Session Requests" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); setActiveSection("actions"); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.2)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><Assignment /></ListItemIcon>
              <ListItemText primary="Quick Actions" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
            <Divider sx={{ my: 1.5, borderColor: 'rgba(107, 158, 120, 0.15)' }} />
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); openAddStudent(); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.2)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><Group /></ListItemIcon>
              <ListItemText primary="Add Student" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); location.reload(); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.2)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><EventNote /></ListItemIcon>
              <ListItemText primary="Refresh" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); handleLogout(); }}
              sx={{
                borderRadius: '12px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(248, 113, 113, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#ef4444',
                    transform: 'scale(1.2)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><Logout /></ListItemIcon>
              <ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Container
        maxWidth="xl"
        sx={{
          position: "relative",
          zIndex: 1,
          pt: { xs: 10, sm: 13 },
          pb: 5,
        }}
      >
        <span ref={topRef} />

        {/* Enhanced Floating Welcome Badge */}
        <Fade in timeout={300}>
          <Box
            sx={{
              mb: 4,
              display: "inline-flex",
              padding: "10px 28px",
              borderRadius: "50px",
              border: "2px solid rgba(107, 158, 120, 0.25)",
              background: "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(107, 158, 120, 0.08) 100%)",
              boxShadow: "0 8px 32px rgba(107, 158, 120, 0.2)",
              backdropFilter: "blur(10px)",
              animation: "pulse 3s ease-in-out infinite, float 6s ease-in-out infinite",
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: '-100%',
                width: '100%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(107, 158, 120, 0.2), transparent)',
                animation: 'shimmerMove 3s infinite',
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "15px",
                fontWeight: 800,
                background: "linear-gradient(135deg, #6b9e78 0%, #3b82f6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                letterSpacing: "0.3px",
                margin: 0,
              }}
            >
              👨‍🏫 Welcome Back, {mentorData.name.split(" ")[0]}!
            </Typography>
          </Box>
        </Fade>

        {/* Enhanced Session Requests Section */}
        {activeSection === "requests" && (
          <Box sx={{ animation: "slideInUp 0.6s ease-out" }}>
            <Card
              elevation={0}
              sx={{
                p: 4.5,
                mb: 4,
                borderRadius: "28px",
                border: "2px solid rgba(168, 213, 186, 0.25)",
                background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(255, 255, 255, 0.85))",
                backdropFilter: "blur(20px)",
                boxShadow: "0 12px 48px rgba(107, 158, 120, 0.12)",
                transition: "all 0.3s ease",
              }}
            >
              <span ref={sessionRequestsRef} />
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 4 }}>
                <Typography sx={{ fontSize: "24px", fontWeight: 900, color: "#2d5a3d", letterSpacing: "-0.02em" }}>
                  📨 Session Requests
                </Typography>
                {sessionRequests.length > 0 && (
                  <Chip
                    label={sessionRequests.length}
                    sx={{
                      bgcolor: "rgba(107, 158, 120, 0.18)",
                      color: "#6b9e78",
                      fontWeight: 900,
                      fontSize: '14px',
                      height: '32px',
                      borderRadius: '16px',
                      animation: "pulse 2.5s ease-in-out infinite",
                      border: '2px solid rgba(107, 158, 120, 0.3)',
                      boxShadow: '0 4px 12px rgba(107, 158, 120, 0.2)',
                    }}
                  />
                )}
              </Box>
              {sessionRequests.length > 0 ? (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                  {sessionRequests.map((request, index) => (
                    <Box
                      key={index}
                      sx={{
                        p: 3.5,
                        borderRadius: "20px",
                        border: "2px solid rgba(168, 213, 186, 0.2)",
                        background: "linear-gradient(135deg, rgba(107, 158, 120, 0.06) 0%, rgba(135, 181, 214, 0.06) 100%)",
                        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                        animation: `slideInLeft 0.6s ease-out ${index * 0.1}s both`,
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: '0',
                          background: 'linear-gradient(135deg, #6b9e78 0%, #87b5d6 100%)',
                          transition: 'width 0.4s ease',
                        },
                        "&:hover": {
                          background: "linear-gradient(135deg, rgba(107, 158, 120, 0.12) 0%, rgba(135, 181, 214, 0.12) 100%)",
                          transform: "translateX(8px)",
                          border: "2px solid rgba(107, 158, 120, 0.35)",
                          boxShadow: '0 8px 32px rgba(107, 158, 120, 0.15)',
                          '&::before': {
                            width: '6px',
                          },
                        }
                      }}
                    >
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 2 }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography sx={{ fontSize: "17px", fontWeight: 700, color: "#2d5a3d", mb: 1 }}>
                            {request.student_name}
                          </Typography>
                          <Typography sx={{ fontSize: "14px", color: "#87b5d6", mb: 2, fontWeight: 600 }}>
                            📅 {new Date(request.preferred_date).toDateString()}
                          </Typography>
                          <Chip
                            label={
                              request.status === 'pending' ? '⏳ Pending' :
                              request.status === 'accepted' ? '✅ Accepted' :
                              '❌ Dismissed'
                            }
                            size="small"
                            sx={{
                              bgcolor: request.status === 'pending' ? 'rgba(251, 191, 36, 0.15)' : 'rgba(107, 158, 120, 0.15)',
                              color: request.status === 'pending' ? '#f59e0b' : '#6b9e78',
                              fontWeight: 700,
                              border: `2px solid ${request.status === 'pending' ? 'rgba(251, 191, 36, 0.3)' : 'rgba(107, 158, 120, 0.3)'}`,
                              fontSize: '12px',
                            }}
                          />
                        </Box>
                        {request.status === 'pending' && (
                          <Box sx={{ display: "flex", gap: 1.5 }}>
                            <Button
                              size="small"
                              variant="contained"
                              onClick={() => respondToRequest(request.id, 'accepted')}
                              sx={{
                                textTransform: 'none',
                                background: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
                                color: "white",
                                fontWeight: 700,
                                borderRadius: '12px',
                                px: 2.5,
                                boxShadow: '0 4px 12px rgba(107, 158, 120, 0.3)',
                                '&:hover': {
                                  boxShadow: '0 6px 16px rgba(107, 158, 120, 0.4)',
                                  transform: 'translateY(-2px)',
                                },
                              }}
                            >
                              ✅ Accept
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => respondToRequest(request.id, 'dismissed')}
                              sx={{ 
                                textTransform: 'none',
                                color: '#ef4444',
                                borderColor: '#ef4444',
                                fontWeight: 700,
                                borderRadius: '12px',
                                px: 2.5,
                                borderWidth: '2px',
                                '&:hover': {
                                  borderWidth: '2px',
                                  borderColor: '#dc2626',
                                  background: 'rgba(239, 68, 68, 0.08)',
                                  transform: 'translateY(-2px)',
                                },
                              }}
                            >
                              ❌ Dismiss
                            </Button>
                          </Box>
                        )}
                      </Box>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ 
                  textAlign: "center", 
                  py: 10,
                  color: "#5a6c7d",
                  position: 'relative',
                }}>
                  <Box
                    sx={{
                      width: '120px',
                      height: '120px',
                      margin: '0 auto 24px',
                      borderRadius: '24px',
                      background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.08) 0%, rgba(135, 181, 214, 0.08) 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '3px dashed rgba(107, 158, 120, 0.25)',
                      animation: 'float 4s ease-in-out infinite',
                    }}
                  >
                    <EventNote sx={{ fontSize: 56, opacity: 0.4, color: '#6b9e78' }} />
                  </Box>
                  <Typography sx={{ fontSize: '18px', fontWeight: 700, mb: 1 }}>No session requests.</Typography>
                  <Typography sx={{ fontSize: '14px', opacity: 0.7 }}>Request notifications will appear here</Typography>
                </Box>
              )}
            </Card>
          </Box>
        )}

        {/* Enhanced Quick Actions Section */}
        {activeSection === "actions" && (
          <Box sx={{ animation: "slideInUp 0.6s ease-out" }}>
            <Card
              elevation={0}
              sx={{
                p: 4,
                mb: 4,
                borderRadius: "28px",
                border: "2px solid rgba(168, 213, 186, 0.25)",
                background: "linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)",
                backdropFilter: "blur(20px)",
                boxShadow: "0 12px 48px rgba(107, 158, 120, 0.12)",
                transition: "all 0.3s ease",
              }}
            >
              <span ref={quickActionsRef} />
              <Typography sx={{ fontSize: "24px", fontWeight: 900, color: "#2d5a3d", mb: 3, letterSpacing: "-0.02em" }}>
                ⚡ Quick Actions
              </Typography>
              <Box sx={{ display: "flex", gap: 2.5, flexWrap: "wrap" }}>
                <Button
                  variant="contained"
                  onClick={openAddStudent}
                  sx={{
                    textTransform: "none",
                    background: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
                    color: "white",
                    fontWeight: 800,
                    px: 4,
                    py: 1.5,
                    fontSize: '15px',
                    borderRadius: "16px",
                    boxShadow: "0 6px 24px rgba(107, 158, 120, 0.35)",
                    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: '-100%',
                      width: '100%',
                      height: '100%',
                      background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                      transition: 'left 0.6s ease',
                    },
                    "&:hover": {
                      boxShadow: "0 10px 36px rgba(107, 158, 120, 0.5)",
                      transform: "translateY(-4px) scale(1.05)",
                      '&::before': {
                        left: '100%',
                      },
                    },
                  }}
                >
                  ➕ Add Student
                </Button>
              </Box>
            </Card>
          </Box>
        )}

        {/* Enhanced Analytics Section */}
        {activeSection === "analytics" && (
          <Box sx={{ animation: "slideInUp 0.6s ease-out" }}>
            <Card
              elevation={0}
              sx={{
                p: 4.5,
                mb: 4,
                borderRadius: "28px",
                border: "2px solid rgba(168, 213, 186, 0.25)",
                background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(255, 255, 255, 0.85))",
                backdropFilter: "blur(20px)",
                boxShadow: "0 12px 48px rgba(107, 158, 120, 0.12)",
                transition: "all 0.3s ease",
              }}
            >
              <Typography sx={{ fontSize: "26px", fontWeight: 900, color: "#2d5a3d", mb: 5, letterSpacing: "-0.02em" }}>
                📊 Dashboard Analytics
              </Typography>

              {/* Students Distribution by Department */}
              <Box sx={{ mb: 6 }}>
                <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#2d5a3d", mb: 3.5, letterSpacing: "-0.01em" }}>
                  👥 Students by Department
                </Typography>
                <Box sx={{ 
                  width: "100%", 
                  overflowX: "auto",
                  p: 3,
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.04) 0%, rgba(135, 181, 214, 0.04) 100%)',
                  border: '2px solid rgba(168, 213, 186, 0.2)',
                }}>
                  <ResponsiveContainer width="100%" height={300} minWidth={500}>
                    <BarChart data={(() => {
                      const deptMap = {};
                      students.forEach(s => {
                        const dept = s.department || "Unknown";
                        deptMap[dept] = (deptMap[dept] || 0) + 1;
                      });
                      return Object.entries(deptMap).map(([dept, count]) => ({
                        department: dept.substring(0, 15),
                        students: count,
                      }));
                    })()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(168, 213, 186, 0.2)" />
                      <XAxis dataKey="department" stroke="#5a6c7d" />
                      <YAxis stroke="#5a6c7d" />
                      <Tooltip 
                        contentStyle={{
                          background: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid rgba(168, 213, 186, 0.3)",
                          borderRadius: "8px"
                        }}
                      />
                      <Legend />
                      <Bar dataKey="students" fill="#6b9e78" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </Box>

              {/* Sessions Status Distribution */}
              <Box sx={{ mb: 6 }}>
                <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#2d5a3d", mb: 3.5, letterSpacing: "-0.01em" }}>
                  📅 Sessions by Status
                </Typography>
                <Box sx={{ 
                  width: "100%", 
                  overflowX: "auto",
                  p: 3,
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, rgba(135, 181, 214, 0.04) 0%, rgba(107, 158, 120, 0.04) 100%)',
                  border: '2px solid rgba(168, 213, 186, 0.2)',
                }}>
                  <ResponsiveContainer width="100%" height={300} minWidth={500}>
                    <BarChart data={(() => {
                      const statusMap = {};
                      recentSessions.forEach(s => {
                        const status = s.status === 'completed' ? 'Completed' : 
                                     s.status === 'pending' ? 'Pending' :
                                     s.status === 'accepted' ? 'Accepted' : 'Dismissed';
                        statusMap[status] = (statusMap[status] || 0) + 1;
                      });
                      return Object.entries(statusMap).map(([status, count]) => ({
                        status,
                        count,
                      }));
                    })()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(168, 213, 186, 0.2)" />
                      <XAxis dataKey="status" stroke="#5a6c7d" />
                      <YAxis stroke="#5a6c7d" />
                      <Tooltip 
                        contentStyle={{
                          background: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid rgba(168, 213, 186, 0.3)",
                          borderRadius: "8px"
                        }}
                      />
                      <Legend />
                      <Bar dataKey="count" fill="#87b5d6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </Box>

              {/* Risk Assessment Distribution */}
              <Box>
                <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#2d5a3d", mb: 3.5, letterSpacing: "-0.01em" }}>
                  ⚠️ Risk Assessment
                </Typography>
                <Box sx={{ 
                  width: "100%", 
                  overflowX: "auto",
                  p: 3,
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.04) 0%, rgba(107, 158, 120, 0.04) 100%)',
                  border: '2px solid rgba(168, 213, 186, 0.2)',
                }}>
                  <ResponsiveContainer width="100%" height={300} minWidth={500}>
                    <BarChart data={[
                      {
                        label: "Student Status",
                        "At Risk": students.filter(s => s.risk).length,
                        "Safe": students.filter(s => !s.risk).length,
                      }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(168, 213, 186, 0.2)" />
                      <XAxis dataKey="label" stroke="#5a6c7d" />
                      <YAxis stroke="#5a6c7d" />
                      <Tooltip 
                        contentStyle={{
                          background: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid rgba(168, 213, 186, 0.3)",
                          borderRadius: "8px"
                        }}
                      />
                      <Legend />
                      <Bar dataKey="At Risk" fill="#fbbf24" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="Safe" fill="#6b9e78" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </Box>
            </Card>
          </Box>
        )}

        {/* Enhanced Profile Header Card */}
        {activeSection === "overview" && (
          <Box sx={{ animation: "slideInUp 0.6s ease-out" }}>
            <Card
              elevation={0}
              sx={{
                p: 4.5,
                mb: 4,
                borderRadius: "28px",
                border: "2px solid rgba(168, 213, 186, 0.25)",
                background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(255, 255, 255, 0.85) 100%)",
                backdropFilter: "blur(20px)",
                boxShadow: "0 12px 48px rgba(107, 158, 120, 0.12)",
                transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '6px',
                  background: 'linear-gradient(90deg, #6b9e78 0%, #87b5d6 50%, #6b9e78 100%)',
                  backgroundSize: '200% 100%',
                  animation: 'gradientMove 3s linear infinite',
                },
                "&:hover": {
                  boxShadow: "0 20px 60px rgba(107, 158, 120, 0.2)",
                  transform: 'translateY(-4px)',
                  border: "2px solid rgba(107, 158, 120, 0.4)",
                },
              }}
            >
              <span ref={profileHeaderRef} />
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "start", sm: "center" },
                  gap: 3.5,
                }}
              >
                <Box
                  sx={{
                    width: "90px",
                    height: "90px",
                    borderRadius: "24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "45px",
                    background: "linear-gradient(135deg, rgba(107, 158, 120, 0.15) 0%, rgba(135, 181, 214, 0.15) 100%)",
                    boxShadow: "0 8px 32px rgba(107, 158, 120, 0.25)",
                    border: '3px solid rgba(107, 158, 120, 0.2)',
                    transition: 'all 0.4s ease',
                    animation: 'float 6s ease-in-out infinite',
                    '&:hover': {
                      transform: 'rotate(15deg) scale(1.1)',
                      boxShadow: "0 12px 40px rgba(107, 158, 120, 0.35)",
                    },
                  }}
                >
                  👨‍🏫
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 900,
                      mb: 1,
                      color: "#2d5a3d",
                      letterSpacing: "-0.03em",
                      lineHeight: 1.2,
                    }}
                  >
                    {mentorData.name}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 2.5,
                      alignItems: "center",
                      color: "#5a6c7d",
                      mb: 1,
                    }}
                  >
                    <Typography sx={{ fontSize: "15px", fontWeight: 600 }}>{mentorData.designation}</Typography>
                    <Typography sx={{ fontSize: "15px", fontWeight: 500 }}>•</Typography>
                    <Typography sx={{ fontSize: "15px", fontWeight: 600 }}>{mentorData.department}</Typography>
                  </Box>
                </Box>
                <Chip
                  label="✨ Mentor"
                  sx={{
                    px: 4,
                    py: 3,
                    height: "auto",
                    borderRadius: "50px",
                    background: "linear-gradient(135deg, rgba(107, 158, 120, 0.18) 0%, rgba(107, 158, 120, 0.28) 100%)",
                    color: "#6b9e78",
                    fontSize: "15px",
                    fontWeight: 900,
                    border: "2.5px solid rgba(107, 158, 120, 0.35)",
                    boxShadow: '0 6px 20px rgba(107, 158, 120, 0.25)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'scale(1.08)',
                      boxShadow: '0 8px 28px rgba(107, 158, 120, 0.35)',
                    },
                  }}
                />
              </Box>
            </Card>
          </Box>
        )}

        {/* Enhanced Stats Cards with Layered Effects */}
        {activeSection === "overview" && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {stats.map((stat, i) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                <Card
                  elevation={0}
                  sx={{
                    p: 3.5,
                    borderRadius: "24px",
                    border: "2px solid rgba(168, 213, 186, 0.2)",
                    background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(255, 255, 255, 0.85))",
                    backdropFilter: "blur(20px)",
                    boxShadow: "0 8px 32px rgba(107, 158, 120, 0.1)",
                    cursor: "pointer",
                    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                    animation: `scaleIn 0.6s ease-out ${i * 0.15}s both`,
                    position: "relative",
                    overflow: "hidden",
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '4px',
                      background: `linear-gradient(90deg, ${stat.color} 0%, ${stat.color}99 100%)`,
                      opacity: 0,
                      transition: 'opacity 0.3s ease',
                    },
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: '0',
                      height: '0',
                      borderRadius: '50%',
                      background: `radial-gradient(circle, ${stat.color}15 0%, transparent 70%)`,
                      transform: 'translate(-50%, -50%)',
                      transition: 'width 0.6s ease, height 0.6s ease',
                    },
                    "&:hover": {
                      transform: "translateY(-16px) scale(1.02)",
                      boxShadow: `0 24px 60px ${stat.color}40`,
                      border: `2px solid ${stat.color}50`,
                      '&::before': {
                        opacity: 1,
                      },
                      '&::after': {
                        width: '300px',
                        height: '300px',
                      },
                      '& .stat-icon': {
                        transform: 'rotate(360deg) scale(1.15)',
                      },
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 2.5,
                      position: "relative",
                      zIndex: 1,
                    }}
                  >
                    <Box
                      className="stat-icon"
                      sx={{
                        p: 2,
                        borderRadius: "18px",
                        background: `linear-gradient(135deg, ${stat.color}20 0%, ${stat.color}10 100%)`,
                        color: stat.color,
                        display: "flex",
                        boxShadow: `0 8px 24px ${stat.color}25`,
                        border: `2px solid ${stat.color}30`,
                        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      {stat.icon}
                    </Box>
                  </Box>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 900,
                      color: stat.color,
                      mb: 1,
                      position: "relative",
                      zIndex: 1,
                      letterSpacing: "-0.02em",
                      textShadow: `0 2px 8px ${stat.color}20`,
                    }}
                  >
                    {stat.value}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#5a6c7d",
                      fontWeight: 600,
                      position: "relative",
                      zIndex: 1,
                      fontSize: '15px',
                    }}
                  >
                    {stat.label}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Enhanced Assigned Students Section */}
        {activeSection === "students" && (
          <Box sx={{ animation: "slideInUp 0.6s ease-out" }}>
            <Card
              elevation={0}
              sx={{
                p: 4.5,
                borderRadius: "28px",
                border: "2px solid rgba(168, 213, 186, 0.25)",
                background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(255, 255, 255, 0.85))",
                backdropFilter: "blur(20px)",
                boxShadow: "0 12px 48px rgba(107, 158, 120, 0.12)",
                transition: "all 0.3s ease",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 4,
                }}
              >
                <Typography sx={{ fontSize: "24px", fontWeight: 900, color: "#2d5a3d", letterSpacing: "-0.02em" }}>
                  👥 Assigned Students
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Chip
                    label={students.length}
                    size="small"
                    sx={{
                      bgcolor: "rgba(107, 158, 120, 0.15)",
                      color: "#6b9e78",
                      fontWeight: 800,
                      fontSize: '13px',
                      height: '30px',
                      border: '2px solid rgba(107, 158, 120, 0.3)',
                    }}
                  />
                  <Button
                    size="small"
                    variant="contained"
                    onClick={openAssignStudent}
                    sx={{
                      textTransform: "none",
                      borderRadius: "999px",
                      fontWeight: 700,
                      px: 3,
                      background: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
                      boxShadow: "0 4px 16px rgba(107, 158, 120, 0.3)",
                      transition: 'all 0.3s ease',
                      "&:hover": {
                        boxShadow: "0 6px 20px rgba(107, 158, 120, 0.45)",
                        transform: 'translateY(-2px) scale(1.05)',
                      },
                    }}
                  >
                    Assign
                  </Button>
                </Box>
              </Box>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                {students.length > 0 ? (
                  students.map((student, index) => (
                    <Box
                      key={index}
                      onMouseEnter={() => setHoveredStudent(index)}
                      onMouseLeave={() => setHoveredStudent(null)}
                      sx={{
                        p: 3.5,
                        borderRadius: "20px",
                        background: hoveredStudent === index
                          ? "linear-gradient(135deg, rgba(107, 158, 120, 0.14) 0%, rgba(135, 181, 214, 0.14) 100%)"
                          : "linear-gradient(135deg, rgba(107, 158, 120, 0.06) 0%, rgba(135, 181, 214, 0.06) 100%)",
                        border: hoveredStudent === index ? "2px solid rgba(107, 158, 120, 0.35)" : "2px solid rgba(168, 213, 186, 0.2)",
                        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                        cursor: "pointer",
                        animation: `slideInRight 0.6s ease-out ${index * 0.08}s both`,
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: hoveredStudent === index ? '6px' : '0',
                          background: 'linear-gradient(135deg, #6b9e78 0%, #87b5d6 100%)',
                          transition: 'width 0.4s ease',
                        },
                        '&:hover': {
                          boxShadow: '0 12px 40px rgba(107, 158, 120, 0.2)',
                          transform: 'translateX(8px)',
                        },
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2.5, justifyContent: "space-between" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2.5, flex: 1 }}>
                          <Box
                            sx={{
                              width: "56px",
                              height: "56px",
                              borderRadius: "16px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "28px",
                              background: "linear-gradient(135deg, rgba(107, 158, 120, 0.2) 0%, rgba(135, 181, 214, 0.2) 100%)",
                              flexShrink: 0,
                              border: '2px solid rgba(107, 158, 120, 0.25)',
                              boxShadow: '0 4px 16px rgba(107, 158, 120, 0.2)',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                transform: 'rotate(-10deg) scale(1.1)',
                              },
                            }}
                          >
                            🎓
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#2d5a3d", mb: 0.75 }}>
                              {student.name}
                            </Typography>
                            <Typography sx={{ fontSize: "14px", color: "#87b5d6", fontWeight: 600 }}>
                              {student.email}
                            </Typography>
                          </Box>
                        </Box>
                        {student.risk && (
                          <Chip
                            label="⚠️ At Risk"
                            size="small"
                            sx={{
                              bgcolor: "rgba(251, 191, 36, 0.15)",
                              color: "#fbbf24",
                              fontWeight: 800,
                              border: "2px solid rgba(251, 191, 36, 0.35)",
                              fontSize: '12px',
                              px: 1.5,
                              animation: 'pulse 2s ease-in-out infinite',
                            }}
                          />
                        )}
                      </Box>
                    </Box>
                  ))
                ) : (
                  <Box sx={{ 
                    textAlign: "center", 
                    py: 10,
                    color: "#5a6c7d",
                  }}>
                    <Box
                      sx={{
                        width: '120px',
                        height: '120px',
                        margin: '0 auto 24px',
                        borderRadius: '24px',
                        background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.08) 0%, rgba(135, 181, 214, 0.08) 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '3px dashed rgba(107, 158, 120, 0.25)',
                        animation: 'float 4s ease-in-out infinite',
                      }}
                    >
                      <Group sx={{ fontSize: 56, opacity: 0.4, color: '#6b9e78' }} />
                    </Box>
                    <Typography sx={{ fontSize: '18px', fontWeight: 700, mb: 1 }}>No students assigned yet.</Typography>
                    <Typography sx={{ fontSize: '14px', opacity: 0.7 }}>Click "Assign" to add students</Typography>
                  </Box>
                )}
              </Box>
            </Card>
          </Box>
        )}

        {/* Enhanced Recent Sessions Section */}
        {activeSection === "sessions" && (
          <Box sx={{ animation: "slideInUp 0.6s ease-out" }}>
            <Card
              elevation={0}
              sx={{
                p: 4.5,
                borderRadius: "28px",
                border: "2px solid rgba(168, 213, 186, 0.25)",
                background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(255, 255, 255, 0.85))",
                backdropFilter: "blur(20px)",
                boxShadow: "0 12px 48px rgba(107, 158, 120, 0.12)",
                transition: "all 0.3s ease",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 4 }}>
                <Typography sx={{ fontSize: "24px", fontWeight: 900, color: "#2d5a3d", letterSpacing: "-0.02em" }}>
                  📅 Recent Sessions
                </Typography>
                <Chip
                  label={recentSessions.length}
                  size="small"
                  sx={{
                    bgcolor: "rgba(135, 181, 214, 0.15)",
                    color: "#87b5d6",
                    fontWeight: 800,
                    fontSize: '13px',
                    height: '30px',
                    border: '2px solid rgba(135, 181, 214, 0.3)',
                  }}
                />
              </Box>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                {recentSessions.length > 0 ? (
                  recentSessions.map((session, index) => (
                    <Box
                      key={index}
                      onMouseEnter={() => setHoveredSession(index)}
                      onMouseLeave={() => setHoveredSession(null)}
                      sx={{
                        p: 3.5,
                        borderRadius: "20px",
                        background: hoveredSession === index
                          ? "linear-gradient(135deg, rgba(135, 181, 214, 0.14) 0%, rgba(107, 158, 120, 0.14) 100%)"
                          : "linear-gradient(135deg, rgba(135, 181, 214, 0.06) 0%, rgba(107, 158, 120, 0.06) 100%)",
                        border: hoveredSession === index ? "2px solid rgba(135, 181, 214, 0.35)" : "2px solid rgba(168, 213, 186, 0.2)",
                        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                        cursor: "pointer",
                        animation: `slideInLeft 0.6s ease-out ${index * 0.08}s both`,
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: hoveredSession === index ? '6px' : '0',
                          background: 'linear-gradient(135deg, #87b5d6 0%, #6b9e78 100%)',
                          transition: 'width 0.4s ease',
                        },
                        '&:hover': {
                          boxShadow: '0 12px 40px rgba(135, 181, 214, 0.2)',
                          transform: 'translateX(8px)',
                        },
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2.5, justifyContent: "space-between" }}>
                        <Box sx={{ display: "flex", gap: 2.5, flex: 1 }}>
                          <Box
                            sx={{
                              width: "56px",
                              height: "56px",
                              borderRadius: "16px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "28px",
                              background: "linear-gradient(135deg, rgba(135, 181, 214, 0.15) 0%, rgba(107, 158, 120, 0.15) 100%)",
                              flexShrink: 0,
                              border: '2px solid rgba(135, 181, 214, 0.25)',
                              boxShadow: '0 4px 16px rgba(135, 181, 214, 0.2)',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                transform: 'rotate(10deg) scale(1.1)',
                              },
                            }}
                          >
                            📅
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#2d5a3d", mb: 1 }}>
                              {session.student}
                            </Typography>
                            <Typography sx={{ fontSize: "14px", color: "#87b5d6", mb: 2, fontWeight: 600 }}>
                              {new Date(session.date).toDateString()}
                            </Typography>
                            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 2 }}>
                              <Chip
                                label={
                                  session.status === 'pending' ? '⏳ Pending' :
                                  session.status === 'accepted' ? '✅ Accepted' :
                                  session.status === 'dismissed' ? '❌ Dismissed' :
                                  '✓ Completed'
                                }
                                size="small"
                                sx={{
                                  bgcolor:
                                    session.status === 'pending'
                                      ? 'rgba(251, 191, 36, 0.15)'
                                      : session.status === 'accepted'
                                        ? 'rgba(107, 158, 120, 0.15)'
                                        : session.status === 'dismissed'
                                          ? 'rgba(239, 68, 68, 0.15)'
                                          : 'rgba(59, 130, 246, 0.15)',
                                  color:
                                    session.status === 'pending'
                                      ? '#f59e0b'
                                      : session.status === 'accepted'
                                        ? '#6b9e78'
                                        : session.status === 'dismissed'
                                          ? '#ef4444'
                                          : '#3b82f6',
                                  fontWeight: 700,
                                  fontSize: '12px',
                                  border: `2px solid ${
                                    session.status === 'pending'
                                      ? 'rgba(251, 191, 36, 0.3)'
                                      : session.status === 'accepted'
                                        ? 'rgba(107, 158, 120, 0.3)'
                                        : session.status === 'dismissed'
                                          ? 'rgba(239, 68, 68, 0.3)'
                                          : 'rgba(59, 130, 246, 0.3)'
                                  }`,
                                }}
                              />
                            </Box>
                            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => updateSessionStatus(session.id, 'completed')}
                                disabled={session.status === 'completed'}
                                sx={{
                                  textTransform: 'none',
                                  fontSize: '13px',
                                  fontWeight: 700,
                                  borderRadius: '10px',
                                  px: 2,
                                  borderWidth: '2px',
                                  '&:hover': {
                                    borderWidth: '2px',
                                    transform: 'translateY(-2px)',
                                  },
                                }}
                              >
                                ✓ Mark Complete
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                onClick={() => deleteSession(session.id)}
                                sx={{ 
                                  textTransform: 'none', 
                                  fontSize: '13px',
                                  fontWeight: 700,
                                  borderRadius: '10px',
                                  px: 2,
                                  borderWidth: '2px',
                                  '&:hover': {
                                    borderWidth: '2px',
                                    transform: 'translateY(-2px)',
                                  },
                                }}
                              >
                                🗑️ Delete
                              </Button>
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  ))
                ) : (
                  <Box sx={{ 
                    textAlign: "center", 
                    py: 10,
                    color: "#5a6c7d",
                  }}>
                    <Box
                      sx={{
                        width: '120px',
                        height: '120px',
                        margin: '0 auto 24px',
                        borderRadius: '24px',
                        background: 'linear-gradient(135deg, rgba(135, 181, 214, 0.08) 0%, rgba(107, 158, 120, 0.08) 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '3px dashed rgba(135, 181, 214, 0.25)',
                        animation: 'float 4s ease-in-out infinite',
                      }}
                    >
                      <EventNote sx={{ fontSize: 56, opacity: 0.4, color: '#87b5d6' }} />
                    </Box>
                    <Typography sx={{ fontSize: '18px', fontWeight: 700, mb: 1 }}>No recent sessions.</Typography>
                    <Typography sx={{ fontSize: '14px', opacity: 0.7 }}>Session history will appear here</Typography>
                  </Box>
                )}
              </Box>
            </Card>
          </Box>
        )}
      </Container>

      {/* Assign Student Dialog */}
      <Dialog open={openAssignStudentDialog} onClose={closeAssignStudent} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700, color: "#2d5a3d" }}>Assign Student</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
          <FormControl fullWidth>
            <InputLabel>Select Student</InputLabel>
            <Select
              value={assignStudentForm.student_id}
              onChange={handleAssignStudentChange}
              label="Select Student"
            >
              {availableStudentsForAssign.length > 0 ? (
                availableStudentsForAssign.map((student) => (
                  <MenuItem key={student.id} value={student.id}>
                    {student.name} • {student.rollnumber || student.roll} • {student.department}
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled>No unassigned students available</MenuItem>
              )}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={closeAssignStudent}>Cancel</Button>
          <Button variant="contained" onClick={submitAssignStudent}>
            Assign Student
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Student Dialog */}
      <Dialog open={openAddStudentDialog} onClose={closeAddStudent} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700, color: "#2d5a3d" }}>Add New Student</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
          <TextField
            label="Student Name"
            name="name"
            value={addStudentForm.name}
            onChange={handleAddStudentChange}
            fullWidth
            variant="outlined"
            placeholder="e.g., John Doe"
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            value={addStudentForm.email}
            onChange={handleAddStudentChange}
            fullWidth
            variant="outlined"
            placeholder="e.g., student@example.com"
          />
          <TextField
            label="Roll Number"
            name="rollnumber"
            value={addStudentForm.rollnumber}
            onChange={handleAddStudentChange}
            fullWidth
            variant="outlined"
            placeholder="e.g., CS-001"
          />
          <TextField
            label="Department"
            name="department"
            value={addStudentForm.department}
            onChange={handleAddStudentChange}
            fullWidth
            variant="outlined"
            placeholder="e.g., Computer Science"
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={closeAddStudent}>Cancel</Button>
          <Button variant="contained" onClick={submitAddStudent}>
            Add Student
          </Button>
        </DialogActions>
      </Dialog>

      {/* Profile Edit Dialog */}
      <Dialog open={openProfileDialog} onClose={closeProfileDialog} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700, color: "#2d5a3d" }}>Edit Profile</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 3 }}>
          <TextField
            label="Full Name"
            name="username"
            value={profileFormData.username}
            onChange={handleProfileChange}
            fullWidth
            variant="outlined"
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            value={profileFormData.email}
            disabled
            fullWidth
            variant="outlined"
            helperText="Email cannot be changed"
          />
          <TextField
            label="Phone"
            name="phone"
            value={profileFormData.phone}
            onChange={handleProfileChange}
            fullWidth
            variant="outlined"
          />
          <TextField
            label="Department"
            name="department"
            value={profileFormData.department}
            onChange={handleProfileChange}
            fullWidth
            variant="outlined"
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={closeProfileDialog} sx={{ textTransform: "none", fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={updateProfile}
            sx={{
              textTransform: "none",
              fontWeight: 600,
              background: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
              color: "white",
              px: 3,
            }}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ open: false, message: '' })}
        message={snackbar.message}
      />
    </Box>
  );
}

export default MentorDashboard;
