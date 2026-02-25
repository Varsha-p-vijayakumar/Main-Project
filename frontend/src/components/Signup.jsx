import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Typography,
  Paper,
  Container,
  Avatar,
  InputAdornment,
} from "@mui/material";
import {
  School,
  Email,
  Lock,
  Phone,
  Business,
  Tag,
  Person,
  SupervisorAccount,
} from "@mui/icons-material";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirm_password: "",
    phone: "",
    department: "",
    rollnumber: "",
    role: "student",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/signup/",
        formData
      );

      alert("Signup Successful!");

      // ✅ Role-based redirect
      if (formData.role === "student") {
        navigate("/student-dashboard");
      } else if (formData.role === "mentor") {
        navigate("/mentor-dashboard");
      }

    } catch (err) {
      alert(
        "Error: " +
        JSON.stringify(err.response?.data || err.message)
      );
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100vw",
        background:
          "linear-gradient(135deg, #f5f7fa 0%, #e8f0f2 50%, #fef9f3 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: 4,
        position: "fixed",
        inset: 0,
        overflow: "auto",
      }}
    >
      {/* Background Pattern */}
      <Box
        sx={{
          position: "fixed",
          inset: 0,
          opacity: 0.05,
          pointerEvents: "none",
          backgroundImage: `radial-gradient(circle at 25px 25px, #a8d5ba 2%, transparent 0%),
                           radial-gradient(circle at 75px 75px, #87b5d6 2%, transparent 0%)`,
          backgroundSize: "100px 100px",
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
              background:
                "linear-gradient(135deg, #2d5a3d 0%, #6b9e78 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 800,
            }}
          >
            Join Our Community
          </Typography>

          <Typography sx={{ color: "#5a6c7d" }}>
            Create your mentoring account
          </Typography>
        </Box>

        {/* Form */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            background: "rgba(255,255,255,0.8)",
            backdropFilter: "blur(10px)",
          }}
        >
          <form onSubmit={handleSubmit}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              {/* Role */}
              <TextField
                select
                label="I am a"
                name="role"
                value={formData.role}
                onChange={handleChange}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SupervisorAccount sx={{ color: "#6b9e78" }} />
                    </InputAdornment>
                  ),
                }}
              >
                <MenuItem value="student">Student</MenuItem>
                <MenuItem value="mentor">Mentor / Faculty</MenuItem>
              </TextField>

              <TextField
                label="Full Name"
                name="username"
                required
                fullWidth
                onChange={handleChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: "#6b9e78" }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Email"
                name="email"
                type="email"
                required
                fullWidth
                onChange={handleChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: "#6b9e78" }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Password"
                name="password"
                type="password"
                required
                fullWidth
                onChange={handleChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: "#6b9e78" }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Confirm Password"
                name="confirm_password"
                type="password"
                required
                fullWidth
                onChange={handleChange}
              />

              <TextField
                label="Phone"
                name="phone"
                required
                fullWidth
                onChange={handleChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Phone sx={{ color: "#6b9e78" }} />
                    </InputAdornment>
                  ),
                }}
              />

              <Box sx={{ display: "flex", gap: 2 }}>
                <TextField
                  label="Department"
                  name="department"
                  required
                  fullWidth
                  onChange={handleChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Business sx={{ color: "#6b9e78" }} />
                      </InputAdornment>
                    ),
                  }}
                />

                {formData.role === "student" && (
                  <TextField
                    label="Roll Number"
                    name="rollnumber"
                    required
                    fullWidth
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Tag sx={{ color: "#6b9e78" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              </Box>

              <Button
                type="submit"
                variant="contained"
                size="large"
                sx={{
                  mt: 2,
                  background:
                    "linear-gradient(135deg, #6b9e78 0%, #87b5d6 100%)",
                }}
              >
                Create Account
              </Button>
            </Box>
          </form>

          {/* Footer */}
          <Box sx={{ mt: 3, textAlign: "center" }}>
            <Typography>
              Already have an account?{" "}
              <Link to="/login" style={{ color: "#6b9e78" }}>
                Sign in
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

export default Signup;
