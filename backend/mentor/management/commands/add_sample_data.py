from django.core.management.base import BaseCommand
from mentor.models import User, Session, FollowUp
from datetime import datetime, timedelta
from django.utils import timezone


class Command(BaseCommand):
    help = 'Add sample students, mentor, and sessions for testing'

    def handle(self, *args, **options):
        # Create a mentor
        mentor_email = 'mentor@example.com'
        if not User.objects.filter(email=mentor_email).exists():
            mentor = User.objects.create_user(
                email=mentor_email,
                username='Dr. James Wilson',
                password='mentor123',
                role='mentor',
                phone='9876543210',
                department='Computer Science'
            )
            self.stdout.write(self.style.SUCCESS(f'Created mentor: {mentor.email}'))
        else:
            mentor = User.objects.get(email=mentor_email)
            self.stdout.write(self.style.WARNING(f'Mentor already exists: {mentor.email}'))

        # Create sample students
        students_data = [
            {
                'email': 'student1@example.com',
                'username': 'Raj Kumar',
                'rollnumber': 'CSE001',
                'phone': '9123456789',
                'risk': False
            },
            {
                'email': 'student2@example.com',
                'username': 'Priya Sharma',
                'rollnumber': 'CSE002',
                'phone': '9223456789',
                'risk': True
            },
            {
                'email': 'student3@example.com',
                'username': 'Arun Singh',
                'rollnumber': 'CSE003',
                'phone': '9323456789',
                'risk': False
            },
            {
                'email': 'student4@example.com',
                'username': 'Neha Patel',
                'rollnumber': 'CSE004',
                'phone': '9423456789',
                'risk': True
            },
        ]

        students = []
        for student_data in students_data:
            if not User.objects.filter(email=student_data['email']).exists():
                student = User.objects.create_user(
                    email=student_data['email'],
                    username=student_data['username'],
                    password='student123',
                    role='student',
                    phone=student_data['phone'],
                    department='Computer Science',
                    rollnumber=student_data['rollnumber']
                )
                students.append(student)
                self.stdout.write(self.style.SUCCESS(f'Created student: {student.email}'))
            else:
                student = User.objects.get(email=student_data['email'])
                students.append(student)
                self.stdout.write(self.style.WARNING(f'Student already exists: {student.email}'))

        # Create sample sessions
        now = timezone.now()
        
        session_dates = [
            now - timedelta(days=7),
            now - timedelta(days=4),
            now - timedelta(days=1),
            now + timedelta(days=3),
        ]

        for i, session_date in enumerate(session_dates):
            session_key = f"{mentor.id}_{students[i % len(students)].id}_{session_date.isoformat()}"
            if not Session.objects.filter(
                mentor=mentor,
                student=students[i % len(students)],
                date=session_date
            ).exists():
                session = Session.objects.create(
                    mentor=mentor,
                    student=students[i % len(students)],
                    date=session_date,
                    duration_minutes=45,
                    notes=f'Session {i+1}: Discussed academic progress and career goals',
                    next_session_date=session_date + timedelta(days=7)
                )
                self.stdout.write(self.style.SUCCESS(f'Created session: {session.id}'))
                
                # Create follow-ups for past sessions
                if session_date < now:
                    followup = FollowUp.objects.create(
                        session=session,
                        student=students[i % len(students)],
                        description=f'Complete assignment on topic {i+1}',
                        due_date=session_date + timedelta(days=3),
                        status='pending' if i % 2 == 0 else 'completed'
                    )
                    self.stdout.write(self.style.SUCCESS(f'Created follow-up: {followup.id}'))

        self.stdout.write(self.style.SUCCESS('Sample data added successfully!'))
