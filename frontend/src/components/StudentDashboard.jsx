import React, { useState, useEffect } from "react";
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Snackbar,
  List,
  ListItem,
  ListItemText,
  Divider,
  Drawer,
  IconButton,
} from "@mui/material";
import {
  Logout,
  Home,
  TrendingUp,
  CalendarToday,
  CheckCircleOutline,
  NoteAlt,
  School,
  Warning,
  Group,
  EventNote,
  Assignment,
  Download,
  Psychology,
  Star,
  Email,
  AccessTime,
  ErrorOutline,
} from "@mui/icons-material";
import MenuIcon from "@mui/icons-material/Menu";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { jsPDF } from "jspdf";

function StudentDashboard() {
  const navigate = useNavigate();
  const [studentData, setStudentData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [actionItems, setActionItems] = useState([]);
  const [progressNotes, setProgressNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [hoveredSession, setHoveredSession] = useState(null);
  const [hoveredAction, setHoveredAction] = useState(null);
  const [userRole, setUserRole] = useState("student");
  const [currentUser, setCurrentUser] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  // Mentor-specific states
  const [mentorData, setMentorData] = useState(null);
  const [students, setStudents] = useState([]);
  const [mentorSessions, setMentorSessions] = useState([]);
  const [pendingFollowups, setPendingFollowups] = useState([]);
  const [openSessionDialog, setOpenSessionDialog] = useState(false);
  const [openFollowupDialog, setOpenFollowupDialog] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [sessionForm, setSessionForm] = useState({
    student: "",
    date: "",
    duration_minutes: 30,
    notes: "",
    next_session_date: "",
    followup_status: "completed"
  });
  const [followupForm, setFollowupForm] = useState({
    description: "",
    due_date: "",
    student: ""
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: "" });
  const [hoveredStudentCard, setHoveredStudentCard] = useState(null);
  const [hoveredMentorSession, setHoveredMentorSession] = useState(null);
  const [openRequestDialog, setOpenRequestDialog] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [availableMentors, setAvailableMentors] = useState([]);
  const [requestForm, setRequestForm] = useState({
    preferred_date: "",
    preferred_time: "",
    duration_minutes: 30,
    notes: "",
    mentor_id: "",
  });
  const [studentSessionRequests, setStudentSessionRequests] = useState([]);
  const [studentFollowups, setStudentFollowups] = useState([]);
  const [openProfileDialog, setOpenProfileDialog] = useState(false);
  const [profileFormData, setProfileFormData] = useState({
    username: "",
    email: "",
    phone: "",
    department: "",
    rollnumber: ""
  });
  const openRequestSession = () => {
    // Extract unique mentors from sessions
    if (sessions && sessions.length > 0) {
      const mentorsMap = new Map();
      sessions.forEach(session => {
        if (session.mentor_id && session.mentor_name) {
          mentorsMap.set(session.mentor_id, session.mentor_name);
        }
      });
      const mentorsList = Array.from(mentorsMap, ([id, name]) => ({ id, name }));
      setAvailableMentors(mentorsList);
    }
    setOpenRequestDialog(true);
  };

  const closeRequestSession = () => {
    setOpenRequestDialog(false);
    setRequestForm({ preferred_date: "", preferred_time: "", duration_minutes: 30, notes: "", mentor_id: "" });
  };
  const handleRequestChange = (e) => {
    const { name, value } = e.target;
    setRequestForm((prev) => ({ ...prev, [name]: value }));
  };

  const clearDateTimePicker = () => {
    setRequestForm((prev) => ({
      ...prev,
      preferred_date: "",
      preferred_time: ""
    }));
  };
  const submitRequest = async () => {
    try {
      if (!requestForm.preferred_date || !requestForm.preferred_time) {
        setSnackbar({ open: true, message: "Please set a preferred date and time" });
        return;
      }

      if (!studentData?.id) {
        setSnackbar({ open: true, message: "Student data not loaded" });
        return;
      }

      // Student is already assigned to a mentor - use the existing mentor from studentData
      const mentorId = studentData.mentor_id;
      if (!mentorId) {
        setSnackbar({ open: true, message: "You are not assigned to a mentor yet" });
        return;
      }

      // Convert date and time to ISO format
      const [year, month, day] = requestForm.preferred_date.split("-");
      const timeInput = requestForm.preferred_time.trim();
      const timeParts = timeInput.includes(" ") ? timeInput.split(" ") : [timeInput];
      const [hoursPart, minutes] = timeParts[0].split(":");
      let hours24 = parseInt(hoursPart, 10);
      const period = timeParts[1];
      if (period === "PM" && hours24 !== 12) hours24 += 12;
      if (period === "AM" && hours24 === 12) hours24 = 0;

      const isoDateTime = new Date(`${year}-${month}-${day}T${String(hours24).padStart(2, "0")}:${minutes}:00`).toISOString();

      const payload = {
        mentor: mentorId,
        preferred_date: isoDateTime,
        duration_minutes: parseInt(requestForm.duration_minutes) || 30,
        notes: requestForm.notes,
      };

      console.log("📤 Sending session request:", payload);

      const url = `http://127.0.0.1:8000/api/students/${studentData.id}/session-requests/`;
      const response = await axios.post(url, payload);

      console.log("✅ Session request created:", response.data);

      // Check if email verification is required
      if (response.data.verification_required) {
        alert(
          "📧 Session request created!\n\n" +
          "Your account has been temporarily deactivated for security.\n" +
          "Please check your email and click the verification link to reactivate your account.\n\n" +
          "Once verified, your mentor will be notified of your session request."
        );

        // Log out the user since their account is now deactivated
        localStorage.clear();
        navigate("/login");
        return;
      }

      // Refresh the session requests list
      try {
        const requestsUrl = `http://127.0.0.1:8000/api/students/${studentData.id}/session-requests/`;
        const requestsRes = await axios.get(requestsUrl);
        const requestsData = Array.isArray(requestsRes.data) ? requestsRes.data : [];
        setStudentSessionRequests(requestsData);
        console.log("🔄 Session requests refreshed");
      } catch (refreshError) {
        console.warn("⚠️ Could not refresh session requests:", refreshError.message);
      }

      setSnackbar({ open: true, message: "✅ Session request sent to your mentor!" });
      closeRequestSession();
    } catch (error) {
      console.error("❌ Error sending request:", error.response?.data || error.message);
      const errorMsg = error.response?.data?.detail || error.response?.data?.error || "Failed to send request";
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));

    if (!userData) {
      navigate("/login");
      return;
    }

    setUserRole(userData.role);
    setCurrentUser(userData);

    const loadProfile = async () => {
      const token = localStorage.getItem("token");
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

    if (userData.role === "mentor") {
      fetchMentorData();
      // Poll mentor data every 3 seconds
      const mentorInterval = setInterval(() => {
        fetchMentorData();
      }, 3000);
      return () => clearInterval(mentorInterval);
    } else {
      fetchStudentData();
      // Poll student data every 3 seconds
      const studentInterval = setInterval(() => {
        fetchStudentData();
      }, 3000);
      return () => clearInterval(studentInterval);
    }
  }, []);

  const fetchMentorData = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem("userData"));
      const mentorId = userData.id;

      // Fetch mentor details
      const mentorUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/`;
      const mentorRes = await axios.get(mentorUrl);
      setMentorData(mentorRes.data);

      // Fetch assigned students
      const studentsUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/students/`;
      const studentsRes = await axios.get(studentsUrl);
      setStudents(studentsRes.data.students || []);

      // Fetch sessions
      const sessionsUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/sessions/`;
      const sessionsRes = await axios.get(sessionsUrl);
      const sessionsData = Array.isArray(sessionsRes.data) ? sessionsRes.data : [];

      const formattedSessions = sessionsData.map(session => ({
        id: session.id,
        student: session.student_name || `Student ${session.student}`,
        student_id: session.student,
        date: session.date,
        status: session.followup_status || 'completed',
        notes: session.notes,
        duration: session.duration_minutes
      }));
      setMentorSessions(formattedSessions);

      // Fetch pending follow-ups
      const followupsUrl = `http://127.0.0.1:8000/api/mentor/${mentorId}/pending-tasks/`;
      const followupsRes = await axios.get(followupsUrl);
      const followupsData = Array.isArray(followupsRes.data) ? followupsRes.data : [];
      setPendingFollowups(followupsData);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching mentor data:", error);
      setLoading(false);
    }
  };

  const fetchStudentData = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem("userData"));

      if (!userData || userData.role !== "student") {
        navigate("/login");
        return;
      }

      console.log("📦 Fetching student data for:", userData.email);

      const response = await axios.get(
        `http://127.0.0.1:8000/api/student/${userData.email}/`
      );

      console.log("✅ Student data response:", response.data);

      // Set student data (prefer latest survey risk from local storage if present)
      const surveyRisk = localStorage.getItem('mentalHealthRisk');
      const riskMap = { LOW: 'Low Risk', MEDIUM: 'Medium Risk', HIGH: 'High Risk' };
      setStudentData({
        id: response.data.student.id,
        name: response.data.student.name,
        rollNumber: response.data.student.rollnumber,
        department: response.data.student.department,
        email: response.data.student.email,
        phone: response.data.student.phone,
        riskLevel: surveyRisk ? (riskMap[surveyRisk] || response.data.student.risk_level || "Low Risk") : (response.data.student.risk_level || "Low Risk"),
        mentor_id: response.data.student.mentor_id || null,
        mentor_name: response.data.student.mentor_name || null,
        mentor_email: response.data.student.mentor_email || null,
      });

      // Fetch session requests for this student
      try {
        const requestsUrl = `http://127.0.0.1:8000/api/students/${response.data.student.id}/session-requests/`;
        const requestsRes = await axios.get(requestsUrl);
        const requestsData = Array.isArray(requestsRes.data) ? requestsRes.data : [];
        console.log("📨 Student Session Requests:", requestsData);
        // Show ALL requests (pending, accepted, dismissed) to keep visible history
        setStudentSessionRequests(requestsData);
      } catch (requestError) {
        console.warn("⚠️ Could not fetch session requests:", requestError.message);
        setStudentSessionRequests([]);
      }

      // Fetch follow-ups for this student
      try {
        const followupsUrl = `http://127.0.0.1:8000/api/students/${response.data.student.id}/followups/`;
        const followupsRes = await axios.get(followupsUrl);
        const followupsData = Array.isArray(followupsRes.data) ? followupsRes.data : [];
        console.log("📋 Student Follow-ups:", followupsData);
        setStudentFollowups(followupsData);
      } catch (followupError) {
        console.warn("⚠️ Could not fetch follow-ups:", followupError.message);
        setStudentFollowups([]);
      }

      // Format and set sessions
      const formattedSessions = (response.data.sessions || []).map(session => ({
        id: session.id,
        title: session.title || `Session with ${session.mentor_name}`,
        date: session.date ? new Date(session.date).toLocaleDateString() : "N/A",
        time: session.date ? new Date(session.date).toLocaleTimeString() : "",
        description: session.description || session.notes || "No notes provided",
        mentor_name: session.mentor_name || "N/A",
        mentor_id: session.mentor_id || null,
        duration_minutes: session.duration_minutes || 0,
      }));

      setSessions(formattedSessions);

      // Format action items - now includes all follow-ups with status information
      const formattedActionItems = (response.data.action_items || []).map(item => {
        if (typeof item === 'string') {
          return { text: item, type: 'default', icon: Assignment, action: null, priority: 10 };
        }
        // Handle object format with status
        const status = item.status || 'pending';
        const description = item.description || JSON.stringify(item);
        return { 
          text: `${description} [${status.toUpperCase()}]`, 
          type: 'default', 
          icon: Assignment, 
          action: null, 
          priority: 10 
        };
      });

      // Merge with mental health action items
      const healthActionItems = generateMentalHealthActionItems();
      const allActionItems = [...healthActionItems, ...formattedActionItems];
      
      setActionItems(allActionItems);

      // Set progress notes with detailed information
      setProgressNotes(
        response.data.progress_notes || `You have ${response.data.stats?.pending_followups || 0} pending and ${response.data.stats?.completed_followups || 0} completed action items.`
      );

      // Set analytics data
      if (response.data.analytics) {
        setAnalytics(response.data.analytics);
        console.log("📊 Analytics data:", response.data.analytics);
      }

      setLoading(false);
    } catch (error) {
      console.error("Error fetching student data:", error);
      console.error("Error response:", error.response?.data);

      const userData = JSON.parse(localStorage.getItem("userData"));
      if (userData) {
        const surveyRisk = localStorage.getItem('mentalHealthRisk');
        const riskMap = { LOW: 'Low Risk', MEDIUM: 'Medium Risk', HIGH: 'High Risk' };
        setStudentData({
          id: userData.id,
          name: userData.username,
          rollNumber: userData.rollnumber || "N/A",
          department: userData.department || "N/A",
          email: userData.email,
          phone: userData.phone || "N/A",
          riskLevel: surveyRisk ? (riskMap[surveyRisk] || "Low Risk") : "Low Risk",
        });
      }
      setSessions([]);
      const healthActionItems = generateMentalHealthActionItems();
      setActionItems(healthActionItems);
      setProgressNotes("No progress notes available.");
      setLoading(false);
    }
  };

  // Mentor Session Management
  const handleSessionChange = (e) => {
    const { name, value } = e.target;
    console.log(`📝 Session form changed: ${name} = ${value}`);
    setSessionForm({ ...sessionForm, [name]: value });
  };

  const openLogSession = () => setOpenSessionDialog(true);

  const closeLogSession = () => {
    setOpenSessionDialog(false);
    setSessionForm({ student: "", date: "", duration_minutes: 30, notes: "", next_session_date: "", followup_status: "completed" });
  };

  const submitSession = async () => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    const mentorId = userData.id;

    try {
      // Validation
      if (!sessionForm.student || !sessionForm.student.trim()) {
        setSnackbar({ open: true, message: '⚠️ Please select a student' });
        return;
      }

      if (!sessionForm.date || !sessionForm.date.trim()) {
        setSnackbar({ open: true, message: '⚠️ Please select date and time' });
        return;
      }

      // Convert datetime-local format to ISO format for API
      const dateObj = new Date(sessionForm.date + ':00');
      const isoDate = dateObj.toISOString();

      // Build payload
      const payload = {
        mentor: mentorId,
        student: parseInt(sessionForm.student),
        date: isoDate,
        duration_minutes: parseInt(sessionForm.duration_minutes) || 30,
        notes: sessionForm.notes,
        next_session_date: sessionForm.next_session_date ? new Date(sessionForm.next_session_date + ':00').toISOString() : null,
        followup_status: sessionForm.followup_status || 'completed'
      };

      console.log('📤 Submitting session:', payload);

      // API call
      const res = await axios.post(
        `http://127.0.0.1:8000/api/mentor/${mentorId}/sessions/`,
        payload,
        { headers: { 'Content-Type': 'application/json' } }
      );

      console.log('✅ Session created:', res.data);

      // Find student name
      const student = students.find(s => s.id === parseInt(sessionForm.student));

      // Create session object for UI
      const newSession = {
        id: res.data.id,
        student: student?.name || `Student ${sessionForm.student}`,
        student_id: parseInt(sessionForm.student),
        date: res.data.date,
        status: res.data.followup_status || sessionForm.followup_status || 'completed',
        notes: res.data.notes || sessionForm.notes,
        duration: res.data.duration_minutes || sessionForm.duration_minutes
      };

      // Update UI
      setMentorSessions([newSession, ...mentorSessions]);
      setSnackbar({ open: true, message: '✅ Session logged successfully!' });

      // Reset form and close dialog
      setSessionForm({
        student: "",
        date: "",
        duration_minutes: 30,
        notes: "",
        next_session_date: "",
        followup_status: "completed"
      });
      closeLogSession();

    } catch (e) {
      console.error('❌ Error logging session:', e);
      console.error('Error response:', e.response?.data);

      const errorMsg = e.response?.data?.error ||
        e.response?.data?.message ||
        e.response?.data?.detail ||
        e.message ||
        'Failed to log session';

      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  // CRUD Operations for Session Management
  const updateSessionStatus = async (sessionId, newStatus) => {
    try {
      const res = await axios.patch(
        `http://127.0.0.1:8000/api/sessions/${sessionId}/`,
        { status: newStatus },
        { headers: { 'Content-Type': 'application/json' } }
      );

      console.log('✅ Session status updated:', res.data);

      // Update UI
      setMentorSessions(mentorSessions.map(s =>
        s.id === sessionId ? { ...s, status: newStatus } : s
      ));

      setSnackbar({ open: true, message: '✅ Session status updated!' });
    } catch (e) {
      console.error('❌ Error updating session status:', e);
      const errorMsg = e.response?.data?.error || e.message || 'Failed to update session';
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const deleteSession = async (sessionId) => {
    if (!window.confirm('Are you sure you want to delete this session?')) {
      return;
    }

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/sessions/${sessionId}/`,
        { headers: { 'Content-Type': 'application/json' } }
      );

      console.log('✅ Session deleted:', sessionId);

      // Update UI
      setMentorSessions(mentorSessions.filter(s => s.id !== sessionId));

      setSnackbar({ open: true, message: '✅ Session deleted successfully!' });
    } catch (e) {
      console.error('❌ Error deleting session:', e);
      const errorMsg = e.response?.data?.error || e.message || 'Failed to delete session';
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const [editSessionDialog, setEditSessionDialog] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [editSessionForm, setEditSessionForm] = useState({
    date: '',
    duration_minutes: 30,
    notes: '',
    followup_status: 'completed'
  });

  const openEditSession = (session) => {
    setEditingSession(session);
    setEditSessionForm({
      date: session.date,
      duration_minutes: session.duration,
      notes: session.notes,
      followup_status: session.status
    });
    setEditSessionDialog(true);
  };

  const closeEditSession = () => {
    setEditSessionDialog(false);
    setEditingSession(null);
    setEditSessionForm({
      date: '',
      duration_minutes: 30,
      notes: '',
      followup_status: 'completed'
    });
  };

  const handleEditSessionChange = (e) => {
    const { name, value } = e.target;
    setEditSessionForm({ ...editSessionForm, [name]: value });
  };

  const submitEditSession = async () => {
    try {
      if (!editingSession) return;

      const userData = JSON.parse(localStorage.getItem("userData"));
      const mentorId = userData.id;

      // Convert datetime-local format to ISO format for API
      const dateObj = new Date(editSessionForm.date + ':00');
      const isoDate = dateObj.toISOString();

      const payload = {
        date: isoDate,
        duration_minutes: parseInt(editSessionForm.duration_minutes),
        notes: editSessionForm.notes,
        followup_status: editSessionForm.followup_status
      };

      const res = await axios.patch(
        `http://127.0.0.1:8000/api/mentor/${mentorId}/sessions/${editingSession.id}/`,
        payload,
        { headers: { 'Content-Type': 'application/json' } }
      );

      console.log('✅ Session updated:', res.data);

      // Update UI
      setMentorSessions(mentorSessions.map(s =>
        s.id === editingSession.id ? {
          ...s,
          date: res.data.date || isoDate,
          duration: parseInt(editSessionForm.duration_minutes),
          notes: editSessionForm.notes,
          status: editSessionForm.followup_status
        } : s
      ));

      setSnackbar({ open: true, message: '✅ Session updated successfully!' });
      closeEditSession();
    } catch (e) {
      console.error('❌ Error updating session:', e);
      const errorMsg = e.response?.data?.error || e.message || 'Failed to update session';
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const openAddFollowup = (session) => {
    setSelectedStudent(session);
    setOpenFollowupDialog(true);
  };

  const closeAddFollowup = () => {
    setOpenFollowupDialog(false);
    setSelectedStudent(null);
    setFollowupForm({ description: "", due_date: "", student: "" });
  };

  const handleFollowupChange = (e) => {
    setFollowupForm({ ...followupForm, [e.target.name]: e.target.value });
  };

  const submitFollowup = async () => {
    try {
      if (!followupForm.description || !followupForm.due_date) {
        setSnackbar({ open: true, message: 'Please fill in all follow-up fields' });
        return;
      }

      if (!selectedStudent) {
        setSnackbar({ open: true, message: 'No student selected' });
        return;
      }

      const mentorData = JSON.parse(localStorage.getItem("userData"));

      const payload = {
        student: selectedStudent.id,
        description: followupForm.description,
        due_date: followupForm.due_date,
        status: 'pending'
      };

      console.log('📤 Creating follow-up:', payload);

      const res = await axios.post(
        `http://127.0.0.1:8000/api/followups/`,
        payload,
        { headers: { 'Content-Type': 'application/json' } }
      );

      console.log('✅ Follow-up created:', res.data);
      setPendingFollowups([res.data, ...pendingFollowups]);
      setSnackbar({ open: true, message: '✅ Follow-up assigned successfully!' });
      closeAddFollowup();

      // Refresh mentor data to reflect the change
      setTimeout(() => {
        fetchMentorData();
      }, 500);
    } catch (e) {
      console.error('Error creating follow-up', e);
      const errorMsg = e.response?.data?.error || e.response?.data?.errors || e.message || 'Failed to create follow-up';
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const markFollowupComplete = async (id) => {
    try {
      await axios.patch(`http://127.0.0.1:8000/api/followups/${id}/`, { status: 'completed' });
      setPendingFollowups((p) => p.filter((f) => f.id !== id));
      setSnackbar({ open: true, message: '✅ Follow-up marked as completed!' });
    } catch (e) {
      console.error('Error updating follow-up', e);
      const errorMsg = e.response?.data?.error || e.message || 'Failed to update follow-up';
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const markStudentFollowupComplete = async (followupId) => {
    try {
      console.log("✅ Marking student follow-up as complete:", followupId);
      const res = await axios.patch(`http://127.0.0.1:8000/api/followups/${followupId}/`, {
        status: "completed",
        completed_at: new Date().toISOString()
      });
      
      // Update local state
      setStudentFollowups((prev) =>
        prev.map((f) => (f.id === followupId ? { ...f, status: "completed", completed_at: res.data.completed_at } : f))
      );
      
      setSnackbar({ open: true, message: "✅ Follow-up marked as complete!" });
    } catch (e) {
      console.error("Error marking followup complete:", e);
      const errorMsg = e.response?.data?.error || e.message || "Failed to update followup";
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const handleOpenProfileDialog = () => {
    setProfileFormData({
      username: currentUser?.username || studentData?.name || "",
      email: currentUser?.email || studentData?.email || "",
      phone: currentUser?.phone || studentData?.phone || "",
      department: currentUser?.department || studentData?.department || "",
      rollnumber: currentUser?.rollnumber || studentData?.rollNumber || "",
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
      rollnumber: "",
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

      if (userRole === "student") {
        formData.append("rollnumber", profileFormData.rollnumber);
      }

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

      if (userRole === "student") {
        setStudentData((prev) => ({
          ...prev,
          name: res.data.username,
          phone: res.data.phone,
          department: res.data.department,
          rollNumber: res.data.rollnumber,
          profile_image: res.data.profile_image // Ensure this is handled if used in studentData
        }));
      } else if (userRole === "mentor") {
        setMentorData((prev) => ({
          ...prev,
          name: res.data.username,
          phone: res.data.phone,
          department: res.data.department
        }));
      }

      setSnackbar({ open: true, message: "✅ Profile updated successfully!" });
      closeProfileDialog();
    } catch (error) {
      console.error("Error updating profile:", error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || "Failed to update profile";
      setSnackbar({ open: true, message: `❌ ${errorMsg}` });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userData");
    navigate("/login");
  };

  const handleBackHome = () => {
    navigate("/");
  };

  // Get action item styling based on type
  const getActionItemStyle = (type) => {
    const styles = {
      'health-urgent': {
        bgColor: 'rgba(239, 68, 68, 0.1)',
        borderColor: '#ef4444',
        textColor: '#dc2626',
        dotColor: '#ef4444',
      },
      'health-important': {
        bgColor: 'rgba(251, 191, 36, 0.1)',
        borderColor: '#fbbf24',
        textColor: '#d97706',
        dotColor: '#fbbf24',
      },
      'health-routine': {
        bgColor: 'rgba(76, 175, 80, 0.1)',
        borderColor: '#4caf50',
        textColor: '#2e7d32',
        dotColor: '#4caf50',
      },
      'download-report': {
        bgColor: 'rgba(59, 130, 246, 0.1)',
        borderColor: '#3b82f6',
        textColor: '#1d4ed8',
        dotColor: '#3b82f6',
      },
      'feedback': {
        bgColor: 'rgba(168, 85, 247, 0.1)',
        borderColor: '#a855f7',
        textColor: '#7e22ce',
        dotColor: '#a855f7',
      },
      'review': {
        bgColor: 'rgba(135, 181, 214, 0.1)',
        borderColor: '#87b5d6',
        textColor: '#5a8fbd',
        dotColor: '#87b5d6',
      },
      'default': {
        bgColor: 'transparent',
        borderColor: 'transparent',
        textColor: '#5a6c7d',
        dotColor: '#6b9e78',
      }
    };
    return styles[type] || styles.default;
  };

  // Generate Mental Health Action Items
  const generateMentalHealthActionItems = () => {
    const healthItems = [];
    const mentalHealthRisk = localStorage.getItem('mentalHealthRisk');
    const assessmentDate = localStorage.getItem('mentalHealthAssessmentDate');
    
    // Check if assessment was taken
    if (!mentalHealthRisk || !assessmentDate) {
      healthItems.push({
        text: "Complete Your Mental Health Assessment",
        type: "health-urgent",
        icon: Psychology,
        action: () => navigate('/mental-health-survey'),
        priority: 1
      });
    } else {
      const daysSinceAssessment = Math.floor(
        (new Date() - new Date(assessmentDate)) / (1000 * 60 * 60 * 24)
      );

      // Check if assessment is overdue (>30 days)
      if (daysSinceAssessment > 30) {
        healthItems.push({
          text: "Retake Mental Health Assessment (Overdue)",
          type: "health-important",
          icon: AccessTime,
          action: () => navigate('/mental-health-survey'),
          priority: 2
        });
      } else {
        // Show next assessment date
        const nextAssessmentDate = new Date(assessmentDate);
        nextAssessmentDate.setDate(nextAssessmentDate.getDate() + 30);
        healthItems.push({
          text: `Next Assessment Due: ${nextAssessmentDate.toLocaleDateString()}`,
          type: "health-routine",
          icon: CalendarToday,
          action: null,
          priority: 5
        });
      }

      // Download report action
      healthItems.push({
        text: "Download Your Assessment Report",
        type: "download-report",
        icon: Download,
        action: () => downloadMentalHealthReport(),
        priority: mentalHealthRisk === 'HIGH' ? 3 : 6
      });

      // High risk specific actions
      if (mentalHealthRisk === 'HIGH') {
        healthItems.push({
          text: "Schedule Urgent Session with Mentor",
          type: "health-urgent",
          icon: Warning,
          action: () => openRequestSession(),
          priority: 1
        });
      }
    }

    // Session follow-up actions
    if (sessions.length > 0) {
      const recentSession = sessions[0];
      healthItems.push({
        text: "Rate Your Recent Session",
        type: "feedback",
        icon: Star,
        action: () => setSnackbar({ open: true, message: "Session rating feature coming soon!" }),
        priority: 4
      });

      if (recentSession.mentor_name) {
        healthItems.push({
          text: `Review Recommendations from ${recentSession.mentor_name}`,
          type: "review",
          icon: Email,
          action: () => setActiveSection('sessions'),
          priority: 3
        });
      }
    }

    return healthItems.sort((a, b) => a.priority - b.priority);
  };

  // Download Mental Health Report Function
  const downloadMentalHealthReport = () => {
    const mentalHealthRisk = localStorage.getItem('mentalHealthRisk');
    const assessmentDate = localStorage.getItem('mentalHealthAssessmentDate');
    const userName = studentData?.name || 'Student';

    if (!mentalHealthRisk) {
      setSnackbar({ open: true, message: "No assessment data found. Please complete the assessment first." });
      return;
    }

    const doc = new jsPDF();
    const currentDate = new Date(assessmentDate || new Date()).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Header
    doc.setFillColor(107, 158, 120);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('Mental Health Assessment Report', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text('Student Mentorship Platform', 105, 30, { align: 'center' });

    // Student Info
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.text(`Student: ${userName}`, 20, 55);
    doc.text(`Date: ${currentDate}`, 20, 62);

    // Risk Level Badge
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    const riskColor = mentalHealthRisk === 'LOW' ? [76, 175, 80] : [255, 152, 0];
    doc.setFillColor(...riskColor);
    doc.roundedRect(20, 70, 170, 15, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(`Risk Level: ${mentalHealthRisk}`, 105, 79, { align: 'center' });

    // Summary
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Assessment Summary', 20, 100);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);

    const message = mentalHealthRisk === 'LOW'
      ? 'Your mental health appears to be in good shape. Continue maintaining healthy habits.'
      : 'Consider reaching out to our mentors or counseling services for additional support.';

    const messageLines = doc.splitTextToSize(message, 170);
    doc.text(messageLines, 20, 110);

    // Recommendations
    let yPos = 130;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Recommendations', 20, yPos);
    yPos += 10;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);

    const recommendations = mentalHealthRisk === 'LOW'
      ? [
          'Continue current healthy routines',
          'Maintain regular sleep schedule',
          'Stay connected with friends and family',
          'Take time for activities you enjoy'
        ]
      : [
          'Connect with a mentor for guidance and support',
          'Consider speaking with a counselor',
          'Try stress-management techniques',
          'Schedule regular check-ins with your mentor'
        ];

    recommendations.forEach((rec, idx) => {
      doc.text(`${idx + 1}. ${rec}`, 25, yPos);
      yPos += 7;
    });

    // Footer
    yPos = 280;
    doc.setFillColor(240, 240, 240);
    doc.rect(0, yPos - 10, 210, 20, 'F');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('This report is confidential and for informational purposes only.', 105, yPos, { align: 'center' });

    // Save PDF
    doc.save(`Mental_Health_Report_${userName}_${new Date().toISOString().split('T')[0]}.pdf`);
    setSnackbar({ open: true, message: "Report downloaded successfully!" });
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
          background:
            "linear-gradient(135deg, #ecfdf5 0%, #dbeafe 50%, #f0fdfa 100%)",
          position: "relative",
          overflow: "hidden",
          '@keyframes loadingPulse': {
            '0%, 100%': { transform: 'scale(1)', opacity: 1 },
            '50%': { transform: 'scale(1.1)', opacity: 0.8 },
          },
          '@keyframes loadingFloat': {
            '0%, 100%': { transform: 'translateY(0px)' },
            '50%': { transform: 'translateY(-20px)' },
          },
          '@keyframes shimmerMove': {
            '0%': { backgroundPosition: '-200% 0' },
            '100%': { backgroundPosition: '200% 0' },
          },
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.08,
            pointerEvents: "none",
            backgroundImage: `radial-gradient(circle at 25px 25px, #10b981 2%, transparent 0%), 
                             radial-gradient(circle at 75px 75px, #3b82f6 2%, transparent 0%)`,
            backgroundSize: "100px 100px",
          },
        }}
      >
        {/* Floating Orbs in Loading */}
        <Box
          sx={{
            position: "absolute",
            top: '20%',
            right: '10%',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%)',
            filter: 'blur(40px)',
            animation: 'loadingFloat 4s ease-in-out infinite',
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
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.12) 0%, transparent 70%)',
            filter: 'blur(35px)',
            animation: 'loadingFloat 5s ease-in-out infinite',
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
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 4,
            boxShadow: '0 10px 40px rgba(16, 185, 129, 0.2)',
            border: '2px solid rgba(16, 185, 129, 0.2)',
            animation: 'loadingPulse 2s ease-in-out infinite',
          }}
        >
          <School sx={{ fontSize: 50, color: "#6b9e78" }} />
        </Box>

        {/* Loading Text */}
        <Typography
          variant="h5"
          sx={{ 
            color: "#047857", 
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
              bgcolor: "rgba(16, 185, 129, 0.15)",
              overflow: 'hidden',
              "& .MuiLinearProgress-bar": {
                background: "linear-gradient(90deg, #10b981 0%, #3b82f6 50%, #10b981 100%)",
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

  // Mentor Dashboard Rendering
  if (userRole === "mentor") {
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
        value: mentorSessions.length,
        icon: <EventNote />,
        color: "#6b9e78",
      },
      {
        label: "Pending Follow-ups",
        value: mentorSessions.filter((s) => s.status === "follow-up_pending").length,
        icon: <Assignment />,
        color: "#f87171",
      },
    ];

    return (
      <Box
        sx={{
          width: "100vw",
          minHeight: "100vh",
          margin: 0,
          padding: 0,
          position: "relative",
          overflow: "hidden",
          background:
            "linear-gradient(135deg, #ecfdf5 0%, #dbeafe 50%, #f0fdfa 100%)",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.08,
            pointerEvents: "none",
            backgroundImage: `radial-gradient(circle at 25px 25px, #10b981 2%, transparent 0%), 
                             radial-gradient(circle at 75px 75px, #3b82f6 2%, transparent 0%)`,
            backgroundSize: "100px 100px",
          }}
        />

        <Box
          component="nav"
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 50,
            background: "rgba(255, 255, 255, 0.75)",
            backdropFilter: "blur(24px) saturate(180%)",
            borderBottom: "1px solid rgba(16, 185, 129, 0.15)",
            boxShadow: "0 4px 24px rgba(16, 185, 129, 0.06)",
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
                <img
                  src="/images/logo.png"
                  alt="Zenovate Logo"
                  style={{ width: 32, height: 32, borderRadius: '6px', objectFit: 'cover' }}
                />
                <Typography
                  sx={{
                    fontSize: { xs: "18px", sm: "20px" },
                    fontWeight: "bold",
                    background: "linear-gradient(to right, #15803d, #3b82f6)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  Mentor Portal
                </Typography>
              </Box>

              <Box sx={{ display: "flex", gap: 2 }}>
                <Button
                  onClick={handleBackHome}
                  startIcon={<Home sx={{ display: { xs: "none", sm: "block" } }} />}
                  sx={{
                    px: 3,
                    py: 1.25,
                    borderRadius: "14px",
                    fontWeight: 700,
                    color: "white",
                    background:
                      "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                    boxShadow: "0 4px 16px rgba(59, 130, 246, 0.3)",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    textTransform: "none",
                    letterSpacing: "0.01em",
                    "&:hover": {
                      transform: "translateY(-2px) scale(1.02)",
                      boxShadow: "0 8px 24px rgba(59, 130, 246, 0.4)",
                      background:
                        "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                    },
                  }}
                >
                  <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                    Home
                  </Box>
                  <Home
                    sx={{
                      display: { xs: "block", sm: "none" },
                      fontSize: 20,
                    }}
                  />
                </Button>

                <Button
                  onClick={handleLogout}
                  startIcon={
                    <Logout sx={{ display: { xs: "none", sm: "block" } }} />
                  }
                  sx={{
                    px: 3,
                    py: 1.25,
                    borderRadius: "14px",
                    fontWeight: 700,
                    color: "white",
                    background:
                      "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                    boxShadow: "0 4px 16px rgba(16, 185, 129, 0.3)",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    textTransform: "none",
                    letterSpacing: "0.01em",
                    "&:hover": {
                      transform: "translateY(-2px) scale(1.02)",
                      boxShadow: "0 8px 24px rgba(16, 185, 129, 0.4)",
                      background:
                        "linear-gradient(135deg, #059669 0%, #047857 100%)",
                    },
                  }}
                >
                  <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                    Logout
                  </Box>
                  <Logout
                    sx={{
                      display: { xs: "block", sm: "none" },
                      fontSize: 20,
                    }}
                  />
                </Button>
              </Box>
            </Box>
          </Container>
        </Box>

        <Container
          maxWidth="xl"
          sx={{
            position: "relative",
            zIndex: 1,
            pt: { xs: 10, sm: 13 },
            pb: 5,
          }}
        >
          <Fade in timeout={300}>
            <Box
              sx={{
                mb: 3,
                display: "inline-flex",
                padding: "8px 24px",
                borderRadius: "50px",
                border: "1px solid rgba(168, 213, 186, 0.3)",
                background: "rgba(255, 255, 255, 0.9)",
                boxShadow: "0 4px 20px rgba(107, 158, 120, 0.1)",
                animation: "bounce 3s ease-in-out infinite",
                "@keyframes bounce": {
                  "0%, 100%": { transform: "translateY(0)" },
                  "50%": { transform: "translateY(-10px)" },
                },
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#6b9e78",
                  margin: 0,
                }}
              >
                👨‍🏫 Welcome Back, {mentorData.name.split(" ")[0]}!
              </Typography>
            </Box>
          </Fade>

          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <Button variant="contained" onClick={openLogSession} sx={{ textTransform: 'none' }}>+ Log Session</Button>
          </Box>

          <Fade in timeout={500}>
            <Card
              elevation={0}
              sx={{
                p: 4,
                mb: 4,
                borderRadius: "24px",
                border: "1px solid rgba(168, 213, 186, 0.2)",
                background: "rgba(255, 255, 255, 0.8)",
                backdropFilter: "blur(10px)",
                boxShadow: "0 8px 32px rgba(107, 158, 120, 0.08)",
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 12px 40px rgba(107, 158, 120, 0.15)",
                },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "start", sm: "center" },
                  gap: 3,
                }}
              >
                <Box
                  sx={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "40px",
                    background:
                      "linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)",
                    boxShadow: "0 4px 14px rgba(107, 158, 120, 0.15)",
                  }}
                >
                  👨‍🏫
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 700,
                      mb: 0.5,
                      color: "#2d5a3d",
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {mentorData.name}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 2,
                      alignItems: "center",
                      color: "#5a6c7d",
                    }}
                  >
                    <Typography sx={{ fontSize: "14px" }}>
                      {mentorData.designation}
                    </Typography>
                    <Typography sx={{ fontSize: "14px" }}>•</Typography>
                    <Typography sx={{ fontSize: "14px" }}>
                      {mentorData.department}
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label={`✨ Mentor`}
                  sx={{
                    px: 3,
                    py: 2.5,
                    height: "auto",
                    borderRadius: "50px",
                    background:
                      "linear-gradient(135deg, rgba(107, 158, 120, 0.15) 0%, rgba(107, 158, 120, 0.25) 100%)",
                    color: "#6b9e78",
                    fontSize: "14px",
                    fontWeight: 700,
                    border: "1px solid rgba(107, 158, 120, 0.3)",
                    "& .MuiChip-label": {
                      px: 0,
                    },
                  }}
                />
              </Box>
            </Card>
          </Fade>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            {stats.map((stat, i) => (
              <Grid xs={12} sm={6} md={3} key={i}>
                <Zoom in timeout={600 + i * 100}>
                  <Card
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: "24px",
                      border: "1px solid rgba(168, 213, 186, 0.2)",
                      background: "rgba(255, 255, 255, 0.8)",
                      backdropFilter: "blur(10px)",
                      boxShadow: "0 8px 32px rgba(107, 158, 120, 0.08)",
                      cursor: "pointer",
                      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        transform: "translateY(-8px)",
                        boxShadow: "0 12px 40px rgba(107, 158, 120, 0.15)",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: "16px",
                          background: `${stat.color}15`,
                          color: stat.color,
                          display: "flex",
                        }}
                      >
                        {stat.icon}
                      </Box>
                    </Box>
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 700,
                        color: stat.color,
                        mb: 0.5,
                      }}
                    >
                      {stat.value}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#5a6c7d",
                        fontWeight: 500,
                      }}
                    >
                      {stat.label}
                    </Typography>
                  </Card>
                </Zoom>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={3}>
            {/* Assigned Students */}
            <Grid xs={12} lg={6}>
              <Fade in timeout={800}>
                <Card
                  elevation={0}
                  sx={{
                    p: 4,
                    borderRadius: "24px",
                    border: "1px solid rgba(168, 213, 186, 0.2)",
                    background: "rgba(255, 255, 255, 0.8)",
                    backdropFilter: "blur(10px)",
                    boxShadow: "0 8px 32px rgba(107, 158, 120, 0.08)",
                    height: "100%",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 3,
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontSize: "20px",
                        fontWeight: 700,
                        color: "#2d5a3d",
                      }}
                    >
                      Assigned Students
                    </Typography>
                    <Chip
                      label={students.length}
                      size="small"
                      sx={{
                        bgcolor: "rgba(107, 158, 120, 0.1)",
                        color: "#6b9e78",
                        fontWeight: 600,
                      }}
                    />
                  </Box>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {students.length > 0 ? (
                      students.map((student, index) => (
                        <Fade in timeout={900 + index * 100} key={index}>
                          <Box
                            onMouseEnter={() => setHoveredStudentCard(index)}
                            onMouseLeave={() => setHoveredStudentCard(null)}
                            sx={{
                              p: 3,
                              borderRadius: "16px",
                              background:
                                hoveredStudentCard === index
                                  ? "linear-gradient(135deg, rgba(107, 158, 120, 0.08) 0%, rgba(135, 181, 214, 0.08) 100%)"
                                  : "linear-gradient(135deg, rgba(107, 158, 120, 0.05) 0%, rgba(135, 181, 214, 0.05) 100%)",
                              border: "1px solid rgba(168, 213, 186, 0.15)",
                              transition: "all 0.3s ease",
                              cursor: "pointer",
                              transform:
                                hoveredStudentCard === index
                                  ? "translateX(8px)"
                                  : "translateX(0)",
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 2,
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 2,
                                  flex: 1,
                                }}
                              >
                                <Box
                                  sx={{
                                    width: "48px",
                                    height: "48px",
                                    borderRadius: "12px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "24px",
                                    background:
                                      "linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)",
                                    flexShrink: 0,
                                  }}
                                >
                                  🎓
                                </Box>
                                <Box sx={{ flex: 1 }}>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "14px", sm: "16px" },
                                      fontWeight: 600,
                                      color: "#2d5a3d",
                                      mb: 0.5,
                                    }}
                                  >
                                    {student.name}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "12px", sm: "13px" },
                                      color: "#87b5d6",
                                      fontWeight: 500,
                                    }}
                                  >
                                    Roll No: {student.roll}
                                  </Typography>
                                </Box>
                              </Box>
                              {student.risk && (
                                <Chip
                                  label="At Risk"
                                  size="small"
                                  sx={{
                                    bgcolor: "rgba(251, 191, 36, 0.1)",
                                    color: "#fbbf24",
                                    fontWeight: 600,
                                    border: "1px solid rgba(251, 191, 36, 0.3)",
                                  }}
                                />
                              )}
                            </Box>
                          </Box>
                        </Fade>
                      ))
                    ) : (
                      <Box
                        sx={{
                          textAlign: "center",
                          py: 6,
                          color: "#5a6c7d",
                        }}
                      >
                        <Group sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
                        <Typography sx={{ fontSize: "14px" }}>
                          No students assigned yet.
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Card>
              </Fade>
            </Grid>

            {/* Recent Sessions */}
            <Grid xs={12} lg={6}>
              <Fade in timeout={1000}>
                <Card
                  elevation={0}
                  sx={{
                    p: 4,
                    borderRadius: "24px",
                    border: "1px solid rgba(168, 213, 186, 0.2)",
                    background: "rgba(255, 255, 255, 0.8)",
                    backdropFilter: "blur(10px)",
                    boxShadow: "0 8px 32px rgba(107, 158, 120, 0.08)",
                    height: "100%",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 3,
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontSize: "20px",
                        fontWeight: 700,
                        color: "#2d5a3d",
                      }}
                    >
                      Recent Sessions
                    </Typography>
                    <Chip
                      label={mentorSessions.length}
                      size="small"
                      sx={{
                        bgcolor: "rgba(135, 181, 214, 0.1)",
                        color: "#87b5d6",
                        fontWeight: 600,
                      }}
                    />
                  </Box>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {mentorSessions.length > 0 ? (
                      mentorSessions.map((session, index) => (
                        <Fade in timeout={1100 + index * 100} key={index}>
                          <Box
                            onMouseEnter={() => setHoveredMentorSession(index)}
                            onMouseLeave={() => setHoveredMentorSession(null)}
                            sx={{
                              p: 3,
                              borderRadius: "16px",
                              background:
                                hoveredMentorSession === index
                                  ? "linear-gradient(135deg, rgba(135, 181, 214, 0.08) 0%, rgba(107, 158, 120, 0.08) 100%)"
                                  : "linear-gradient(135deg, rgba(135, 181, 214, 0.05) 0%, rgba(107, 158, 120, 0.05) 100%)",
                              border: "1px solid rgba(168, 213, 186, 0.15)",
                              transition: "all 0.3s ease",
                              cursor: "pointer",
                              transform:
                                hoveredMentorSession === index
                                  ? "translateX(8px)"
                                  : "translateX(0)",
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: 2,
                                justifyContent: "space-between",
                                flexWrap: { xs: 'wrap', md: 'nowrap' },
                              }}
                            >
                              <Box sx={{ display: "flex", gap: 2, flex: 1, minWidth: '200px' }}>
                                <Box
                                  sx={{
                                    width: "48px",
                                    height: "48px",
                                    borderRadius: "12px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "24px",
                                    background:
                                      "linear-gradient(135deg, rgba(135, 181, 214, 0.1) 0%, rgba(107, 158, 120, 0.1) 100%)",
                                    flexShrink: 0,
                                  }}
                                >
                                  📅
                                </Box>
                                <Box sx={{ flex: 1 }}>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "14px", sm: "16px" },
                                      fontWeight: 600,
                                      color: "#2d5a3d",
                                      mb: 0.5,
                                    }}
                                  >
                                    {session.student}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "12px", sm: "13px" },
                                      color: "#87b5d6",
                                      mb: 1,
                                      fontWeight: 500,
                                    }}
                                  >
                                    {new Date(session.date).toDateString()}
                                  </Typography>
                                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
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
                                            ? 'rgba(251, 191, 36, 0.12)'
                                            : session.status === 'accepted'
                                              ? 'rgba(107, 158, 120, 0.12)'
                                              : session.status === 'dismissed'
                                                ? 'rgba(239, 68, 68, 0.12)'
                                                : 'rgba(59, 130, 246, 0.12)',
                                        color:
                                          session.status === 'pending'
                                            ? '#f59e0b'
                                            : session.status === 'accepted'
                                              ? '#6b9e78'
                                              : session.status === 'dismissed'
                                                ? '#ef4444'
                                                : '#3b82f6',
                                        fontWeight: 600,
                                        border:
                                          session.status === 'pending'
                                            ? '1px solid rgba(251, 191, 36, 0.3)'
                                            : session.status === 'accepted'
                                              ? '1px solid rgba(107, 158, 120, 0.3)'
                                              : session.status === 'dismissed'
                                                ? '1px solid rgba(239, 68, 68, 0.3)'
                                                : '1px solid rgba(59, 130, 246, 0.3)',
                                      }}
                                    />
                                  </Box>
                                </Box>
                              </Box>
                              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: { xs: 'flex-start', md: 'flex-end' }, width: { xs: '100%', md: 'auto' } }}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => openEditSession(session)}
                                  sx={{
                                    textTransform: 'none',
                                    fontSize: '11px',
                                    padding: '4px 8px',
                                    color: '#87b5d6',
                                    borderColor: '#87b5d6',
                                    '&:hover': {
                                      bgcolor: 'rgba(135, 181, 214, 0.1)',
                                      borderColor: '#87b5d6',
                                    }
                                  }}
                                >
                                  ✏️ Edit
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => updateSessionStatus(session.id, session.status === 'completed' ? 'pending' : 'completed')}
                                  sx={{
                                    textTransform: 'none',
                                    fontSize: '11px',
                                    padding: '4px 8px',
                                    color: session.status === 'completed' ? '#3b82f6' : '#3b82f6',
                                    borderColor: session.status === 'completed' ? '#3b82f6' : '#3b82f6',
                                    '&:hover': {
                                      bgcolor: 'rgba(59, 130, 246, 0.1)',
                                    }
                                  }}
                                >
                                  {session.status === 'completed' ? '⏳ Mark Pending' : '✓ Mark Complete'}
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => deleteSession(session.id)}
                                  sx={{
                                    textTransform: 'none',
                                    fontSize: '11px',
                                    padding: '4px 8px',
                                    color: '#ef4444',
                                    borderColor: '#ef4444',
                                    '&:hover': {
                                      bgcolor: 'rgba(239, 68, 68, 0.1)',
                                      borderColor: '#ef4444',
                                    }
                                  }}
                                >
                                  🗑️ Delete
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => openAddFollowup(session)}
                                  sx={{
                                    textTransform: 'none',
                                    fontSize: '11px',
                                    padding: '4px 8px',
                                    color: '#fbbf24',
                                    borderColor: '#fbbf24',
                                    '&:hover': {
                                      bgcolor: 'rgba(251, 191, 36, 0.1)',
                                      borderColor: '#fbbf24',
                                    }
                                  }}
                                >
                                  + Task
                                </Button>
                              </Box>
                            </Box>
                          </Box>
                        </Fade>
                      ))
                    ) : (
                      <Box
                        sx={{
                          textAlign: "center",
                          py: 6,
                          color: "#5a6c7d",
                        }}
                      >
                        <EventNote sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
                        <Typography sx={{ fontSize: "14px" }}>
                          No recent sessions.
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Card>
              </Fade>
            </Grid>

            {/* Pending Follow-ups */}
            <Grid xs={12}>
              <Fade in timeout={1200}>
                <Card
                  elevation={0}
                  sx={{
                    p: 4,
                    mt: 3,
                    borderRadius: "24px",
                    border: "1px solid rgba(168, 213, 186, 0.2)",
                    background: "rgba(255, 255, 255, 0.8)",
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#2d5a3d' }}>Pending Follow-ups</Typography>
                    <Chip label={pendingFollowups.length} size="small" sx={{ bgcolor: 'rgba(248,113,113,0.07)', color: '#f87171' }} />
                  </Box>
                  {pendingFollowups.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4, color: '#5a6c7d' }}>
                      <Typography>No pending follow-ups. Great job!</Typography>
                    </Box>
                  ) : (
                    <List>
                      {pendingFollowups.map((f) => (
                        <React.Fragment key={f.id}>
                          <ListItem secondaryAction={
                            <Button size="small" color="success" onClick={() => markFollowupComplete(f.id)} sx={{ textTransform: 'none' }}>Mark Complete</Button>
                          }>
                            <ListItemText primary={f.description} secondary={new Date(f.due_date).toLocaleString()} />
                          </ListItem>
                          <Divider />
                        </React.Fragment>
                      ))}
                    </List>
                  )}
                </Card>
              </Fade>
            </Grid>
          </Grid>
        </Container>

        {/* Log Session Dialog */}
        <Dialog open={openSessionDialog} onClose={closeLogSession} fullWidth maxWidth="sm">
          <DialogTitle sx={{ fontWeight: 700, color: '#2d5a3d' }}>Log New Session</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Select Student</InputLabel>
              <Select
                name="student"
                value={sessionForm.student}
                onChange={handleSessionChange}
                label="Select Student"
              >
                {students && students.length > 0 ? (
                  students.map((s) => (
                    <MenuItem key={s.id} value={String(s.id)}>
                      {s.name} {s.roll || s.rollnumber ? `(${s.roll || s.rollnumber})` : ''}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem disabled>No students assigned</MenuItem>
                )}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Date & Time"
              name="date"
              type="datetime-local"
              value={sessionForm.date}
              onChange={handleSessionChange}
              InputLabelProps={{ shrink: true }}
              inputProps={{
                required: true,
                step: "60"
              }}
              sx={{
                "& .MuiInputBase-input": {
                  fontSize: "16px",
                  padding: "12px 14px"
                }
              }}
            />
            <TextField
              fullWidth
              label="Duration (minutes)"
              name="duration_minutes"
              type="number"
              value={sessionForm.duration_minutes}
              onChange={handleSessionChange}
              inputProps={{ min: 1, max: 480 }}
            />
            <TextField
              fullWidth
              label="Notes"
              name="notes"
              multiline
              rows={3}
              value={sessionForm.notes}
              onChange={handleSessionChange}
            />
            <FormControl fullWidth>
              <InputLabel>Follow-up Status</InputLabel>
              <Select
                name="followup_status"
                value={sessionForm.followup_status}
                onChange={handleSessionChange}
                label="Follow-up Status"
              >
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="follow-up_pending">Follow-up Pending</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Next Session (optional)"
              name="next_session_date"
              type="datetime-local"
              value={sessionForm.next_session_date}
              onChange={handleSessionChange}
              InputLabelProps={{ shrink: true }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={closeLogSession}>Cancel</Button>
            <Button variant="contained" onClick={submitSession}>Log Session</Button>
          </DialogActions>
        </Dialog>

        {/* Add Follow-up Dialog */}
        <Dialog open={openFollowupDialog} onClose={closeAddFollowup} fullWidth maxWidth="sm">
          <DialogTitle>Assign Follow-up Task</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {selectedStudent && (
              <Typography variant="body2" sx={{ color: '#87b5d6', mb: 1 }}>
                Session with: <strong>{selectedStudent.student}</strong>
              </Typography>
            )}
            <TextField
              label="Follow-up Description"
              name="description"
              multiline
              rows={3}
              value={followupForm.description}
              onChange={handleFollowupChange}
              placeholder="Describe what the student needs to do..."
            />
            <TextField
              label="Due Date"
              name="due_date"
              type="datetime-local"
              value={followupForm.due_date}
              onChange={handleFollowupChange}
              InputLabelProps={{ shrink: true }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={closeAddFollowup}>Cancel</Button>
            <Button variant="contained" onClick={submitFollowup}>Assign Follow-up</Button>
          </DialogActions>
        </Dialog>

        {/* Edit Session Dialog */}
        <Dialog open={editSessionDialog} onClose={closeEditSession} fullWidth maxWidth="sm">
          <DialogTitle sx={{ fontWeight: 700, color: '#2d5a3d' }}>Edit Session</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField
              fullWidth
              label="Date & Time"
              name="date"
              type="datetime-local"
              value={editSessionForm.date}
              onChange={handleEditSessionChange}
              InputLabelProps={{ shrink: true }}
              inputProps={{
                required: true,
                step: "60"
              }}
              sx={{
                "& .MuiInputBase-input": {
                  fontSize: "16px",
                  padding: "12px 14px"
                }
              }}
            />
            <TextField
              fullWidth
              label="Duration (minutes)"
              name="duration_minutes"
              type="number"
              value={editSessionForm.duration_minutes}
              onChange={handleEditSessionChange}
              inputProps={{ min: 1, max: 480 }}
            />
            <TextField
              fullWidth
              label="Notes"
              name="notes"
              multiline
              rows={3}
              value={editSessionForm.notes}
              onChange={handleEditSessionChange}
            />
            <FormControl fullWidth>
              <InputLabel>Follow-up Status</InputLabel>
              <Select
                name="followup_status"
                value={editSessionForm.followup_status}
                onChange={handleEditSessionChange}
                label="Follow-up Status"
              >
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="follow-up_pending">Follow-up Pending</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={closeEditSession}>Cancel</Button>
            <Button variant="contained" onClick={submitEditSession}>Update Session</Button>
          </DialogActions>
        </Dialog>

        <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ open: false, message: '' })} message={snackbar.message} />
      </Box>
    );
  }

  // Student Dashboard Rendering (existing code)
  if (!studentData) {
    return null;
  }

  const getRiskColor = (risk) => {
    if (risk.toLowerCase().includes("high")) return "#f87171";
    if (risk.toLowerCase().includes("medium")) return "#fbbf24";
    return "#6b9e78";
  };

  const stats = [
    {
      label: "Total Sessions",
      value: sessions.length,
      icon: <CalendarToday />,
      color: "#3b82f6",
    },
    {
      label: "Action Items",
      value: actionItems.length,
      icon: <CheckCircleOutline />,
      color: "#6b9e78",
    },
    {
      label: "Risk Status",
      value: studentData.riskLevel.split(" ")[0],
      icon: <TrendingUp />,
      color: getRiskColor(studentData.riskLevel),
    },
  ];

  return (
    <Box
      sx={{
        width: "100vw",
        minHeight: "100vh",
        margin: 0,
        padding: 0,
        position: "relative",
        overflow: "hidden",
        '@keyframes gradientShift': {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        '@keyframes float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        '@keyframes pulse': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.8 },
        },
        '@keyframes slideInRight': {
          '0%': { transform: 'translateX(100px)', opacity: 0 },
          '100%': { transform: 'translateX(0)', opacity: 1 },
        },
        '@keyframes slideInLeft': {
          '0%': { transform: 'translateX(-100px)', opacity: 0 },
          '100%': { transform: 'translateX(0)', opacity: 1 },
        },
        '@keyframes slideInUp': {
          '0%': { transform: 'translateY(30px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        '@keyframes scaleIn': {
          '0%': { transform: 'scale(0.9)', opacity: 0 },
          '100%': { transform: 'scale(1)', opacity: 1 },
        },
      }}
    >
      {/* Background Video Layer */}
      <Box
        component="video"
        autoPlay
        loop
        muted
        playsInline
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          zIndex: 0,
          opacity: 0.4,
          pointerEvents: "none",
        }}
      >
        <source src="/videos/background.mp4" type="video/mp4" />
        <source src="/videos/background.webm" type="video/webm" />
      </Box>

      {/* Gradient Overlay for better readability */}
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(135deg, rgba(245, 247, 250, 0.75) 0%, rgba(232, 240, 242, 0.70) 50%, rgba(254, 249, 243, 0.75) 100%)",
          zIndex: 1,
          pointerEvents: "none",
        }}
      />

      {/* Enhanced Background Pattern with Animation */}
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: 0.06,
          pointerEvents: "none",
          zIndex: 2,
          backgroundImage: `radial-gradient(circle at 25px 25px, #87b5d6 2%, transparent 0%), 
                           radial-gradient(circle at 75px 75px, #6b9e78 2%, transparent 0%)`,
          backgroundSize: "100px 100px",
          animation: 'float 20s ease-in-out infinite',
        }}
      />
      {/* Floating Orbs */}
      <Box
        sx={{
          position: "fixed",
          top: '10%',
          right: '5%',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(107, 158, 120, 0.12) 0%, transparent 70%)',
          filter: 'blur(60px)',
          animation: 'float 15s ease-in-out infinite',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      />
      <Box
        sx={{
          position: "fixed",
          bottom: '15%',
          left: '8%',
          width: '250px',
          height: '250px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)',
          filter: 'blur(50px)',
          animation: 'float 18s ease-in-out infinite',
          animationDelay: '3s',
          pointerEvents: 'none',
          zIndex: 2,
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
          zIndex: 100,
          background: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(20px) saturate(180%)",
          borderBottom: "1.5px solid rgba(107, 158, 120, 0.25)",
          boxShadow: '0 4px 24px rgba(135, 181, 214, 0.12)',
          transition: 'all 0.3s ease',
          '&::before': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: 'linear-gradient(90deg, transparent 0%, rgba(135, 181, 214, 0.3) 50%, transparent 100%)',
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
                    background: 'rgba(16, 185, 129, 0.1)',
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
                  border: '2px solid rgba(16, 185, 129, 0.2)',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.15)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'rotate(-10deg) scale(1.1)',
                    boxShadow: '0 6px 16px rgba(16, 185, 129, 0.25)',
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
                Student Portal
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
                  background:
                    "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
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
                <Home
                  sx={{
                    display: { xs: "block", sm: "none" },
                    fontSize: 20,
                  }}
                />
              </Button>

              <Button
                onClick={handleLogout}
                startIcon={
                  <Logout sx={{ display: { xs: "none", sm: "block" } }} />
                }
                sx={{
                  px: { xs: 2, sm: 3 },
                  py: 1.25,
                  borderRadius: "14px",
                  fontWeight: 700,
                  color: "white",
                  background:
                    "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
                  boxShadow: "0 4px 14px rgba(16, 185, 129, 0.3)",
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
                    boxShadow: "0 8px 24px rgba(16, 185, 129, 0.45)",
                    background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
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
                <Logout
                  sx={{
                    display: { xs: "block", sm: "none" },
                    fontSize: 20,
                  }}
                />
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Profile Edit Dialog */}
      <Dialog open={openProfileDialog} onClose={closeProfileDialog} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700, color: "#2d5a3d" }}>
          Edit Profile
        </DialogTitle>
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
          {userRole === "student" && (
            <TextField
              label="Roll Number"
              name="rollnumber"
              value={profileFormData.rollnumber}
              onChange={handleProfileChange}
              fullWidth
              variant="outlined"
            />
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={closeProfileDialog} sx={{ color: "#5a6c7d" }}>
            Cancel
          </Button>
          <Button
            onClick={updateProfile}
            variant="contained"
            sx={{
              background: "linear-gradient(135deg, #6b9e78 0%, #5a8566 100%)",
              color: "white",
            }}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sidebar Drawer */}
      <Drawer anchor="left" open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
        <Box sx={{ width: 260 }} role="presentation">
          <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 1.5, borderBottom: '1px solid rgba(135, 181, 214, 0.2)' }}>
            <img
              src="/images/logo.png"
              alt="Zenovate Logo"
              style={{ width: 32, height: 32, borderRadius: '6px', objectFit: 'cover' }}
            />
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#2d5a3d" }}>Zenovate</Typography>
          </Box>
          <Box sx={{ px: 2, py: 2, pb: 3 }}>
            <Box
              onClick={handleOpenProfileDialog}
              sx={{
                p: 2.5,
                borderRadius: "20px",
                border: "1.5px solid rgba(16, 185, 129, 0.25)",
                background: "linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(59, 130, 246, 0.08) 100%)",
                display: "flex",
                alignItems: "center",
                gap: 2,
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
                  background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                  transition: 'left 0.5s ease',
                },
                "&:hover": {
                  background: "linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(59, 130, 246, 0.15) 100%)",
                  border: "1.5px solid rgba(16, 185, 129, 0.4)",
                  boxShadow: "0 8px 24px rgba(16, 185, 129, 0.2)",
                  transform: 'translateY(-4px) scale(1.02)',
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
                  background: "linear-gradient(135deg, rgba(16, 185, 129, 0.25), rgba(59, 130, 246, 0.25))",
                  color: "#047857",
                  fontWeight: 800,
                  fontSize: '20px',
                  border: '2px solid rgba(16, 185, 129, 0.3)',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'rotate(-10deg) scale(1.1)',
                  },
                }}
              >
                {(studentData?.name || currentUser?.username || "S").charAt(0).toUpperCase()}
              </Avatar>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontWeight: 800, color: "#047857", fontSize: "15px", mb: 0.25 }} noWrap>
                  {studentData?.name || currentUser?.username || "Student"}
                </Typography>
                <Typography sx={{ color: "#6b7280", fontSize: "12px", mb: 0.5 }} noWrap>
                  {currentUser?.email || studentData?.email || ""}
                </Typography>
                <Box
                  sx={{
                    display: 'inline-block',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: '999px',
                    background: 'linear-gradient(135deg, #6b9e78 0%, #3b82f6 100%)',
                    boxShadow: '0 2px 8px rgba(107, 158, 120, 0.3)',
                  }}
                >
                  <Typography sx={{ color: "white", fontSize: "10px", fontWeight: 800, letterSpacing: '0.05em' }}>
                    {currentUser?.role ? currentUser.role.toUpperCase() : "STUDENT"}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
          <Divider sx={{ borderColor: 'rgba(107, 158, 120, 0.1)' }} />
          <List sx={{ px: 1.5, py: 2 }}>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); setActiveSection("overview"); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.15)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><School /></ListItemIcon>
              <ListItemText 
                primary="Overview" 
                primaryTypographyProps={{ fontWeight: 600, fontSize: '14px' }}
              />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); setActiveSection("sessions"); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#3b82f6',
                    transform: 'scale(1.15)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><CalendarToday /></ListItemIcon>
              <ListItemText 
                primary="Sessions" 
                primaryTypographyProps={{ fontWeight: 600, fontSize: '14px' }}
              />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); setActiveSection("analytics"); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.15)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><TrendingUp /></ListItemIcon>
              <ListItemText 
                primary="Analytics" 
                primaryTypographyProps={{ fontWeight: 600, fontSize: '14px' }}
              />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); setActiveSection("actions"); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#3b82f6',
                    transform: 'scale(1.15)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><CheckCircleOutline /></ListItemIcon>
              <ListItemText 
                primary="Action Items" 
                primaryTypographyProps={{ fontWeight: 600, fontSize: '14px' }}
              />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); openRequestSession(); }}
              sx={{
                borderRadius: '12px',
                mb: 1,
                background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.08) 0%, rgba(59, 130, 246, 0.08) 100%)',
                border: '1.5px solid rgba(107, 158, 120, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.15) 0%, rgba(59, 130, 246, 0.15) 100%)',
                  transform: 'translateX(8px) scale(1.02)',
                  border: '1.5px solid rgba(107, 158, 120, 0.4)',
                  boxShadow: '0 4px 12px rgba(107, 158, 120, 0.2)',
                  '& .MuiListItemIcon-root': {
                    color: '#6b9e78',
                    transform: 'scale(1.2) rotate(10deg)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ color: '#6b9e78', transition: 'all 0.3s ease' }}><CalendarToday /></ListItemIcon>
              <ListItemText 
                primary="Request Session" 
                primaryTypographyProps={{ fontWeight: 700, fontSize: '14px', color: '#047857' }}
              />
            </ListItemButton>
            <Divider sx={{ my: 1.5, borderColor: 'rgba(107, 158, 120, 0.1)' }} />
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); handleBackHome(); }}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(59, 130, 246, 0.1)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#3b82f6',
                    transform: 'scale(1.15)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><Home /></ListItemIcon>
              <ListItemText 
                primary="Home" 
                primaryTypographyProps={{ fontWeight: 600, fontSize: '14px' }}
              />
            </ListItemButton>
            <ListItemButton 
              onClick={() => { setSidebarOpen(false); handleLogout(); }}
              sx={{
                borderRadius: '12px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(239, 68, 68, 0.1)',
                  transform: 'translateX(8px)',
                  '& .MuiListItemIcon-root': {
                    color: '#ef4444',
                    transform: 'scale(1.15)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ transition: 'all 0.3s ease' }}><Logout /></ListItemIcon>
              <ListItemText 
                primary="Logout" 
                primaryTypographyProps={{ fontWeight: 600, fontSize: '14px' }}
              />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Container
        maxWidth="xl"
        sx={{
          position: "relative",
          zIndex: 10,
          pt: { xs: 10, sm: 13 },
          pb: 5,
        }}
      >
        {/* Enhanced Floating Badge with Animation */}
        {activeSection === "overview" && (
          <Fade in timeout={300}>
            <Box
              sx={{
                mb: 3,
                display: "inline-flex",
                padding: "12px 32px",
                borderRadius: "50px",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                background: "rgba(255, 255, 255, 0.75)",
                boxShadow: "0 8px 32px rgba(16, 185, 129, 0.20), 0 0 0 1px rgba(16, 185, 129, 0.1) inset",
                backdropFilter: "blur(25px) saturate(180%)",
                animation: "slideInUp 0.6s ease-out, pulse 3s ease-in-out infinite",
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: '-100%',
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent)',
                  animation: 'shimmer 3s infinite',
                },
                '@keyframes shimmer': {
                  '0%': { left: '-100%' },
                  '100%': { left: '100%' },
                },
              }}
            >
              <Typography
                sx={{
                  fontSize: "16px",
                  fontWeight: 800,
                  background: "linear-gradient(135deg, #6b9e78 0%, #3b82f6 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  margin: 0,
                  letterSpacing: "0.01em",
                }}
              >
                🎓 Welcome Back, {studentData.name.split(" ")[0]}!
              </Typography>
            </Box>
          </Fade>
        )}

        {/* Enhanced Profile Header Card */}
        {activeSection === "overview" && (
          <Fade in timeout={500}>
            <Card
              elevation={0}
              sx={{
                p: { xs: 3, sm: 4 },
                mb: 4,
                borderRadius: "28px",
                border: "1px solid rgba(135, 181, 214, 0.3)",
                background: "linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.75) 100%)",
                backdropFilter: "blur(25px) saturate(180%)",
                boxShadow: "0 10px 40px rgba(135, 181, 214, 0.15), 0 0 0 1px rgba(107, 158, 120, 0.05) inset",
                transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                animation: 'slideInLeft 0.7s ease-out',
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '4px',
                  background: 'linear-gradient(90deg, #6b9e78 0%, #3b82f6 50%, #6b9e78 100%)',
                  backgroundSize: '200% 100%',
                  animation: 'gradientMove 3s linear infinite',
                },
                '@keyframes gradientMove': {
                  '0%': { backgroundPosition: '0% 0%' },
                  '100%': { backgroundPosition: '200% 0%' },
                },
                "&:hover": {
                  transform: "translateY(-6px) scale(1.01)",
                  boxShadow: "0 16px 48px rgba(135, 181, 214, 0.22), 0 0 0 1px rgba(107, 158, 120, 0.1) inset",
                  border: "1px solid rgba(135, 181, 214, 0.4)",
                },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "start", sm: "center" },
                  gap: 3,
                }}
              >
                <Box
                  sx={{
                    width: { xs: "80px", sm: "90px" },
                    height: { xs: "80px", sm: "90px" },
                    borderRadius: "24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: { xs: "38px", sm: "44px" },
                    background:
                      "linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(59, 130, 246, 0.15) 100%)",
                    boxShadow: "0 10px 24px rgba(16, 185, 129, 0.25), 0 0 0 1px rgba(16, 185, 129, 0.15) inset",
                    border: "2px solid rgba(16, 185, 129, 0.2)",
                    transition: 'all 0.3s ease',
                    animation: 'scaleIn 0.8s ease-out',
                    '&:hover': {
                      transform: 'rotate(10deg) scale(1.1)',
                      boxShadow: "0 12px 32px rgba(16, 185, 129, 0.35)",
                    },
                  }}
                >
                  🎓
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 800,
                      mb: 0.75,
                      background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                      letterSpacing: "-0.03em",
                    }}
                  >
                    {studentData.name}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 2,
                      alignItems: "center",
                      color: "#5a6c7d",
                    }}
                  >
                    <Typography sx={{ fontSize: "14px" }}>
                      Roll No: {studentData.rollNumber}
                    </Typography>
                    <Typography sx={{ fontSize: "14px" }}>•</Typography>
                    <Typography sx={{ fontSize: "14px" }}>
                      {studentData.department}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 2,
                      alignItems: "center",
                      color: "#5a6c7d",
                      mt: 0.75,
                    }}
                  >
                    <Typography sx={{ fontSize: "12px" }}>
                      Email: {studentData.email || currentUser?.email || "N/A"}
                    </Typography>
                    <Typography sx={{ fontSize: "12px" }}>•</Typography>
                    <Typography sx={{ fontSize: "12px" }}>
                      Phone: {studentData.phone || currentUser?.phone || "N/A"}
                    </Typography>
                    <Typography sx={{ fontSize: "12px" }}>•</Typography>
                    <Typography sx={{ fontSize: "12px" }}>
                      Role: {currentUser?.role ? currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1) : "Student"}
                    </Typography>
                  </Box>
                  <Box sx={{ mt: 1 }}>
                    <Typography
                      sx={{ fontSize: "12px", color: "#5a6c7d", fontWeight: 600 }}
                    >
                      ASSIGNED MENTOR
                    </Typography>
                    <Typography
                      sx={{ fontSize: "14px", color: "#2d5a3d", fontWeight: 600 }}
                    >
                      {studentData.mentor_name ? `👨‍🏫 ${studentData.mentor_name}` : "Not assigned"}
                    </Typography>
                    {studentData.mentor_email && (
                      <Typography sx={{ fontSize: "12px", color: "#87b5d6" }}>
                        {studentData.mentor_email}
                      </Typography>
                    )}
                  </Box>
                </Box>
                <Chip
                  label={`✨ ${studentData.riskLevel}`}
                  sx={{
                    px: 3,
                    py: 2.5,
                    height: "auto",
                    borderRadius: "50px",
                    background: `linear-gradient(135deg, ${getRiskColor(
                      studentData.riskLevel
                    )}15 0%, ${getRiskColor(studentData.riskLevel)}25 100%)`,
                    color: getRiskColor(studentData.riskLevel),
                    fontSize: "15px",
                    fontWeight: 800,
                    border: `2px solid ${getRiskColor(studentData.riskLevel)}40`,
                    boxShadow: `0 4px 12px ${getRiskColor(studentData.riskLevel)}20`,
                    "& .MuiChip-label": {
                      px: 0,
                    },
                  }}
                />
              </Box>
            </Card>
          </Fade>
        )}

        {/* Enhanced Stats Cards */}
        {activeSection === "overview" && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {stats.map((stat, i) => (
              <Grid xs={12} sm={4} key={i}>
                <Zoom in timeout={600 + i * 100}>
                  <Card
                    elevation={0}
                    sx={{
                      p: { xs: 3, sm: 4 },
                      borderRadius: "28px",
                      border: "1.5px solid rgba(135, 181, 214, 0.2)",
                      background: "linear-gradient(135deg, rgba(255, 255, 255, 0.80) 0%, rgba(255, 255, 255, 0.70) 100%)",
                      backdropFilter: "blur(35px) saturate(200%)",
                      boxShadow: `0 12px 48px ${stat.color}20, 0 0 0 1px ${stat.color}10 inset`,
                      cursor: "pointer",
                      transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                      position: "relative",
                      overflow: "hidden",
                      animation: `slideInUp 0.${8 + i}s ease-out`,
                      "&::before": {
                        content: '""',
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: `linear-gradient(135deg, ${stat.color}10 0%, ${stat.color}18 100%)`,
                        opacity: 0,
                        transition: "opacity 0.5s ease",
                      },
                      "&::after": {
                        content: '""',
                        position: "absolute",
                        top: '-50%',
                        left: '-50%',
                        width: '200%',
                        height: '200%',
                        background: `radial-gradient(circle, ${stat.color}20 0%, transparent 70%)`,
                        opacity: 0,
                        transition: "opacity 0.5s ease",
                      },
                      "&:hover": {
                        transform: "translateY(-12px) scale(1.03)",
                        boxShadow: `0 24px 70px ${stat.color}30, 0 0 0 2px ${stat.color}25 inset`,
                        border: `1.5px solid ${stat.color}40`,
                        background: "linear-gradient(135deg, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.78) 100%)",
                        "&::before": {
                          opacity: 1,
                        },
                        "&::after": {
                          opacity: 1,
                        },
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 3,
                        position: 'relative',
                        zIndex: 1,
                      }}
                    >
                      <Box
                        sx={{
                          p: 2.5,
                          borderRadius: "20px",
                          background: `linear-gradient(135deg, ${stat.color}15 0%, ${stat.color}25 100%)`,
                          color: stat.color,
                          display: "flex",
                          boxShadow: `0 6px 18px ${stat.color}20`,
                          border: `1.5px solid ${stat.color}30`,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'rotate(-10deg) scale(1.15)',
                            boxShadow: `0 8px 24px ${stat.color}35`,
                          },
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
                        letterSpacing: "-0.03em",
                        position: 'relative',
                        zIndex: 1,
                        textShadow: `0 2px 8px ${stat.color}20`,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'scale(1.1)',
                        },
                      }}
                    >
                      {stat.value}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#6b7280",
                        fontWeight: 700,
                        fontSize: "15px",
                        letterSpacing: "0.02em",
                        textTransform: 'uppercase',
                        position: 'relative',
                        zIndex: 1,
                      }}
                    >
                      {stat.label}
                    </Typography>
                  </Card>
                </Zoom>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Enhanced Quick Actions Section */}
        {activeSection === "overview" && (
          <Fade in timeout={800}>
            <Box sx={{ mb: 4 }}>
              <Typography
                sx={{
                  fontSize: { xs: "20px", sm: "24px" },
                  fontWeight: 900,
                  background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  mb: 3,
                  letterSpacing: "-0.02em",
                  animation: 'slideInRight 0.8s ease-out',
                  position: 'relative',
                  display: 'inline-block',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: -8,
                    left: 0,
                    width: '60px',
                    height: '4px',
                    borderRadius: '2px',
                    background: 'linear-gradient(90deg, #6b9e78, #3b82f6)',
                  },
                }}
              >
                ⚡ Quick Actions
              </Typography>
              <Grid container spacing={3} sx={{ mt: 1 }}>
                <Grid xs={12} sm={6} md={4}>
                  <Card
                    elevation={0}
                    onClick={openRequestSession}
                    sx={{
                      p: { xs: 3, sm: 4 },
                      borderRadius: "28px",
                      border: "1.5px solid rgba(59, 130, 246, 0.25)",
                      background: "linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(107, 158, 120, 0.08) 100%)",
                      backdropFilter: "blur(30px) saturate(200%)",
                      boxShadow: "0 12px 48px rgba(59, 130, 246, 0.15), 0 0 0 1px rgba(59, 130, 246, 0.08) inset",
                      cursor: "pointer",
                      transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                      position: 'relative',
                      overflow: 'hidden',
                      animation: 'scaleIn 0.9s ease-out',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: '-100%',
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)',
                        transition: 'left 0.6s ease',
                      },
                      "&:hover": {
                        transform: "translateY(-12px) scale(1.03)",
                        boxShadow: "0 24px 70px rgba(59, 130, 246, 0.25), 0 0 0 2px rgba(59, 130, 246, 0.15) inset",
                        border: "1.5px solid rgba(59, 130, 246, 0.5)",
                        '&::before': {
                          left: '100%',
                        },
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        mb: 2.5,
                        position: 'relative',
                        zIndex: 1,
                      }}
                    >
                      <Box
                        sx={{
                          p: 2.5,
                          borderRadius: "20px",
                          background: "linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0.25) 100%)",
                          color: "#3b82f6",
                          display: "flex",
                          boxShadow: "0 6px 18px rgba(59, 130, 246, 0.2)",
                          border: "1.5px solid rgba(59, 130, 246, 0.3)",
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'rotate(15deg) scale(1.15)',
                          },
                        }}
                      >
                        <CalendarToday />
                      </Box>
                      <Typography
                        sx={{
                          fontSize: { xs: "17px", sm: "19px" },
                          fontWeight: 800,
                          background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          backgroundClip: "text",
                          letterSpacing: "-0.02em",
                        }}
                      >
                        Request Session
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        fontSize: { xs: "14px", sm: "15px" },
                        color: "#6b7280",
                        lineHeight: 1.8,
                        fontWeight: 500,
                        position: 'relative',
                        zIndex: 1,
                      }}
                    >
                      Schedule a new session with your mentor by selecting your preferred date and time.
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          </Fade>
        )}

        {/* Enhanced Analytics Section */}
        {activeSection === "analytics" && analytics && (
          <Fade in timeout={900}>
            <Box sx={{ mb: 4 }}>
              <Typography
                sx={{
                  fontSize: { xs: "20px", sm: "24px" },
                  fontWeight: 900,
                  background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  mb: 4,
                  letterSpacing: "-0.02em",
                  animation: 'slideInRight 0.8s ease-out',
                  position: 'relative',
                  display: 'inline-block',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: -8,
                    left: 0,
                    width: '80px',
                    height: '4px',
                    borderRadius: '2px',
                    background: 'linear-gradient(90deg, #10b981, #3b82f6)',
                  },
                }}
              >
                📊 Follow-up Analytics
              </Typography>
              <Grid container spacing={3}>
                {/* Follow-up Status Breakdown */}
                <Grid xs={12} sm={6} md={3}>
                  <Card
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: "24px",
                      border: "1.5px solid rgba(248, 113, 113, 0.25)",
                      background: "linear-gradient(135deg, rgba(248, 113, 113, 0.08) 0%, rgba(248, 113, 113, 0.05) 100%)",
                      backdropFilter: "blur(20px) saturate(180%)",
                      boxShadow: "0 8px 32px rgba(248, 113, 113, 0.12)",
                      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                      animation: 'scaleIn 0.6s ease-out',
                      position: 'relative',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '3px',
                        background: '#f87171',
                      },
                      "&:hover": {
                        transform: "translateY(-8px) scale(1.02)",
                        boxShadow: "0 16px 48px rgba(248, 113, 113, 0.2)",
                        border: "1.5px solid rgba(248, 113, 113, 0.4)",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        mb: 2.5,
                      }}
                    >
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: "14px",
                          background: "rgba(248, 113, 113, 0.15)",
                          color: "#f87171",
                          display: "flex",
                          border: '1px solid rgba(248, 113, 113, 0.3)',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'rotate(-10deg) scale(1.15)',
                          },
                        }}
                      >
                        <Assignment fontSize="small" />
                      </Box>
                      <Typography sx={{ fontSize: "14px", color: "#6b7280", fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Pending
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        fontSize: "32px",
                        fontWeight: 900,
                        color: "#f87171",
                        mb: 1.5,
                        textShadow: '0 2px 8px rgba(248, 113, 113, 0.2)',
                      }}
                    >
                      {analytics.followup_status_breakdown?.pending || 0}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={(analytics.followup_status_breakdown?.pending || 0) / (analytics.followup_status_breakdown?.pending + analytics.followup_status_breakdown?.completed || 1) * 100}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: "rgba(248, 113, 113, 0.15)",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: "#f87171",
                          borderRadius: 4,
                        },
                      }}
                    />
                  </Card>
                </Grid>

                {/* Completed Follow-ups */}
                <Grid xs={12} sm={6} md={3}>
                  <Card
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: "24px",
                      border: "1.5px solid rgba(107, 158, 120, 0.25)",
                      background: "linear-gradient(135deg, rgba(107, 158, 120, 0.08) 0%, rgba(107, 158, 120, 0.05) 100%)",
                      backdropFilter: "blur(20px) saturate(180%)",
                      boxShadow: "0 8px 32px rgba(107, 158, 120, 0.12)",
                      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                      animation: 'scaleIn 0.7s ease-out',
                      position: 'relative',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '3px',
                        background: '#6b9e78',
                      },
                      "&:hover": {
                        transform: "translateY(-8px) scale(1.02)",
                        boxShadow: "0 16px 48px rgba(107, 158, 120, 0.2)",
                        border: "1.5px solid rgba(107, 158, 120, 0.4)",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        mb: 2.5,
                      }}
                    >
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: "14px",
                          background: "rgba(107, 158, 120, 0.15)",
                          color: "#6b9e78",
                          display: "flex",
                          border: '1px solid rgba(107, 158, 120, 0.3)',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'rotate(10deg) scale(1.15)',
                          },
                        }}
                      >
                        <CheckCircleOutline fontSize="small" />
                      </Box>
                      <Typography sx={{ fontSize: "14px", color: "#6b7280", fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Completed
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        fontSize: "32px",
                        fontWeight: 900,
                        color: "#6b9e78",
                        mb: 1.5,
                        textShadow: '0 2px 8px rgba(107, 158, 120, 0.2)',
                      }}
                    >
                      {analytics.followup_status_breakdown?.completed || 0}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={(analytics.followup_status_breakdown?.completed || 0) / (analytics.followup_status_breakdown?.pending + analytics.followup_status_breakdown?.completed || 1) * 100}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: "rgba(107, 158, 120, 0.15)",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: "#6b9e78",
                          borderRadius: 4,
                        },
                      }}
                    />
                  </Card>
                </Grid>

                {/* Completion Rate */}
                <Grid xs={12} sm={6} md={3}>
                  <Card
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: "24px",
                      border: "1.5px solid rgba(135, 181, 214, 0.25)",
                      background: "linear-gradient(135deg, rgba(135, 181, 214, 0.08) 0%, rgba(135, 181, 214, 0.05) 100%)",
                      backdropFilter: "blur(20px) saturate(180%)",
                      boxShadow: "0 8px 32px rgba(135, 181, 214, 0.12)",
                      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                      animation: 'scaleIn 0.8s ease-out',
                      position: 'relative',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '3px',
                        background: '#87b5d6',
                      },
                      "&:hover": {
                        transform: "translateY(-8px) scale(1.02)",
                        boxShadow: "0 16px 48px rgba(135, 181, 214, 0.2)",
                        border: "1.5px solid rgba(135, 181, 214, 0.4)",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        mb: 2.5,
                      }}
                    >
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: "14px",
                          background: "rgba(135, 181, 214, 0.15)",
                          color: "#87b5d6",
                          display: "flex",
                          border: '1px solid rgba(135, 181, 214, 0.3)',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'rotate(-10deg) scale(1.15)',
                          },
                        }}
                      >
                        <TrendingUp fontSize="small" />
                      </Box>
                      <Typography sx={{ fontSize: "14px", color: "#6b7280", fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Completion Rate
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        fontSize: "32px",
                        fontWeight: 900,
                        color: "#87b5d6",
                        mb: 1.5,
                        textShadow: '0 2px 8px rgba(135, 181, 214, 0.2)',
                      }}
                    >
                      {analytics.followup_status_breakdown?.completion_rate || 0}%
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={analytics.followup_status_breakdown?.completion_rate || 0}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: "rgba(135, 181, 214, 0.15)",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: "#87b5d6",
                          borderRadius: 4,
                        },
                      }}
                    />
                  </Card>
                </Grid>

                {/* Average Session Duration */}
                <Grid xs={12} sm={6} md={3}>
                  <Card
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: "24px",
                      border: "1.5px solid rgba(251, 191, 36, 0.25)",
                      background: "linear-gradient(135deg, rgba(251, 191, 36, 0.08) 0%, rgba(251, 191, 36, 0.05) 100%)",
                      backdropFilter: "blur(20px) saturate(180%)",
                      boxShadow: "0 8px 32px rgba(251, 191, 36, 0.12)",
                      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                      animation: 'scaleIn 0.9s ease-out',
                      position: 'relative',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '3px',
                        background: '#fbbf24',
                      },
                      "&:hover": {
                        transform: "translateY(-8px) scale(1.02)",
                        boxShadow: "0 16px 48px rgba(251, 191, 36, 0.2)",
                        border: "1.5px solid rgba(251, 191, 36, 0.4)",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        mb: 2.5,
                      }}
                    >
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: "14px",
                          background: "rgba(251, 191, 36, 0.15)",
                          color: "#fbbf24",
                          display: "flex",
                          border: '1px solid rgba(251, 191, 36, 0.3)',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'rotate(10deg) scale(1.15)',
                          },
                        }}
                      >
                        <EventNote fontSize="small" />
                      </Box>
                      <Typography sx={{ fontSize: "14px", color: "#6b7280", fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Avg Duration
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        fontSize: "32px",
                        fontWeight: 900,
                        color: "#fbbf24",
                        mb: 1.5,
                        textShadow: '0 2px 8px rgba(251, 191, 36, 0.2)',
                      }}
                    >
                      {analytics.session_metrics?.average_duration || 0} min
                    </Typography>
                    <Typography sx={{ fontSize: "13px", color: "#6b7280", fontWeight: 600 }}>
                      Per session
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          </Fade>
        )}

        <Grid container spacing={3}>
          {/* Enhanced Mentorship Sessions */}
          {activeSection === "sessions" && (
            <Grid xs={12} lg={8}>
              <Fade in timeout={800}>
                <Card
                  elevation={0}
                  sx={{
                    p: { xs: 3, sm: 4 },
                    borderRadius: "28px",
                    border: "1.5px solid rgba(168, 213, 186, 0.25)",
                    background: "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.85) 100%)",
                    backdropFilter: "blur(30px) saturate(180%)",
                    boxShadow: "0 12px 48px rgba(107, 158, 120, 0.12), 0 0 0 1px rgba(16, 185, 129, 0.05) inset",
                    minHeight: "500px",
                    animation: 'slideInLeft 0.8s ease-out',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '3px',
                      background: 'linear-gradient(90deg, #10b981 0%, #3b82f6 100%)',
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: { xs: 'column', sm: 'row' },
                      alignItems: { xs: "flex-start", sm: "center" },
                      justifyContent: "space-between",
                      gap: { xs: 2, sm: 0 },
                      mb: 4,
                      pb: 2,
                      borderBottom: '2px solid rgba(16, 185, 129, 0.1)',
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontSize: { xs: "18px", sm: "22px" },
                        fontWeight: 800,
                        background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        letterSpacing: "-0.02em",
                      }}
                    >
                      📚 Mentorship Sessions
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Chip
                        label={sessions.length}
                        size="small"
                        sx={{
                          bgcolor: "rgba(107, 158, 120, 0.15)",
                          color: "#6b9e78",
                          fontWeight: 700,
                          fontSize: '13px',
                          border: '1px solid rgba(107, 158, 120, 0.3)',
                        }}
                      />
                      <Button
                        variant="contained"
                        size="small"
                        onClick={openRequestSession}
                        sx={{
                          textTransform: "none",
                          borderRadius: "999px",
                          fontWeight: 700,
                          px: 3,
                          py: 1,
                          background:
                            "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                          boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
                          transition: 'all 0.3s ease',
                          "&:hover": {
                            transform: 'translateY(-2px)',
                            boxShadow: "0 8px 20px rgba(16, 185, 129, 0.4)",
                            background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                          },
                        }}
                      >
                        + Request Session
                      </Button>
                    </Box>
                  </Box>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                    {sessions.length > 0 ? (
                      sessions.map((session, index) => (
                        <Fade in timeout={900 + index * 100} key={index}>
                          <Box
                            onMouseEnter={() => setHoveredSession(index)}
                            onMouseLeave={() => setHoveredSession(null)}
                            sx={{
                              p: { xs: 2.5, sm: 3.5 },
                              borderRadius: "20px",
                              background:
                                hoveredSession === index
                                  ? "linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(59, 130, 246, 0.12) 100%)"
                                  : "linear-gradient(135deg, rgba(107, 158, 120, 0.06) 0%, rgba(135, 181, 214, 0.06) 100%)",
                              border: hoveredSession === index
                                ? "1.5px solid rgba(16, 185, 129, 0.3)"
                                : "1.5px solid rgba(168, 213, 186, 0.2)",
                              boxShadow: hoveredSession === index
                                ? "0 8px 24px rgba(16, 185, 129, 0.15)"
                                : "0 2px 8px rgba(107, 158, 120, 0.05)",
                              transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                              cursor: "pointer",
                              position: 'relative',
                              overflow: 'hidden',
                              transform:
                                hoveredSession === index
                                  ? "translateX(12px) scale(1.02)"
                                  : "translateX(0) scale(1)",
                              '&::before': {
                                content: '""',
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: '4px',
                                background: 'linear-gradient(180deg, #10b981, #3b82f6)',
                                opacity: hoveredSession === index ? 1 : 0,
                                transition: 'opacity 0.3s ease',
                              },
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: { xs: 1.5, sm: 2.5 },
                                position: 'relative',
                                zIndex: 1,
                              }}
                            >
                              <Box
                                sx={{
                                  width: { xs: "44px", sm: "52px" },
                                  height: { xs: "44px", sm: "52px" },
                                  borderRadius: "16px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: { xs: "22px", sm: "26px" },
                                  background:
                                    hoveredSession === index
                                      ? "linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(59, 130, 246, 0.2) 100%)"
                                      : "linear-gradient(135deg, rgba(107, 158, 120, 0.15) 0%, rgba(135, 181, 214, 0.15) 100%)",
                                  border: '1.5px solid rgba(16, 185, 129, 0.2)',
                                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.1)',
                                  flexShrink: 0,
                                  transition: 'all 0.3s ease',
                                  transform: hoveredSession === index ? 'rotate(10deg) scale(1.1)' : 'rotate(0) scale(1)',
                                }}
                              >
                                📅
                              </Box>
                              <Box sx={{ flex: 1 }}>
                                <Typography
                                  sx={{
                                    fontSize: { xs: "14px", sm: "16px" },
                                    fontWeight: 600,
                                    color: "#2d5a3d",
                                    mb: 0.5,
                                  }}
                                >
                                  {session.title}
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: { xs: "12px", sm: "13px" },
                                    color: "#87b5d6",
                                    mb: 1,
                                    fontWeight: 500,
                                  }}
                                >
                                  {session.date}
                                </Typography>
                                <Typography
                                  sx={{
                                    fontSize: { xs: "13px", sm: "14px" },
                                    color: "#5a6c7d",
                                    lineHeight: 1.6,
                                  }}
                                >
                                  {session.description}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </Fade>
                      ))
                    ) : (
                      <Box
                        sx={{
                          textAlign: "center",
                          py: { xs: 5, sm: 8 },
                          px: 2,
                          color: "#6b7280",
                          borderRadius: '20px',
                          background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.04) 0%, rgba(135, 181, 214, 0.04) 100%)',
                          border: '1.5px dashed rgba(107, 158, 120, 0.2)',
                          animation: 'scaleIn 0.8s ease-out',
                        }}
                      >
                        <Box
                          sx={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '20px',
                            background: 'linear-gradient(135deg, rgba(107, 158, 120, 0.1) 0%, rgba(135, 181, 214, 0.1) 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 20px',
                            animation: 'float 3s ease-in-out infinite',
                          }}
                        >
                          <CalendarToday
                            sx={{ fontSize: 40, color: '#87b5d6', opacity: 0.6 }}
                          />
                        </Box>
                        <Typography sx={{ fontSize: "16px", fontWeight: 700, color: '#2d5a3d', mb: 1 }}>
                          No mentorship sessions yet
                        </Typography>
                        <Typography sx={{ fontSize: "14px", color: '#6b7280' }}>
                          Start by requesting a session with your mentor!
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Card>
              </Fade>
            </Grid>
          )}

          {/* Enhanced Right Column - Session Requests */}
          {activeSection === "sessions" && (
            <Grid xs={12} lg={4}>
              <Fade in timeout={1000}>
                <Card
                  elevation={0}
                  sx={{
                    p: { xs: 3, sm: 4 },
                    borderRadius: "28px",
                    border: "1.5px solid rgba(135, 181, 214, 0.25)",
                    background: "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.85) 100%)",
                    backdropFilter: "blur(30px) saturate(180%)",
                    boxShadow: "0 12px 48px rgba(135, 181, 214, 0.12), 0 0 0 1px rgba(59, 130, 246, 0.05) inset",
                    minHeight: "500px",
                    animation: 'slideInRight 0.9s ease-out',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '3px',
                      background: 'linear-gradient(90deg, #3b82f6 0%, #10b981 100%)',
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 4,
                      pb: 2,
                      borderBottom: '2px solid rgba(59, 130, 246, 0.1)',
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontSize: { xs: "18px", sm: "20px" },
                        fontWeight: 800,
                        background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        letterSpacing: "-0.02em",
                      }}
                    >
                      📝 Your Session Requests
                    </Typography>
                    <Chip
                      label={studentSessionRequests.length}
                      size="small"
                      sx={{
                        bgcolor: "rgba(59, 130, 246, 0.15)",
                        color: "#3b82f6",
                        fontWeight: 700,
                        fontSize: '13px',
                        border: '1px solid rgba(59, 130, 246, 0.3)',
                      }}
                    />
                  </Box>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                    {studentSessionRequests.length > 0 ? (
                      studentSessionRequests.map((request, index) => {
                        const statusConfig = {
                          pending: { label: "⏳ Pending", color: "#fbbf24", bgcolor: "rgba(251, 191, 36, 0.12)" },
                          accepted: { label: "✅ Accepted", color: "#6b9e78", bgcolor: "rgba(107, 158, 120, 0.12)" },
                          dismissed: { label: "❌ Dismissed", color: "#f87171", bgcolor: "rgba(248, 113, 113, 0.12)" },
                        };
                        const config = statusConfig[request.status] || statusConfig.pending;
                        const requestDate = request.preferred_date ? new Date(request.preferred_date).toLocaleDateString() : "N/A";
                        const requestTime = request.preferred_time || "N/A";
                        const duration = request.duration_minutes || 30;

                        return (
                          <Fade in timeout={1100 + index * 50} key={request.id}>
                            <Box
                              sx={{
                                p: 3,
                                borderRadius: "20px",
                                background: config.bgcolor,
                                border: `1.5px solid ${config.color}40`,
                                transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                                position: 'relative',
                                overflow: 'hidden',
                                '&::before': {
                                  content: '""',
                                  position: 'absolute',
                                  left: 0,
                                  top: 0,
                                  bottom: 0,
                                  width: '4px',
                                  background: config.color,
                                },
                                "&:hover": {
                                  transform: "translateX(8px) scale(1.02)",
                                  boxShadow: `0 8px 24px ${config.color}25`,
                                  border: `1.5px solid ${config.color}60`,
                                },
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "flex-start",
                                  mb: 1.5,
                                }}
                              >
                                <Box>
                                  <Typography
                                    sx={{
                                      fontSize: "14px",
                                      fontWeight: 600,
                                      color: "#5a6c7d",
                                      mb: 0.5,
                                    }}
                                  >
                                    📅 {requestDate} at {requestTime}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontSize: "13px",
                                      color: "#5a6c7d",
                                    }}
                                  >
                                    Duration: {duration} mins
                                  </Typography>
                                </Box>
                                <Chip
                                  label={config.label}
                                  size="small"
                                  sx={{
                                    bgcolor: config.bgcolor,
                                    color: config.color,
                                    fontWeight: 600,
                                    border: `1px solid ${config.color}40`,
                                  }}
                                />
                              </Box>
                              {request.notes && (
                                <Typography
                                  sx={{
                                    fontSize: "13px",
                                    color: "#5a6c7d",
                                    fontStyle: "italic",
                                    mt: 1,
                                    pt: 1,
                                    borderTop: "1px solid #e0e7ff",
                                  }}
                                >
                                  💬 {request.notes}
                                </Typography>
                              )}
                            </Box>
                          </Fade>
                        );
                      })
                    ) : (
                      <Box
                        sx={{
                          textAlign: "center",
                          py: { xs: 5, sm: 6 },
                          px: 2,
                          color: "#6b7280",
                          borderRadius: '20px',
                          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.04) 0%, rgba(16, 185, 129, 0.04) 100%)',
                          border: '1.5px dashed rgba(59, 130, 246, 0.2)',
                          animation: 'scaleIn 0.9s ease-out',
                        }}
                      >
                        <Box
                          sx={{
                            width: '70px',
                            height: '70px',
                            borderRadius: '18px',
                            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(16, 185, 129, 0.1) 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 16px',
                            animation: 'float 3s ease-in-out infinite',
                          }}
                        >
                          <CalendarToday
                            sx={{ fontSize: 36, color: '#3b82f6', opacity: 0.6 }}
                          />
                        </Box>
                        <Typography sx={{ fontSize: "15px", fontWeight: 700, color: '#2d5a3d', mb: 1 }}>
                          No session requests yet
                        </Typography>
                        <Typography sx={{ fontSize: "13px", color: '#6b7280', mb: 2 }}>
                          Request a session to get started
                        </Typography>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={openRequestSession}
                          sx={{
                            textTransform: 'none',
                            borderRadius: '999px',
                            fontWeight: 700,
                            borderColor: '#3b82f6',
                            color: '#3b82f6',
                            px: 3,
                            '&:hover': {
                              borderColor: '#1d4ed8',
                              background: 'rgba(59, 130, 246, 0.08)',
                            },
                          }}
                        >
                          + Request Now
                        </Button>
                      </Box>
                    )}
                  </Box>
                </Card>
              </Fade>
            </Grid>
          )}

          {/* Enhanced Right Column - Action Items */}
          {activeSection === "actions" && (
            <Grid xs={12} lg={4}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {/* Action Items */}
                <Fade in timeout={1000}>
                  <Card
                    elevation={0}
                    sx={{
                      p: { xs: 3, sm: 3.5 },
                      borderRadius: "28px",
                      border: "1.5px solid rgba(168, 213, 186, 0.25)",
                      background: "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.85) 100%)",
                      backdropFilter: "blur(30px) saturate(180%)",
                      boxShadow: "0 12px 48px rgba(107, 158, 120, 0.12), 0 0 0 1px rgba(16, 185, 129, 0.05) inset",
                      animation: 'slideInRight 0.9s ease-out',
                      position: 'relative',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '3px',
                        background: 'linear-gradient(90deg, #10b981 0%, #3b82f6 100%)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 3,
                        pb: 2,
                        borderBottom: '2px solid rgba(16, 185, 129, 0.1)',
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          fontSize: { xs: "17px", sm: "19px" },
                          fontWeight: 800,
                          background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          backgroundClip: "text",
                          letterSpacing: "-0.02em",
                        }}
                      >
                        🎯 Action Items
                      </Typography>
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: '12px',
                          background: 'rgba(16, 185, 129, 0.1)',
                          border: '1px solid rgba(16, 185, 129, 0.2)',
                        }}
                      >
 <CheckCircleOutline sx={{ color: "#6b9e78", fontSize: 20 }} />
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.5,
                      }}
                    >
                      {/* Follow-ups Section */}
                      {studentFollowups.length > 0 && (
                        <>
                          <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#2d5a3d", mb: 1 }}>
                            📋 Follow-up Actions
                          </Typography>
                          {studentFollowups.map((followup, index) => {
                            const isPending = followup.status === 'pending';
                            const isOverdue = isPending && new Date(followup.due_date) < new Date();
                            
                            return (
                              <Fade in timeout={1100 + index * 50} key={`followup-${followup.id}`}>
                                <Box
                                  onMouseEnter={() => setHoveredAction(`followup-${index}`)}
                                  onMouseLeave={() => setHoveredAction(null)}
                                  sx={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: 1.5,
                                    p: 2,
                                    borderRadius: "12px",
                                    background: hoveredAction === `followup-${index}` 
                                      ? (isPending ? "rgba(251, 191, 36, 0.08)" : "rgba(107, 158, 120, 0.08)")
                                      : "transparent",
                                    border: `1px solid ${isPending ? (isOverdue ? "#ef4444" : "#fbbf24") : "#6b9e78"}30`,
                                    transition: "all 0.3s ease",
                                    transform: hoveredAction === `followup-${index}` ? "translateX(4px)" : "translateX(0)",
                                  }}
                                >
                                  <Avatar
                                    sx={{
                                      width: 36,
                                      height: 36,
                                      bgcolor: isPending 
                                        ? (isOverdue ? "rgba(239, 68, 68, 0.15)" : "rgba(251, 191, 36, 0.15)")
                                        : "rgba(107, 158, 120, 0.15)",
                                      color: isPending ? (isOverdue ? "#ef4444" : "#fbbf24") : "#6b9e78",
                                    }}
                                  >
                                    {isPending ? <Assignment sx={{ fontSize: 20 }} /> : <CheckCircleOutline sx={{ fontSize: 20 }} />}
                                  </Avatar>
                                  <Box sx={{ flex: 1 }}>
                                    <Typography
                                      sx={{
                                        fontSize: "14px",
                                        color: "#2d5a3d",
                                        lineHeight: 1.5,
                                        fontWeight: 600,
                                        mb: 0.5,
                                        textDecoration: isPending ? "none" : "line-through",
                                      }}
                                    >
                                      {followup.description}
                                    </Typography>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                                      <Typography sx={{ fontSize: "12px", color: "#87b5d6" }}>
                                        📅 Due: {new Date(followup.due_date).toLocaleDateString()}
                                      </Typography>
                                      {isOverdue && (
                                        <Chip
                                          label="OVERDUE"
                                          size="small"
                                          sx={{
                                            height: 18,
                                            fontSize: '9px',
                                            bgcolor: '#ef4444',
                                            color: 'white',
                                            fontWeight: 700,
                                          }}
                                        />
                                      )}
                                      {!isPending && followup.completed_at && (
                                        <Typography sx={{ fontSize: "11px", color: "#6b9e78" }}>
                                          ✅ Completed on {new Date(followup.completed_at).toLocaleDateString()}
                                        </Typography>
                                      )}
                                    </Box>
                                    {isPending && (
                                      <Button
                                        size="small"
                                        onClick={() => markStudentFollowupComplete(followup.id)}
                                        sx={{
                                          mt: 1,
                                          textTransform: "none",
                                          fontSize: "12px",
                                          color: "#6b9e78",
                                          borderColor: "#6b9e78",
                                          "&:hover": {
                                            bgcolor: "rgba(107, 158, 120, 0.08)",
                                            borderColor: "#6b9e78",
                                          },
                                        }}
                                        variant="outlined"
                                      >
                                        ✓ Mark Complete
                                      </Button>
                                    )}
                                  </Box>
                                </Box>
                              </Fade>
                            );
                          })}
                          <Divider sx={{ my: 2 }} />
                        </>
                      )}

                      {/* Other Action Items */}
                      {actionItems.length > 0 && (
                        <>
                          <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#2d5a3d", mb: 1 }}>
                            💡 Recommendations
                          </Typography>
                          {actionItems.map((item, index) => {
                            const itemData = typeof item === 'string' 
                              ? { text: item, type: 'default', icon: Assignment, action: null }
                              : item;
                            const ItemIcon = itemData.icon || Assignment;
                            const style = getActionItemStyle(itemData.type);
                            const isClickable = itemData.action !== null;
                            
                            return (
                              <Fade in timeout={1100 + index * 50} key={index}>
                                <Box
                                  onClick={isClickable ? itemData.action : undefined}
                                  onMouseEnter={() => setHoveredAction(index)}
                                  onMouseLeave={() => setHoveredAction(null)}
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1.5,
                                    p: 2,
                                    borderRadius: "12px",
                                    background: hoveredAction === index ? style.bgColor : "transparent",
                                    border: itemData.type !== 'default' ? `1px solid ${style.borderColor}30` : 'none',
                                    transition: "all 0.3s ease",
                                    cursor: isClickable ? "pointer" : "default",
                                    transform: hoveredAction === index ? "translateX(4px)" : "translateX(0)",
                                    "&:hover": {
                                      boxShadow: isClickable ? `0 4px 12px ${style.borderColor}20` : "none",
                                    },
                                  }}
                                >
                                  <Avatar
                                    sx={{
                                      width: 32,
                                      height: 32,
                                      bgcolor: style.bgColor,
                                      color: style.dotColor,
                                    }}
                                  >
                                    <ItemIcon sx={{ fontSize: 18 }} />
                                  </Avatar>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "13px", sm: "14px" },
                                      color: style.textColor,
                                      lineHeight: 1.5,
                                      fontWeight: itemData.type !== 'default' ? 600 : 400,
                                      flex: 1,
                                    }}
                                  >
                                    {itemData.text}
                                  </Typography>
                                  {itemData.type === 'health-urgent' && (
                                    <Chip
                                      label="URGENT"
                                      size="small"
                                      sx={{
                                        height: 20,
                                        fontSize: '10px',
                                        bgcolor: '#ef4444',
                                        color: 'white',
                                        fontWeight: 700,
                                      }}
                                    />
                                  )}
                                  {itemData.type === 'health-important' && (
                                    <Chip
                                      label="IMPORTANT"
                                      size="small"
                                      sx={{
                                        height: 20,
                                        fontSize: '10px',
                                        bgcolor: '#fbbf24',
                                        color: 'white',
                                        fontWeight: 700,
                                      }}
                                    />
                                  )}
                                </Box>
                              </Fade>
                            );
                          })}
                        </>
                      )}

                      {studentFollowups.length === 0 && actionItems.length === 0 && (
                        <Box
                          sx={{
                            textAlign: "center",
                            py: { xs: 4, sm: 5 },
                            px: 2,
                            color: "#6b7280",
                            borderRadius: '16px',
                            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.04) 0%, rgba(59, 130, 246, 0.04) 100%)',
                            border: '1.5px dashed rgba(16, 185, 129, 0.2)',
                            animation: 'scaleIn 0.9s ease-out',
                          }}
                        >
                          <Box
                            sx={{
                              width: '60px',
                              height: '60px',
                              borderRadius: '16px',
                              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              margin: '0 auto 16px',
                              animation: 'float 3s ease-in-out infinite',
                            }}
                          >
                            <CheckCircleOutline
                              sx={{ fontSize: 32, color: '#6b9e78', opacity: 0.6 }}
                            />
                          </Box>
                          <Typography
                            sx={{
                              fontSize: "15px",
                              fontWeight: 700,
                              color: '#2d5a3d',
                              mb: 0.5,
                            }}
                          >
                            All caught up! ✨
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "13px",
                              color: '#6b7280',
                            }}
                          >
                            No action items at the moment.
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Card>
                </Fade>

                {/* Enhanced Progress Notes */}
                <Fade in timeout={1100}>
                  <Card
                    elevation={0}
                    sx={{
                      p: { xs: 3, sm: 3.5 },
                      borderRadius: "28px",
                      border: "1.5px solid rgba(135, 181, 214, 0.25)",
                      background: "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.85) 100%)",
                      backdropFilter: "blur(30px) saturate(180%)",
                      boxShadow: "0 12px 48px rgba(135, 181, 214, 0.12), 0 0 0 1px rgba(59, 130, 246, 0.05) inset",
                      animation: 'slideInRight 1s ease-out',
                      position: 'relative',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '3px',
                        background: 'linear-gradient(90deg, #3b82f6 0%, #10b981 100%)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 3,
                        pb: 2,
                        borderBottom: '2px solid rgba(59, 130, 246, 0.1)',
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          fontSize: { xs: "17px", sm: "19px" },
                          fontWeight: 800,
                          background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          backgroundClip: "text",
                          letterSpacing: "-0.02em",
                        }}
                      >
                        📝 Progress Notes
                      </Typography>
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: '12px',
                          background: 'rgba(59, 130, 246, 0.1)',
                          border: '1px solid rgba(59, 130, 246, 0.2)',
                        }}
                      >
                        <NoteAlt sx={{ color: "#3b82f6", fontSize: 20 }} />
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: "16px",
                        background:
                          "linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(16, 185, 129, 0.08) 100%)",
                        border: '1px solid rgba(59, 130, 246, 0.2)',
                        minHeight: '120px',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: { xs: "13px", sm: "14px" },
                          color: "#5a6c7d",
                          lineHeight: 1.8,
                          fontWeight: 500,
                        }}
                      >
                        {progressNotes}
                      </Typography>
                    </Box>
                  </Card>
                </Fade>
              </Box>
            </Grid>
          )}
        </Grid>
      </Container>
      {/* Request Session Dialog */}
      <Dialog 
        open={openRequestDialog} 
        onClose={closeRequestSession} 
        fullWidth 
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: "24px",
            background: "rgba(255, 255, 255, 0.98)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 24px 60px rgba(16, 185, 129, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.1)",
          }
        }}
      >
        <DialogTitle sx={{ 
          fontWeight: 800, 
          background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          pb: 1,
          fontSize: "22px",
          letterSpacing: "-0.02em",
        }}>
          📅 Request New Session
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 2 }}>
          {/* Mentor Info Card */}
          {studentData && (
            <Box
              sx={{
                p: 3,
                borderRadius: "18px",
                background: "linear-gradient(135deg, rgba(16, 185, 129, 0.06) 0%, rgba(59, 130, 246, 0.06) 100%)",
                border: "1px solid rgba(16, 185, 129, 0.15)",
                mb: 1,
                boxShadow: "0 4px 12px rgba(16, 185, 129, 0.08)",
              }}
            >
              <Typography sx={{ fontSize: "12px", color: "#6b7280", fontWeight: 700, mb: 0.75, letterSpacing: "0.05em" }}>
                MENTOR ASSIGNED
              </Typography>
              <Typography sx={{ 
                fontSize: "17px", 
                fontWeight: 800, 
                background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}>
                👨‍🏫 {studentData.mentor_name || 'Your Mentor'}
              </Typography>
              {studentData.mentor_email && (
                <Typography sx={{ fontSize: "13px", color: "#3b82f6", mt: 0.5, fontWeight: 500 }}>
                  {studentData.mentor_email}
                </Typography>
              )}
            </Box>
          )}

          <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#047857", mb: 1, letterSpacing: "-0.01em" }}>
            Set date and time
          </Typography>

          <Box
            sx={{
              p: 3,
              borderRadius: "16px",
              background: "rgba(255,255,255,0.95)",
              border: "1px solid rgba(16, 185, 129, 0.15)",
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
              boxShadow: "0 2px 8px rgba(16, 185, 129, 0.06)",
            }}
          >
            <TextField
              label="Preferred date"
              type="date"
              name="preferred_date"
              value={requestForm.preferred_date}
              onChange={handleRequestChange}
              InputLabelProps={{ shrink: true }}
              fullWidth
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                  "&:hover fieldset": {
                    borderColor: "#10b981",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#10b981",
                  },
                },
              }}
            />
            <TextField
              label="Preferred time"
              type="time"
              name="preferred_time"
              value={requestForm.preferred_time}
              onChange={handleRequestChange}
              InputLabelProps={{ shrink: true }}
              inputProps={{ step: 900 }}
              helperText="15-minute increments"
              fullWidth
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                  "&:hover fieldset": {
                    borderColor: "#10b981",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#10b981",
                  },
                },
              }}
            />
          </Box>

          <TextField
            label="Duration (minutes)"
            type="number"
            name="duration_minutes"
            value={requestForm.duration_minutes}
            onChange={handleRequestChange}
            fullWidth
            inputProps={{ min: 15, max: 180 }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                "&:hover fieldset": {
                  borderColor: "#10b981",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "#10b981",
                },
              },
            }}
          />

          <TextField
            label="Notes or Concerns"
            placeholder="e.g., Need help with assignments, course planning, etc."
            multiline
            minRows={3}
            name="notes"
            value={requestForm.notes}
            onChange={handleRequestChange}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                "&:hover fieldset": {
                  borderColor: "#10b981",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "#10b981",
                },
              },
            }}
          />

          <Box sx={{ 
            p: 2, 
            borderRadius: "12px", 
            background: "linear-gradient(135deg, rgba(59, 130, 246, 0.06) 0%, rgba(16, 185, 129, 0.06) 100%)",
            border: "1px solid rgba(59, 130, 246, 0.2)",
            boxShadow: "0 2px 8px rgba(59, 130, 246, 0.08)",
          }}>
            <Typography sx={{ fontSize: "13px", color: "#1d4ed8", lineHeight: 1.6, fontWeight: 500 }}>
              💡 Your request will be sent to your assigned mentor. They will review your preferred date and time, and confirm the session once they approve it.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1.5 }}>
          <Button
            onClick={clearDateTimePicker}
            sx={{ 
              textTransform: "none", 
              fontWeight: 700, 
              color: "#6b7280",
              px: 2,
              py: 1,
              borderRadius: "12px",
              "&:hover": {
                background: "rgba(107, 114, 128, 0.08)",
              }
            }}
          >
            Clear
          </Button>
          <Button
            onClick={closeRequestSession}
            sx={{ 
              textTransform: "none", 
              fontWeight: 700,
              px: 2,
              py: 1,
              borderRadius: "12px",
              color: "#6b7280",
              "&:hover": {
                background: "rgba(107, 114, 128, 0.08)",
              }
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              submitRequest();
            }}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              px: 4,
              py: 1.25,
              borderRadius: "12px",
              boxShadow: "0 4px 16px rgba(16, 185, 129, 0.3)",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              "&:hover": {
                background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                transform: "translateY(-2px)",
                boxShadow: "0 8px 24px rgba(16, 185, 129, 0.4)",
              }
            }}
          >
            📤 Set & Send
          </Button>
        </DialogActions>
      </Dialog>

      {/* Profile Dialog */}
      <Dialog 
        open={openProfileDialog} 
        onClose={closeProfileDialog} 
        fullWidth 
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: "24px",
            background: "rgba(255, 255, 255, 0.98)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 24px 60px rgba(16, 185, 129, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.1)",
          }
        }}
      >
        <DialogTitle sx={{ 
          fontWeight: 800, 
          background: "linear-gradient(135deg, #047857 0%, #1d4ed8 60%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          pb: 1,
          fontSize: "22px",
          letterSpacing: "-0.02em",
        }}>
          ✏️ Edit Profile
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box sx={{ position: 'relative' }}>
              <Avatar
                src={profileFormData.profile_image ? URL.createObjectURL(profileFormData.profile_image) : (profileFormData.current_image || "")}
                sx={{ 
                  width: 110, 
                  height: 110, 
                  border: '4px solid',
                  borderColor: '#10b981',
                  boxShadow: "0 8px 24px rgba(16, 185, 129, 0.2)",
                }}
              />
              <input
                accept="image/*"
                style={{ display: 'none' }}
                id="raised-button-file"
                type="file"
                name="profile_image"
                onChange={handleProfileChange}
              />
              <label htmlFor="raised-button-file">
                <Button 
                  variant="contained" 
                  component="span" 
                  sx={{ 
                    position: 'absolute', 
                    bottom: 0, 
                    right: -10, 
                    minWidth: 'auto', 
                    p: 1, 
                    borderRadius: '50%',
                    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                    boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                      boxShadow: "0 6px 16px rgba(16, 185, 129, 0.4)",
                    }
                  }}
                >
                  📸
                </Button>
              </label>
            </Box>
            <Typography variant="caption" sx={{ color: "#6b7280", fontWeight: 500, fontSize: "13px" }}>
              Click the camera icon to upload a new photo
            </Typography>
          </Box>

          <TextField
            label="Full Name"
            name="username"
            value={profileFormData.username}
            onChange={handleProfileChange}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                "&:hover fieldset": {
                  borderColor: "#10b981",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "#10b981",
                },
              },
            }}
          />
          <TextField
            label="Phone Number"
            name="phone"
            value={profileFormData.phone}
            onChange={handleProfileChange}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                "&:hover fieldset": {
                  borderColor: "#10b981",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "#10b981",
                },
              },
            }}
          />
          <TextField
            label="Department"
            name="department"
            value={profileFormData.department}
            onChange={handleProfileChange}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                "&:hover fieldset": {
                  borderColor: "#10b981",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "#10b981",
                },
              },
            }}
          />
          {userRole === "student" && (
            <TextField
              label="Roll Number"
              name="rollnumber"
              value={profileFormData.rollnumber}
              onChange={handleProfileChange}
              fullWidth
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                  "&:hover fieldset": {
                    borderColor: "#10b981",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#10b981",
                  },
                },
              }}
            />
          )}
          <TextField
            label="Email"
            value={profileFormData.email}
            disabled
            fullWidth
            helperText="Email cannot be changed"
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1.5 }}>
          <Button 
            onClick={closeProfileDialog} 
            sx={{ 
              textTransform: "none", 
              fontWeight: 700,
              px: 2,
              py: 1,
              borderRadius: "12px",
              color: "#6b7280",
              "&:hover": {
                background: "rgba(107, 114, 128, 0.08)",
              }
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={updateProfile}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              px: 4,
              py: 1.25,
              borderRadius: "12px",
              boxShadow: "0 4px 16px rgba(16, 185, 129, 0.3)",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              "&:hover": {
                background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                transform: "translateY(-2px)",
                boxShadow: "0 8px 24px rgba(16, 185, 129, 0.4)",
              }
            }}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for student actions */}
      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ open: false, message: '' })} message={snackbar.message} />
    </Box>
  );
}

export default StudentDashboard;