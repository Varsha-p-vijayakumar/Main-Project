from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = (
        ('student', 'Student'),
        ('mentor', 'Mentor'),
        ('admin', 'Admin'),
    )

    # 🔑 Make email unique
    email = models.EmailField(unique=True)

    role = models.CharField(max_length=10, choices=ROLE_CHOICES)
    phone = models.CharField(max_length=15)
    department = models.CharField(max_length=100)
    profile_image = models.ImageField(upload_to='profile_images/', blank=True, null=True)
    rollnumber = models.CharField(max_length=50, blank=True, null=True)

    USERNAME_FIELD = 'email'

    # ❗ REQUIRED_FIELDS must NOT include email
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email


class Session(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('dismissed', 'Dismissed'),
        ('completed', 'Completed'),
    )
    
    mentor = models.ForeignKey(User, related_name='sessions_by_mentor', on_delete=models.CASCADE)
    student = models.ForeignKey(User, related_name='sessions_by_student', on_delete=models.CASCADE)
    date = models.DateTimeField()
    duration_minutes = models.PositiveIntegerField(default=0)
    notes = models.TextField(blank=True)
    next_session_date = models.DateTimeField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='completed')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Session {self.id} - {self.mentor.email} with {self.student.email}"


class FollowUp(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('completed', 'Completed'),
    )

    session = models.ForeignKey(Session, related_name='followups', on_delete=models.CASCADE, blank=True, null=True)
    student = models.ForeignKey(User, related_name='followups', on_delete=models.CASCADE)
    description = models.TextField()
    due_date = models.DateTimeField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    last_reminded_at = models.DateTimeField(blank=True, null=True)
    reminder_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"FollowUp {self.id} for {self.student.email} ({self.status})"


class SessionRequest(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('dismissed', 'Dismissed'),
    )

    student = models.ForeignKey(User, related_name='session_requests_by_student', on_delete=models.CASCADE)
    mentor = models.ForeignKey(User, related_name='session_requests_by_mentor', on_delete=models.CASCADE)
    preferred_date = models.DateTimeField(blank=True, null=True)
    duration_minutes = models.PositiveIntegerField(default=30)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    responded_at = models.DateTimeField(blank=True, null=True)

    def __str__(self):
        return f"SessionRequest {self.id} - {self.student.email} -> {self.mentor.email} ({self.status})"


class MentalHealthAssessment(models.Model):
    RISK_CHOICES = (
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
    )

    student = models.ForeignKey(User, related_name='mental_health_assessments', on_delete=models.CASCADE)
    risk_level = models.CharField(max_length=10, choices=RISK_CHOICES)
    score = models.IntegerField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"MentalHealthAssessment {self.id} for {self.student.email} ({self.risk_level})"

