import { useState } from "react";
import axios from "axios";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Container,
  Avatar,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
} from "@mui/material";
import {
  School,
  Email,
  Lock,
} from "@mui/icons-material";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("Attempting login with:", { email: formData.email });

      // 🔐 LOGIN API CALL with timeout
      const res = await axios.post(
        "http://127.0.0.1:8000/api/login/",
        {
          email: formData.email,
          password: formData.password,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000, // 10 second timeout
        }
      );

      console.log("✅ Login Response:", res.data);

      // ✅ STORE TOKEN
      if (res.data.token) {
        localStorage.setItem("token", res.data.token);
      } else if (res.data.access) {
        localStorage.setItem("token", res.data.access);
      } else {
        console.warn("⚠️ No token found in response");
      }

      // ✅ STORE USER DATA
      const userData = {
        id: res.data.id || res.data.user?.id || res.data.user_id,
        username: res.data.username || res.data.user?.username,
        email: res.data.email || res.data.user?.email || formData.email,
        role: res.data.role || res.data.user?.role,
      };

      // Add optional fields
      if (res.data.phone || res.data.user?.phone) {
        userData.phone = res.data.phone || res.data.user?.phone;
      }
      if (res.data.department || res.data.user?.department) {
        userData.department = res.data.department || res.data.user?.department;
      }
      if (userData.role === "student" && (res.data.rollnumber || res.data.user?.rollnumber)) {
        userData.rollnumber = res.data.rollnumber || res.data.user?.rollnumber;
      }

      localStorage.setItem("userData", JSON.stringify(userData));
      localStorage.setItem("isAuthenticated", "true");

      console.log("✅ Stored User Data:", userData);

      alert("Login Successful!");

      // ✅ Check if redirecting to survey
      const redirectTo = location.state?.redirectTo;

      // ✅ ROLE-BASED REDIRECT
      const userRole = userData.role;

      if (redirectTo === "/survey") {
        // Direct to survey if that was the intent
        navigate("/survey");
      } else if (userRole === "admin") {
        navigate("/admin-dashboard");
      } else if (userRole === "mentor") {
        navigate("/mentor-dashboard");
      } else if (userRole === "student") {
        navigate("/student-dashboard");
      } else {
        console.warn("⚠️ Unknown role:", userRole);
        navigate("/");
      }

    } catch (err) {
      console.error("❌ Login Error:", err);

      let errorMessage = "An error occurred. Please try again.";

      if (err.code === 'ECONNABORTED') {
        errorMessage = "Request timeout. Please check your connection and try again.";
      } else if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        errorMessage = "Cannot connect to server. Please ensure:\n" +
          "1. Backend is running on http://127.0.0.1:8000\n" +
          "2. CORS is properly configured\n" +
          "3. Your internet connection is active";
      } else if (err.response) {
        // Server responded with error
        console.error("Server Error Response:", err.response.data);


        errorMessage =
          err.response.data?.error ||
          err.response.data?.message ||
          err.response.data?.detail ||
          `Server Error: ${err.response.status}`;
      }

      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100vw",
        margin: 0,
        padding: 0,
        background: "linear-gradient(135deg, #f5f7fa 0%, #e8f0f2 50%, #fef9f3 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: 4,
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: "auto",
      }}
    >
      {/* Subtle Background Pattern */}
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: 0.05,
          pointerEvents: "none",
          backgroundImage: `radial-gradient(circle at 25px 25px, #a8d5ba 2%, transparent 0%), 
                           radial-gradient(circle at 75px 75px, #87b5d6 2%, transparent 0%)`,
          backgroundSize: "100px 100px",
          zIndex: 0,
        }}
      />

      <Container maxWidth="sm" sx={{ position: "relative", zIndex: 1 }}>
        {/* Header */}
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <img
            src="/images/logo.png"
            alt="Zenovate Logo"
            style={{ width: 70, height: 70, borderRadius: '50%', objectFit: 'cover' }}
          />
          <Typography
            variant="h4"
            sx={{
              background: "linear-gradient(135deg, #2d5a3d 0%, #6b9e78 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 800,
              mb: 1
            }}
          >
            Welcome Back
          </Typography>
          <Typography variant="body1" sx={{ color: "#5a6c7d" }}>
            Sign in to continue your learning journey
          </Typography>
        </Box>

        {/* Form Card */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            background: "rgba(255, 255, 255, 0.8)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(168, 213, 186, 0.2)",
            boxShadow: "0 8px 32px rgba(107, 158, 120, 0.08)",
          }}
        >
          <form onSubmit={handleSubmit}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              {/* Email */}
              <TextField
                label="Email Address"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                fullWidth
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: "#6b9e78" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    "&:hover fieldset": {
                      borderColor: "#6b9e78",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#6b9e78",
                    },
                  },
                  "& .MuiInputLabel-root.Mui-focused": {
                    color: "#6b9e78",
                  },
                }}
              />

              {/* Password */}
              <TextField
                label="Password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                fullWidth
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: "#6b9e78" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    "&:hover fieldset": {
                      borderColor: "#6b9e78",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#6b9e78",
                    },
                  },
                  "& .MuiInputLabel-root.Mui-focused": {
                    color: "#6b9e78",
                  },
                }}
              />

              {/* Role Selection (Frontend Only - Optional) */}
              <FormControl fullWidth>
                <InputLabel sx={{ "&.Mui-focused": { color: "#6b9e78" } }}>
                  Select Role (Optional)
                </InputLabel>
                <Select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  label="Select Role (Optional)"
                  disabled={loading}
                  sx={{
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#6b9e78",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#6b9e78",
                    },
                  }}
                >
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="student">Student</MenuItem>
                  <MenuItem value="mentor">Mentor</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </Select>
              </FormControl>

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
                sx={{
                  mt: 1,
                  py: 1.5,
                  background: loading
                    ? "#ccc"
                    : "linear-gradient(135deg, #6b9e78 0%, #87b5d6 100%)",
                  fontWeight: 600,
                  fontSize: "16px",
                  textTransform: "none",
                  borderRadius: "12px",
                  boxShadow: "0 8px 24px rgba(107, 158, 120, 0.3)",
                  "&:hover": {
                    background: loading
                      ? "#ccc"
                      : "linear-gradient(135deg, #5a8566 0%, #6a9fbe 100%)",
                    boxShadow: "0 12px 32px rgba(107, 158, 120, 0.4)",
                    transform: loading ? "none" : "translateY(-2px)",
                  },
                  transition: "all 0.3s ease",
                }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : (
                  "Sign In"
                )}
              </Button>
            </Box>
          </form>

          {/* Footer */}
          <Box sx={{ mt: 3, textAlign: "center" }}>
            <Typography variant="body2" sx={{ color: "#5a6c7d" }}>
              Don't have an account?{" "}
              <Link
                to="/signup"
                style={{
                  color: "#6b9e78",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
                onMouseEnter={(e) => {
                  e.target.style.textDecoration = "underline";
                  e.target.style.color = "#5a8566";
                }}
                onMouseLeave={(e) => {
                  e.target.style.textDecoration = "none";
                  e.target.style.color = "#6b9e78";
                }}
              >
                Sign up
              </Link>
            </Typography>
          </Box>
        </Paper>

        {/* Divider with Social Login (Optional) */}
        <Box sx={{ mt: 3, mb: 3, textAlign: "center" }}>
          <Typography
            variant="body2"
            sx={{
              color: "#5a6c7d",
              position: "relative",
              "&::before, &::after": {
                content: '""',
                position: "absolute",
                top: "50%",
                width: "45%",
                height: "1px",
                backgroundColor: "rgba(168, 213, 186, 0.3)",
              },
              "&::before": {
                left: 0,
              },
              "&::after": {
                right: 0,
              },
            }}
          >
            OR
          </Typography>
        </Box>

        {/* Terms */}
        <Typography
          variant="caption"
          sx={{
            display: "block",
            textAlign: "center",
            color: "#5a6c7d",
            mt: 3,
          }}
        >
          By signing in, you agree to our Terms of Service and Privacy Policy
        </Typography>
      </Container>
    </Box>
  );
}

export default Login;