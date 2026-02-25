import React from "react";
import Signup from "./components/Signup";
import Homepage from "./components/Homepage";
import Login from './components/Login';
import MentalHealthSurvey from './components/MentalHealthSurvey';
import Features from './components/Features';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import StudentDashboard from "./components/StudentDashboard";
import MentorDashboard from "./components/MentorDashboard";
import AdminDashboard from "./components/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/features" element={<Features />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/survey" element={<MentalHealthSurvey />} />
        <Route path="/mental-health-survey" element={<MentalHealthSurvey />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/mentor-dashboard" element={<MentorDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
