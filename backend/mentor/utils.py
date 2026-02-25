"""
Utility functions for mentorship platform
"""
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import EmailMessage
from django.conf import settings
from .models import User


def encode_user_id(user_id):
    """
    Encode user ID for URL safety
    """
    return urlsafe_base64_encode(force_bytes(user_id))


def decode_user_id(uidb64):
    """
    Decode user ID from URL-safe base64
    """
    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        return uid
    except (TypeError, ValueError, OverflowError):
        return None


def send_session_request_notification(mentor, student, session_request):
    """
    Send notification to mentor about new session request
    """
    subject = f'New Session Request from {student.username}'
    
    preferred_date = session_request.preferred_date.strftime('%B %d, %Y at %I:%M %p') if session_request.preferred_date else 'Not specified'
    
    message = f"""
    Hi {mentor.username},
    
    You have received a new session request from {student.username}.
    
    Details:
    - Student: {student.username} ({student.email})
    - Department: {student.department}
    - Preferred Date: {preferred_date}
    - Duration: {session_request.duration_minutes} minutes
    - Notes: {session_request.notes or 'No additional notes'}
    
    Please log in to your dashboard to accept or dismiss this request.
    
    Best regards,
    Student Mentorship Platform
    """
    
    try:
        email = EmailMessage(
            subject=subject,
            body=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[mentor.email],
        )
        email.send(fail_silently=False)
        return True
    except Exception as e:
        print(f"Error sending notification email: {e}")
        return False


def send_session_request_status_update(session_request):
    """
    Send notification to student about their session request status (Accepted/Dismissed)
    """
    student = session_request.student
    mentor = session_request.mentor
    status = session_request.status.capitalize()
    
    subject = f'Session Request {status} - Student Mentorship Platform'
    
    preferred_date = session_request.preferred_date.strftime('%B %d, %Y at %I:%M %p') if session_request.preferred_date else 'Not specified'
    
    message = f"""
    Hi {student.username},
    
    Your session request with {mentor.username} has been {session_request.status}.
    
    Details:
    - Mentor: {mentor.username}
    - Requested Date: {preferred_date}
    - Status: {status}
    
    {"You can view the session details in your dashboard." if session_request.status == 'accepted' else "If you wish to schedule another session, please submit a new request."}
    
    Best regards,
    Student Mentorship Team
    """
    
    try:
        email = EmailMessage(
            subject=subject,
            body=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[student.email],
        )
        email.send(fail_silently=False)
        return True
    except Exception as e:
        print(f"Error sending status update email to student: {e}")
        return False
