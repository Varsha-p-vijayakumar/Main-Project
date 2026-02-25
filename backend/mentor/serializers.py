from rest_framework import serializers
from .models import User

from .models import Session, FollowUp, SessionRequest, MentalHealthAssessment

class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'confirm_password',
            'phone',
            'department',
            'rollnumber',
            'role',
            'profile_image'
        ]

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError("Passwords do not match")
        return data

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        user = User.objects.create_user(**validated_data)
        return user


class FollowUpSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    student_email = serializers.SerializerMethodField()
    
    class Meta:
        model = FollowUp
        fields = ['id', 'session', 'student', 'student_name', 'student_email', 'description', 'due_date', 'status', 'last_reminded_at', 'reminder_count', 'created_at']
        extra_kwargs = {
            'session': {'required': False, 'allow_null': True}
        }
    
    def get_student_name(self, obj):
        """Get the student's name"""
        return obj.student.username if obj.student else 'Unknown Student'
    
    def get_student_email(self, obj):
        """Get the student's email"""
        return obj.student.email if obj.student else None


class SessionSerializer(serializers.ModelSerializer):
    followups = FollowUpSerializer(many=True, read_only=True)
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Session
        fields = ['id', 'mentor', 'student', 'student_name', 'date', 'duration_minutes', 'notes', 'next_session_date', 'status', 'created_at', 'followups']

    def get_student_name(self, obj):
        """Get the student's name"""
        return obj.student.username if obj.student else 'Unknown Student'


class SessionRequestSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    mentor_name = serializers.SerializerMethodField()

    class Meta:
        model = SessionRequest
        fields = [
            'id', 'student', 'student_name', 'mentor', 'mentor_name',
            'preferred_date', 'duration_minutes', 'notes', 'status',
            'created_at', 'responded_at'
        ]

    def get_student_name(self, obj):
        return obj.student.username if obj.student else None

    def get_mentor_name(self, obj):
        return obj.mentor.username if obj.mentor else None


class MentalHealthAssessmentSerializer(serializers.ModelSerializer):
    student_email = serializers.SerializerMethodField()

    class Meta:
        model = MentalHealthAssessment
        fields = ['id', 'student', 'student_email', 'risk_level', 'score', 'created_at']

    def get_student_email(self, obj):
        return obj.student.email if obj.student else None

