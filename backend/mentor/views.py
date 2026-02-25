from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from django.utils import timezone
from datetime import datetime, timedelta, time

from .models import User, Session, FollowUp, SessionRequest, MentalHealthAssessment
from .serializers import SessionSerializer, FollowUpSerializer, SessionRequestSerializer, MentalHealthAssessmentSerializer
from .models import User, Session, FollowUp, SessionRequest, MentalHealthAssessment
from .serializers import SessionSerializer, FollowUpSerializer, SessionRequestSerializer, MentalHealthAssessmentSerializer
from .utils import encode_user_id, decode_user_id, send_session_request_notification, send_session_request_status_update


class SignupView(APIView):
    def post(self, request):
        data = request.data

        if User.objects.filter(email=data['email']).exists():
            return Response(
                {"error": "Email already exists"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.create_user(
            email=data['email'],
            password=data['password'],
            username=data['username'],
            role=data['role'],
            department=data.get('department', ''),
            rollnumber=data.get('rollnumber', ''),
            is_active=True  # Ensure user is active immediately
        )

        return Response({
            "message": "User created successfully",
            "email": user.email,
            "role": user.role
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')

        user = authenticate(email=email, password=password)

        if not user:
            return Response(
                {"error": "Invalid credentials"},
                status=status.HTTP_401_UNAUTHORIZED
            )


        token, _ = Token.objects.get_or_create(user=user)

        return Response({
            "id": user.id,
            "email": user.email,
            "username": user.username,
            "role": user.role,
            "department": user.department,
            "phone": user.phone,
            "rollnumber": user.rollnumber,
            "profile_image": request.build_absolute_uri(user.profile_image.url) if user.profile_image else None,
            "token": token.key
        }, status=status.HTTP_200_OK)


class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            "id": user.id,
            "email": user.email,
            "username": user.username,
            "role": user.role,
            "department": user.department,
            "phone": user.phone,
            "phone": user.phone,
            "rollnumber": user.rollnumber,
            "profile_image": request.build_absolute_uri(user.profile_image.url) if user.profile_image else None
        }, status=status.HTTP_200_OK)

    def put(self, request):
        """Update user profile"""
        user = request.user
        data = request.data

        # Update allowed fields
        if "username" in data:
            user.username = data["username"]
        if "phone" in data:
            user.phone = data["phone"]
        if "department" in data:
            user.department = data["department"]
        if "rollnumber" in data and user.role == "student":
            user.rollnumber = data["rollnumber"]
        if "profile_image" in request.FILES:
            user.profile_image = request.FILES["profile_image"]

        # Email update is restricted (should validate ownership)
        # if "email" in data:
        #     user.email = data["email"]

        user.save()

        return Response({
            "id": user.id,
            "email": user.email,
            "username": user.username,
            "role": user.role,
            "department": user.department,
            "phone": user.phone,
            "rollnumber": user.rollnumber,
            "profile_image": request.build_absolute_uri(user.profile_image.url) if user.profile_image else None,
            "message": "Profile updated successfully"
        }, status=status.HTTP_200_OK)

    def patch(self, request):
        """Partial profile update"""
        user = request.user
        data = request.data

        # Update allowed fields
        if "username" in data:
            user.username = data["username"]
        if "phone" in data:
            user.phone = data["phone"]
        if "department" in data:
            user.department = data["department"]
        if "rollnumber" in data and user.role == "student":
            user.rollnumber = data["rollnumber"]
        if "profile_image" in request.FILES:
            user.profile_image = request.FILES["profile_image"]

        user.save()

        return Response({
            "id": user.id,
            "email": user.email,
            "username": user.username,
            "role": user.role,
            "department": user.department,
            "phone": user.phone,
            "rollnumber": user.rollnumber,
            "profile_image": request.build_absolute_uri(user.profile_image.url) if user.profile_image else None,
            "message": "Profile updated successfully"
        }, status=status.HTTP_200_OK)




class MentorDetail(APIView):
    permission_classes = [AllowAny]  # ✅ TEMPORARY: Remove auth requirement for testing

    def get(self, request, id):
        try:
            mentor = User.objects.get(id=id, role="mentor")
        except User.DoesNotExist:
            return Response(
                {"error": "Mentor not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            "id": mentor.id,
            "name": mentor.username,
            "designation": "Mentor",
            "department": mentor.department
        })


class MentorStudentsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, mentor_id):
        """Get all students assigned to a mentor"""
        try:
            mentor = User.objects.get(id=mentor_id, role="mentor")
            
            # Get students from sessions with this mentor
            student_ids = Session.objects.filter(mentor=mentor).values_list('student_id', flat=True).distinct()
            students = User.objects.filter(id__in=student_ids, role='student')
            
            # Get risk status from FollowUp count
            students_data = []
            for student in students:
                pending_followups = FollowUp.objects.filter(student=student, status='pending').count()
                students_data.append({
                    "id": student.id,
                    "name": student.username,
                    "email": student.email,
                    "roll": student.rollnumber,
                    "department": student.department,
                    "risk": pending_followups > 2  # Mark as risk if too many pending follow-ups
                })
            
            return Response({
                "students": students_data,
                "count": len(students_data)
            }, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response(
                {"error": "Mentor not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class StudentDashboardView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, email=None, student_id=None):
        """Get student dashboard data - sessions and follow-ups"""
        try:
            # Get student by email or ID
            if email:
                student = User.objects.get(email=email, role='student')
            elif student_id:
                student = User.objects.get(id=student_id, role='student')
            else:
                return Response(
                    {"error": "email or student_id required"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Get all sessions where this student is a participant
            sessions = Session.objects.filter(student=student).order_by('-date')

            # Resolve assigned mentor (latest session, fallback to latest request)
            assigned_mentor = None
            latest_session = sessions.first()
            if latest_session and latest_session.mentor:
                assigned_mentor = latest_session.mentor
            else:
                latest_request = SessionRequest.objects.filter(
                    student=student,
                    status__in=['accepted', 'pending']
                ).order_by('-created_at').first()
                if latest_request and latest_request.mentor:
                    assigned_mentor = latest_request.mentor
            
            # Get all follow-ups for this student
            followups = FollowUp.objects.filter(student=student).order_by('due_date')
            
            # Format session data
            sessions_data = []
            for session in sessions:
                sessions_data.append({
                    "id": session.id,
                    "title": f"Session with {session.mentor.username}",
                    "date": session.date.isoformat(),
                    "description": session.notes,
                    "mentor_name": session.mentor.username,
                    "mentor_id": session.mentor.id,
                    "duration_minutes": session.duration_minutes,
                    "next_session_date": session.next_session_date.isoformat() if session.next_session_date else None
                })
            
            # Format follow-up data with all details
            followup_data = []
            for followup in followups:
                followup_data.append({
                    "id": followup.id,
                    "description": followup.description,
                    "due_date": followup.due_date.isoformat() if followup.due_date else None,
                    "status": followup.status,
                    "created_at": followup.created_at.isoformat() if followup.created_at else None
                })
            
            # Calculate follow-up based metrics
            pending_count = followups.filter(status='pending').count()
            completed_count = followups.filter(status='completed').count()

            # Prefer latest survey-based risk if available
            latest_assessment = MentalHealthAssessment.objects.filter(student=student).order_by('-created_at').first()
            if latest_assessment:
                risk_level = {
                    'LOW': 'Low Risk',
                    'MEDIUM': 'Medium Risk',
                    'HIGH': 'High Risk'
                }.get(latest_assessment.risk_level, 'Low Risk')
            else:
                # Fallback to follow-up derived risk
                if pending_count > 3:
                    risk_level = "High Risk"
                elif pending_count > 1:
                    risk_level = "Medium Risk"
                else:
                    risk_level = "Low Risk"

            return Response({
                "student": {
                    "id": student.id,
                    "name": student.username,
                    "email": student.email,
                    "rollnumber": student.rollnumber,
                    "department": student.department,
                    "phone": student.phone,
                    "risk_level": risk_level,
                    "mentor_id": assigned_mentor.id if assigned_mentor else None,
                    "mentor_name": assigned_mentor.username if assigned_mentor else None,
                    "mentor_email": assigned_mentor.email if assigned_mentor else None,
                    "mentor_department": assigned_mentor.department if assigned_mentor else None
                },
                "sessions": sessions_data,
                "action_items": followup_data,
                "progress_notes": f"You have {pending_count} pending action items and {completed_count} completed items.",
                "stats": {
                    "total_sessions": len(sessions_data),
                    "pending_followups": pending_count,
                    "completed_followups": completed_count,
                    "total_followups": len(followup_data)
                },
                "analytics": {
                    "followup_status_breakdown": {
                        "pending": pending_count,
                        "completed": completed_count,
                        "completion_rate": round((completed_count / len(followup_data) * 100) if len(followup_data) > 0 else 0, 2)
                    },
                    "session_metrics": {
                        "total_sessions": len(sessions_data),
                        "average_duration": round(sum([s.duration_minutes for s in sessions]) / len(sessions), 1) if sessions else 0
                    },
                    "risk_indicators": {
                        "risk_level": risk_level,
                        "pending_count": pending_count,
                        "days_since_last_followup": (followups.latest('created_at').created_at - followups.latest('created_at').created_at).days if followups.exists() else 0
                    }
                }
            }, status=status.HTTP_200_OK)

        except User.DoesNotExist:
            return Response(
                {"error": "Student not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class MentorDashboardView(APIView):
    permission_classes = [AllowAny]  # ✅ TEMPORARY: Remove auth requirement for testing

    def get(self, request):
        # For now, just return success
        return Response({
            "message": "Dashboard endpoint working",
            "mentor": {
                "id": 1,
                "username": "Test Mentor",
                "email": "mentor@test.com",
                "department": "Computer Science",
            },
            "stats": {
                "total_students": 0,
                "pending_requests": 0,
                "completed_sessions": 0,
            }
        }, status=status.HTTP_200_OK)


class AdminView(APIView):
    permission_classes = [AllowAny]  # ✅ Allow access for now

    def get(self, request, id=None):
        # Get admin dashboard data with analytics
        try:
            # Get all users
            all_users = User.objects.all()
            students = [
                {
                    "id": u.id,
                    "name": u.username,
                    "email": u.email,
                    "rollnumber": u.rollnumber,
                    "department": u.department,
                    "role": u.role
                }
                for u in all_users.filter(role='student')
            ]
            mentors = [
                {
                    "id": u.id,
                    "name": u.username,
                    "email": u.email,
                    "department": u.department,
                    "role": u.role
                }
                for u in all_users.filter(role='mentor')
            ]

            analytics = {
                "totalStudents": all_users.filter(role='student').count(),
                "totalMentors": all_users.filter(role='mentor').count(),
                "totalSessions": Session.objects.count(),
                "completedSessions": FollowUp.objects.filter(status='completed').count(),
                "pendingFollowUps": FollowUp.objects.filter(status='pending').count(),
                "riskStudents": FollowUp.objects.filter(status='pending').count(),
                "activeSessions": Session.objects.count()
            }

            return Response({
                "message": "Admin dashboard data",
                "students": students,
                "mentors": mentors,
                "analytics": analytics
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def delete(self, request):
        # Delete a user
        try:
            user_id = request.data.get('user_id')
            if not user_id:
                return Response(
                    {"error": "user_id is required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            target_user = User.objects.get(id=user_id)
            target_user.delete()
            
            return Response(
                {"message": f"User {user_id} deleted successfully"},
                status=status.HTTP_200_OK
            )
        except User.DoesNotExist:
            return Response(
                {"error": "User not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class SessionListCreate(APIView):
    permission_classes = [AllowAny]

    def get(self, request, mentor_id=None):
        try:
            if mentor_id:
                sessions = Session.objects.filter(mentor__id=mentor_id).order_by('-date')
            else:
                sessions = Session.objects.all().order_by('-date')

            serializer = SessionSerializer(sessions, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def post(self, request, mentor_id=None):
        try:
            data = request.data.copy()
            # allow passing mentor in URL
            if mentor_id:
                data['mentor'] = mentor_id

            serializer = SessionSerializer(data=data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class SessionDetail(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            session = Session.objects.get(id=pk)
            serializer = SessionSerializer(session)
            return Response(serializer.data)
        except Session.DoesNotExist:
            return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)

    def patch(self, request, pk):
        try:
            session = Session.objects.get(id=pk)
            serializer = SessionSerializer(session, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_200_OK)
            return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        except Session.DoesNotExist:
            return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, pk):
        try:
            session = Session.objects.get(id=pk)
            session.delete()
            return Response({'message': 'Session deleted successfully'}, status=status.HTTP_200_OK)
        except Session.DoesNotExist:
            return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)


class FollowUpListCreate(APIView):
    permission_classes = [AllowAny]

    def get(self, request, student_id=None):
        try:
            if student_id:
                followups = FollowUp.objects.filter(student__id=student_id).order_by('due_date')
            else:
                followups = FollowUp.objects.all().order_by('due_date')
            serializer = FollowUpSerializer(followups, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def post(self, request, student_id=None):
        try:
            data = request.data.copy()
            if student_id:
                data['student'] = student_id
            
            # Make session optional - if not provided, create followup without session
            if 'session' not in data or data['session'] == '':
                data.pop('session', None)

            serializer = FollowUpSerializer(data=data)
            if serializer.is_valid():
                # Save without session if not provided
                followup = serializer.save()
                return Response(FollowUpSerializer(followup).data, status=status.HTTP_201_CREATED)
            return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class FollowUpDetail(APIView):
    permission_classes = [AllowAny]

    def patch(self, request, pk):
        try:
            followup = FollowUp.objects.get(id=pk)
            serializer = FollowUpSerializer(followup, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        except FollowUp.DoesNotExist:
            return Response({'error': 'FollowUp not found'}, status=status.HTTP_404_NOT_FOUND)


class FollowUpReminderView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        try:
            followup = FollowUp.objects.get(id=pk)
            followup.last_reminded_at = timezone.now()
            followup.reminder_count = (followup.reminder_count or 0) + 1
            followup.save(update_fields=['last_reminded_at', 'reminder_count'])
            return Response(FollowUpSerializer(followup).data, status=status.HTTP_200_OK)
        except FollowUp.DoesNotExist:
            return Response({'error': 'FollowUp not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)








class ScheduleSessionView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, mentor_id=None):
        try:
            data = request.data.copy()
            if mentor_id:
                data['mentor'] = mentor_id
            serializer = SessionSerializer(data=data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)





class MentalHealthAssessmentListCreate(APIView):
    permission_classes = [AllowAny]

    def get(self, request, student_id=None, mentor_id=None):
        try:
            qs = MentalHealthAssessment.objects.all().order_by('-created_at')
            if student_id:
                qs = qs.filter(student__id=student_id)
            if mentor_id:
                # Limit to students assigned to mentor via sessions
                student_ids = Session.objects.filter(mentor__id=mentor_id).values_list('student_id', flat=True).distinct()
                qs = qs.filter(student__id__in=student_ids)
            serializer = MentalHealthAssessmentSerializer(qs, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def post(self, request, student_id=None):
        try:
            data = request.data.copy()
            if student_id:
                data['student'] = student_id
            serializer = MentalHealthAssessmentSerializer(data=data)
            if serializer.is_valid():
                obj = serializer.save()
                return Response(MentalHealthAssessmentSerializer(obj).data, status=status.HTTP_201_CREATED)
            return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class SessionRequestListCreate(APIView):
    permission_classes = [AllowAny]

    def get(self, request, mentor_id=None, student_id=None):
        try:
            qs = SessionRequest.objects.all().order_by('-created_at')
            if mentor_id:
                qs = qs.filter(mentor__id=mentor_id)
            if student_id:
                qs = qs.filter(student__id=student_id)
            serializer = SessionRequestSerializer(qs, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def post(self, request, mentor_id=None, student_id=None):
        try:
            data = request.data.copy()

            # Allow passing mentor/student ids via URL
            if mentor_id:
                data['mentor'] = mentor_id
            if student_id:
                data['student'] = student_id

            # If mentor not specified, infer from student's latest session
            if not data.get('mentor') and data.get('student'):
                latest_session = Session.objects.filter(student__id=data['student']).order_by('-date').first()
                if latest_session:
                    data['mentor'] = latest_session.mentor.id

            serializer = SessionRequestSerializer(data=data)
            if serializer.is_valid():
                # Create the session request
                obj = serializer.save()
                
                # Send notification to mentor
                send_session_request_notification(obj.mentor, obj.student, obj)
                
                return Response({
                    'message': 'Session request created successfully.',
                    'verification_required': False,
                    **SessionRequestSerializer(obj).data
                }, status=status.HTTP_201_CREATED)
            return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class SessionRequestDetail(APIView):
    permission_classes = [AllowAny]

    def patch(self, request, pk):
        try:
            req = SessionRequest.objects.get(id=pk)
            new_status = request.data.get('status')
            # Update fields
            serializer = SessionRequestSerializer(req, data=request.data, partial=True)
            if serializer.is_valid():
                updated_req = serializer.save()

                # If accepted, create or update Session with accepted status
                if new_status == 'accepted':
                    # Create a session if not already created
                    session, created = Session.objects.get_or_create(
                        mentor=updated_req.mentor,
                        student=updated_req.student,
                        date=updated_req.preferred_date or timezone.now(),
                        defaults={
                            'duration_minutes': updated_req.duration_minutes,
                            'notes': updated_req.notes or '',
                            'status': 'accepted'
                        }
                    )
                    # If session was created or exists, update its status to accepted
                    if not created or session.status != 'accepted':
                        session.status = 'accepted'
                        session.save(update_fields=['status'])
                elif new_status == 'dismissed':
                    # Update any related session to dismissed status
                    Session.objects.filter(
                        mentor=updated_req.mentor,
                        student=updated_req.student,
                        date=updated_req.preferred_date or timezone.now()
                    ).update(status='dismissed')
                
                # Notify student about status update
                send_session_request_status_update(updated_req)
                    
                # Return the updated request with fresh data from database
                updated_req = SessionRequest.objects.get(id=pk)
                return Response(SessionRequestSerializer(updated_req).data, status=status.HTTP_200_OK)
            return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        except SessionRequest.DoesNotExist:
            return Response({'error': 'SessionRequest not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)