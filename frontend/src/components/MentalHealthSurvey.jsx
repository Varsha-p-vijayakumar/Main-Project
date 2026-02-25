import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  Card,
  CardContent,
  LinearProgress,
  Chip,
  Avatar,
  Alert,
  Fade,
} from "@mui/material";
import {
  Psychology,
  CheckCircle,
  WarningAmber,
  ArrowForward,
  Home,
  Download,
} from "@mui/icons-material";
import { jsPDF } from "jspdf";

function MentalHealthSurvey() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [riskLevel, setRiskLevel] = useState(null);
  const [userName, setUserName] = useState("");

  // 5 Mental Health Assessment Questions
  const questions = [
    {
      id: 1,
      question: "How often do you feel overwhelmed by academic pressure or work responsibilities?",
      options: [
        { value: "normal", label: "Rarely or never", risk: 0 },
        { value: "mild", label: "Sometimes (1-2 times a week)", risk: 1 },
        { value: "moderate", label: "Often (3-4 times a week)", risk: 2 },
        { value: "severe", label: "Almost always or constantly", risk: 3 },
      ],
    },
    {
      id: 2,
      question: "How would you describe your sleep quality over the past two weeks?",
      options: [
        { value: "normal", label: "Good and consistent", risk: 0 },
        { value: "mild", label: "Occasionally disrupted", risk: 1 },
        { value: "moderate", label: "Frequently disrupted", risk: 2 },
        { value: "severe", label: "Severely disrupted (insomnia)", risk: 3 },
      ],
    },
    {
      id: 3,
      question: "How often do you experience anxiety, stress, or mood changes?",
      options: [
        { value: "normal", label: "Rarely", risk: 0 },
        { value: "mild", label: "Sometimes", risk: 1 },
        { value: "moderate", label: "Frequently", risk: 2 },
        { value: "severe", label: "Almost constantly", risk: 3 },
      ],
    },
    {
      id: 4,
      question: "How satisfied are you with your social connections and support system?",
      options: [
        { value: "normal", label: "Very satisfied, have strong support", risk: 0 },
        { value: "mild", label: "Somewhat satisfied, could improve", risk: 1 },
        { value: "moderate", label: "Dissatisfied, lacking support", risk: 2 },
        { value: "severe", label: "Very isolated, no support system", risk: 3 },
      ],
    },
    {
      id: 5,
      question: "How would you rate your overall mental and emotional well-being?",
      options: [
        { value: "normal", label: "Excellent, feeling good", risk: 0 },
        { value: "mild", label: "Good with minor concerns", risk: 1 },
        { value: "moderate", label: "Fair, with noticeable struggles", risk: 2 },
        { value: "severe", label: "Poor, significant struggles", risk: 3 },
      ],
    },
  ];

  // Check authentication on mount
  useEffect(() => {
    const userData = localStorage.getItem("userData");
    if (!userData) {
      navigate("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUserName(parsedUser.username || parsedUser.email);
    setLoading(false);
  }, [navigate]);

  // Handle response selection
  const handleResponseChange = (e) => {
    const answer = e.target.value;
    const riskValue = questions[currentQuestion].options.find(
      (opt) => opt.value === answer
    )?.risk;

    setResponses({
      ...responses,
      [currentQuestion]: {
        answer,
        risk: riskValue,
      },
    });
  };

  // Calculate risk level
  const calculateRisk = () => {
    const normalCount = Object.values(responses).filter(
      (r) => r.answer === "normal"
    ).length;

    // If 3 or more "normal" answers = LOW RISK, otherwise HIGH RISK
    const risk = normalCount >= 3 ? "LOW" : "HIGH";
    setRiskLevel(risk);
    try {
      // Persist in localStorage for immediate dashboard display
      localStorage.setItem('mentalHealthRisk', risk);
      localStorage.setItem('mentalHealthAssessmentDate', new Date().toISOString());
      const userData = JSON.parse(localStorage.getItem('userData'));
      if (userData?.id) {
        // Send to backend for mentor visibility and analytics
        fetch(`http://127.0.0.1:8000/api/students/${userData.id}/mental-health/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ risk_level: risk })
        }).catch(() => {});
      }
    } catch (e) {
      // noop
    }
    setShowResults(true);
  };

  // Navigate to next question
  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateRisk();
    }
  };

  // Navigate to previous question
  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  // Get result recommendation
  const getRecommendation = () => {
    if (riskLevel === "LOW") {
      return {
        title: "✅ You're Doing Well!",
        message:
          "Based on your responses, your mental health appears to be in good shape. Continue maintaining healthy habits and reach out if you need support.",
        recommendations: [
          "Continue current healthy routines",
          "Maintain regular sleep schedule",
          "Stay connected with friends and family",
          "Take time for activities you enjoy",
          "Don't hesitate to reach out if things change",
        ],
        color: "#4caf50",
        bgColor: "rgba(76, 175, 80, 0.1)",
        icon: CheckCircle,
      };
    } else {
      return {
        title: "⚠️ Additional Support Recommended",
        message:
          "Your responses suggest you may benefit from additional mental health support. Consider reaching out to our mentors or counseling services.",
        recommendations: [
          "Connect with a mentor for guidance and support",
          "Consider speaking with a school/university counselor",
          "Try stress-management techniques (meditation, exercise)",
          "Maintain regular contact with friends and family",
          "Schedule regular check-ins with your mentor",
        ],
        color: "#ff9800",
        bgColor: "rgba(255, 152, 0, 0.1)",
        icon: WarningAmber,
      };
    }
  };

  // Generate PDF Report
  const generatePDFReport = () => {
    const doc = new jsPDF();
    const result = getRecommendation();
    const currentDate = new Date().toLocaleDateString('en-US', { 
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
    const riskColor = riskLevel === 'LOW' ? [76, 175, 80] : [255, 152, 0];
    doc.setFillColor(...riskColor);
    doc.roundedRect(20, 70, 170, 15, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(`Risk Level: ${riskLevel}`, 105, 79, { align: 'center' });

    // Result Summary
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Assessment Summary', 20, 100);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    
    const normalCount = Object.values(responses).filter((r) => r.answer === "normal").length;
    const concernCount = Object.values(responses).filter((r) => r.answer !== "normal").length;
    
    doc.text(`Normal Responses: ${normalCount} out of ${questions.length}`, 20, 110);
    doc.text(`Areas of Concern: ${concernCount} out of ${questions.length}`, 20, 117);

    // Key Findings
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Key Findings', 20, 135);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    const messageLines = doc.splitTextToSize(result.message, 170);
    doc.text(messageLines, 20, 145);

    // Recommendations
    let yPos = 145 + (messageLines.length * 7) + 10;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Recommendations', 20, yPos);
    yPos += 10;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);

    result.recommendations.forEach((rec, idx) => {
      const recLines = doc.splitTextToSize(`${idx + 1}. ${rec}`, 165);
      doc.text(recLines, 25, yPos);
      yPos += recLines.length * 6 + 3;
      
      // Add new page if needed
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
    });

    // Footer
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }
    yPos = 280;
    doc.setFillColor(240, 240, 240);
    doc.rect(0, yPos - 10, 210, 20, 'F');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('This report is confidential and for informational purposes only.', 105, yPos, { align: 'center' });
    doc.text('Please consult with a qualified mental health professional for personalized advice.', 105, yPos + 5, { align: 'center' });

    // Save PDF
    doc.save(`Mental_Health_Report_${userName}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f5f7fa 0%, #e8f0f2 50%, #fef9f3 100%)",
        }}
      >
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (showResults) {
    const result = getRecommendation();
    const ResultIcon = result.icon;

    return (
      <Box
        sx={{
          minHeight: "100vh",
          width: "100vw",
          margin: 0,
          padding: 0,
          background: "linear-gradient(135deg, #f5f7fa 0%, #e8f0f2 50%, #fef9f3 100%)",
          py: 4,
          position: "relative",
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

        <Container maxWidth="md" sx={{ position: "relative", zIndex: 1 }}>
          {/* Header */}
          <Button
            startIcon={<Home />}
            onClick={() => navigate("/")}
            sx={{
              mb: 3,
              color: "#6b9e78",
              fontWeight: 600,
              "&:hover": {
                background: "rgba(107, 158, 120, 0.1)",
              },
            }}
          >
            Back to Home
          </Button>

          <Fade in={true} timeout={500}>
            <Box>
              {/* Info Alert */}
              <Alert 
                severity="success" 
                icon={<Download />}
                sx={{ 
                  mb: 3,
                  borderRadius: 2,
                  background: "rgba(107, 158, 120, 0.1)",
                  border: "1px solid rgba(107, 158, 120, 0.3)",
                  "& .MuiAlert-icon": {
                    color: "#6b9e78"
                  }
                }}
              >
                <Typography sx={{ fontWeight: 600, color: "#2d5a3d" }}>
                  Your assessment is complete! Download your personalized report below for your records.
                </Typography>
              </Alert>

              {/* Result Card */}
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  borderRadius: 3,
                  background: "rgba(255, 255, 255, 0.9)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(168, 213, 186, 0.2)",
                  boxShadow: "0 8px 32px rgba(107, 158, 120, 0.08)",
                  mb: 3,
                }}
              >
                {/* Risk Level Badge */}
                <Box sx={{ textAlign: "center", mb: 3 }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      margin: "0 auto",
                      mb: 2,
                      bgcolor: result.bgColor,
                      color: result.color,
                    }}
                  >
                    <ResultIcon sx={{ fontSize: 40 }} />
                  </Avatar>

                  <Chip
                    label={`Risk Level: ${riskLevel}`}
                    sx={{
                      height: "40px",
                      fontSize: "16px",
                      fontWeight: 700,
                      backgroundColor: result.bgColor,
                      color: result.color,
                      mb: 2,
                    }}
                  />

                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 800,
                      color: "#2d5a3d",
                      mb: 2,
                    }}
                  >
                    {result.title}
                  </Typography>

                  <Typography
                    variant="body1"
                    sx={{
                      color: "#5a6c7d",
                      fontSize: "16px",
                      lineHeight: 1.6,
                      mb: 3,
                    }}
                  >
                    {result.message}
                  </Typography>

                  {/* Score Breakdown */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                      gap: 2,
                      mb: 3,
                    }}
                  >
                    <Card
                      sx={{
                        p: 2,
                        textAlign: "center",
                        border: "1px solid rgba(76, 175, 80, 0.2)",
                        background: "rgba(76, 175, 80, 0.05)",
                      }}
                    >
                      <Typography variant="h6" sx={{ color: "#4caf50", fontWeight: 700 }}>
                        {Object.values(responses).filter((r) => r.answer === "normal").length}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#5a6c7d" }}>
                        Normal Responses
                      </Typography>
                    </Card>

                    <Card
                      sx={{
                        p: 2,
                        textAlign: "center",
                        border: "1px solid rgba(255, 152, 0, 0.2)",
                        background: "rgba(255, 152, 0, 0.05)",
                      }}
                    >
                      <Typography variant="h6" sx={{ color: "#ff9800", fontWeight: 700 }}>
                        {Object.values(responses).filter((r) => r.answer !== "normal").length}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#5a6c7d" }}>
                        Concern Areas
                      </Typography>
                    </Card>
                  </Box>
                </Box>

                {/* Recommendations */}
                <Box sx={{ mt: 4 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: "#2d5a3d",
                      mb: 2,
                    }}
                  >
                    💡 Recommendations:
                  </Typography>

                  <Box
                    component="ul"
                    sx={{
                      listStyle: "none",
                      p: 0,
                      m: 0,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.5,
                    }}
                  >
                    {result.recommendations.map((rec, idx) => (
                      <Box
                        component="li"
                        key={idx}
                        sx={{
                          display: "flex",
                          gap: 2,
                          p: 1.5,
                          borderRadius: 2,
                          background: "rgba(107, 158, 120, 0.05)",
                          border: "1px solid rgba(107, 158, 120, 0.1)",
                          alignItems: "center",
                        }}
                      >
                        <CheckCircle sx={{ color: "#6b9e78", flexShrink: 0 }} />
                        <Typography sx={{ color: "#5a6c7d", lineHeight: 1.6 }}>
                          {rec}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>

                {/* Action Buttons */}
                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    mt: 4,
                    flexDirection: { xs: "column", sm: "row" },
                  }}
                >
                  <Button
                    variant="contained"
                    startIcon={<Download />}
                    onClick={generatePDFReport}
                    sx={{
                      py: 1.5,
                      background: "linear-gradient(135deg, #6b9e78 0%, #87b5d6 100%)",
                      fontWeight: 600,
                      "&:hover": {
                        background:
                          "linear-gradient(135deg, #5a8566 0%, #6a9fbe 100%)",
                      },
                    }}
                    fullWidth
                  >
                    Download Report (PDF)
                  </Button>

                  <Button
                    variant="outlined"
                    onClick={() => {
                      setShowResults(false);
                      setCurrentQuestion(0);
                      setResponses({});
                      setRiskLevel(null);
                    }}
                    sx={{
                      py: 1.5,
                      fontWeight: 600,
                      borderColor: "#6b9e78",
                      color: "#6b9e78",
                      "&:hover": {
                        borderColor: "#5a8566",
                        background: "rgba(107, 158, 120, 0.05)",
                      },
                    }}
                    fullWidth
                  >
                    Retake Survey
                  </Button>

                  <Button
                    variant="outlined"
                    onClick={() => navigate("/")}
                    sx={{
                      py: 1.5,
                      fontWeight: 600,
                      borderColor: "#6b9e78",
                      color: "#6b9e78",
                      "&:hover": {
                        borderColor: "#5a8566",
                        background: "rgba(107, 158, 120, 0.05)",
                      },
                    }}
                    fullWidth
                  >
                    Return to Home
                  </Button>
                </Box>
              </Paper>
            </Box>
          </Fade>
        </Container>
      </Box>
    );
  }

  // Survey Questions Display
  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const isAnswered = currentQuestion in responses;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100vw",
        margin: 0,
        padding: 0,
        background: "linear-gradient(135deg, #f5f7fa 0%, #e8f0f2 50%, #fef9f3 100%)",
        py: 4,
        position: "relative",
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

      <Container maxWidth="md" sx={{ position: "relative", zIndex: 1 }}>
        {/* Header */}
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 2 }}>
            <Psychology sx={{ fontSize: 40, color: "#6b9e78" }} />
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                background: "linear-gradient(135deg, #2d5a3d 0%, #6b9e78 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Mental Health Check-In
            </Typography>
          </Box>
          <Typography sx={{ color: "#5a6c7d", fontSize: "16px" }}>
            Welcome, <strong>{userName}</strong>! Let's assess your well-being.
          </Typography>
        </Box>

        {/* Progress Bar */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 3,
            background: "rgba(255, 255, 255, 0.8)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(168, 213, 186, 0.2)",
            mb: 3,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography sx={{ fontWeight: 600, color: "#2d5a3d" }}>
              Question {currentQuestion + 1} of {questions.length}
            </Typography>
            <Typography sx={{ fontWeight: 600, color: "#6b9e78" }}>
              {Math.round(progress)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 8,
              borderRadius: 4,
              background: "rgba(107, 158, 120, 0.1)",
              "& .MuiLinearProgress-bar": {
                background: "linear-gradient(90deg, #6b9e78 0%, #87b5d6 100%)",
                borderRadius: 4,
              },
            }}
          />
        </Paper>

        {/* Question Card */}
        <Fade in={true} key={currentQuestion} timeout={500}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: 3,
              background: "rgba(255, 255, 255, 0.9)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(168, 213, 186, 0.2)",
              boxShadow: "0 8px 32px rgba(107, 158, 120, 0.08)",
            }}
          >
            {/* Question Text */}
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: "#2d5a3d",
                mb: 3,
                lineHeight: 1.6,
              }}
            >
              {question.question}
            </Typography>

            {/* Radio Options */}
            <RadioGroup
              value={responses[currentQuestion]?.answer || ""}
              onChange={handleResponseChange}
            >
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {question.options.map((option, idx) => (
                  <FormControlLabel
                    key={idx}
                    value={option.value}
                    control={
                      <Radio
                        sx={{
                          "&.Mui-checked": {
                            color: "#6b9e78",
                          },
                        }}
                      />
                    }
                    label={
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: 2,
                          background: "rgba(107, 158, 120, 0.05)",
                          border:
                            responses[currentQuestion]?.answer === option.value
                              ? "2px solid #6b9e78"
                              : "1px solid rgba(107, 158, 120, 0.1)",
                          width: "100%",
                          cursor: "pointer",
                          transition: "all 0.3s ease",
                          "&:hover": {
                            background: "rgba(107, 158, 120, 0.1)",
                          },
                        }}
                      >
                        <Typography sx={{ color: "#2d5a3d", fontWeight: 500 }}>
                          {option.label}
                        </Typography>
                      </Box>
                    }
                    sx={{ width: "100%", m: 0 }}
                  />
                ))}
              </Box>
            </RadioGroup>

            {/* Navigation Buttons */}
            <Box
              sx={{
                display: "flex",
                gap: 2,
                mt: 4,
                justifyContent: "space-between",
              }}
            >
              <Button
                onClick={handlePreviousQuestion}
                disabled={currentQuestion === 0}
                variant="outlined"
                sx={{
                  py: 1.2,
                  px: 3,
                  fontWeight: 600,
                  borderColor: "#6b9e78",
                  color: "#6b9e78",
                  "&:hover": {
                    borderColor: "#5a8566",
                    background: "rgba(107, 158, 120, 0.05)",
                  },
                  "&:disabled": {
                    borderColor: "#ccc",
                    color: "#ccc",
                  },
                }}
              >
                ← Previous
              </Button>

              <Button
                onClick={handleNextQuestion}
                disabled={!isAnswered}
                variant="contained"
                sx={{
                  py: 1.2,
                  px: 3,
                  background: isAnswered
                    ? "linear-gradient(135deg, #6b9e78 0%, #87b5d6 100%)"
                    : "#ccc",
                  fontWeight: 600,
                  "&:hover": {
                    background: isAnswered
                      ? "linear-gradient(135deg, #5a8566 0%, #6a9fbe 100%)"
                      : "#ccc",
                  },
                }}
              >
                {currentQuestion === questions.length - 1 ? "Submit Survey" : "Next →"}
              </Button>
            </Box>

            {!isAnswered && (
              <Alert severity="info" sx={{ mt: 2 }}>
                Please select an option to continue.
              </Alert>
            )}
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
}

export default MentalHealthSurvey;
