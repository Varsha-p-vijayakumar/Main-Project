from django.urls import path
from .views import (
    SignupView,
    LoginView,
    UserProfileView,
    MentorDetail,
    MentorStudentsView,
    StudentDashboardView,
    MentorDashboardView,
    AdminView,
    SessionListCreate,
    SessionDetail,
    FollowUpListCreate,
    FollowUpDetail,
    FollowUpReminderView,
    ScheduleSessionView,
    SessionRequestListCreate,
    SessionRequestDetail,
    MentalHealthAssessmentListCreate,
)

urlpatterns = [
    path('signup/', SignupView.as_view(), name='signup'),
    path('login/', LoginView.as_view(), name='login'),
    path('profile/', UserProfileView.as_view(), name='user-profile'),
    path('mentor/<int:id>/', MentorDetail.as_view(), name='mentor-detail'),
    path('mentor/<int:mentor_id>/students/', MentorStudentsView.as_view(), name='mentor-students'),
    path('student/<str:email>/', StudentDashboardView.as_view(), name='student-dashboard-email'),
    path('student/<int:student_id>/', StudentDashboardView.as_view(), name='student-dashboard-id'),
    path('mentor-dashboard/', MentorDashboardView.as_view(), name='mentor-dashboard'),
    path('admin/', AdminView.as_view(), name='admin'),
    path('admin/<int:id>/', AdminView.as_view(), name='admin-detail'),
    path('admin/dashboard/', AdminView.as_view(), name='admin-dashboard'),
    path('admins/', AdminView.as_view(), name='admins'),
    path('admins/<int:id>/', AdminView.as_view(), name='admins-detail'),
    path('admins/dashboard/', AdminView.as_view(), name='admins-dashboard'),
    # Sessions & Follow-ups
    path('mentor/<int:mentor_id>/sessions/', SessionListCreate.as_view(), name='mentor-sessions'),
    path('sessions/<int:pk>/', SessionDetail.as_view(), name='session-detail'),
    path('mentor/<int:mentor_id>/schedule-session/', ScheduleSessionView.as_view(), name='schedule-session'),
    path('students/<int:student_id>/followups/', FollowUpListCreate.as_view(), name='student-followups'),
    path('followups/', FollowUpListCreate.as_view(), name='followups-create'),  # Create followups without student_id
    path('followups/<int:pk>/', FollowUpDetail.as_view(), name='followup-detail'),
    path('followups/<int:pk>/send-reminder/', FollowUpReminderView.as_view(), name='followup-send-reminder'),

    # Session Requests
    path('mentor/<int:mentor_id>/session-requests/', SessionRequestListCreate.as_view(), name='mentor-session-requests'),
    path('students/<int:student_id>/session-requests/', SessionRequestListCreate.as_view(), name='student-session-requests'),
    path('session-requests/', SessionRequestListCreate.as_view(), name='session-requests'),
    path('session-requests/<int:pk>/', SessionRequestDetail.as_view(), name='session-request-detail'),
    # Mental Health Assessments
    path('students/<int:student_id>/mental-health/', MentalHealthAssessmentListCreate.as_view(), name='student-mental-health'),
    path('mentor/<int:mentor_id>/mental-health/', MentalHealthAssessmentListCreate.as_view(), name='mentor-mental-health'),
]