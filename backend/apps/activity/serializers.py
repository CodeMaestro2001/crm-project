from rest_framework import serializers
from .models import ActivityLog


class ActivityLogSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = ActivityLog
        fields = [
            'id', 'action', 'model_name', 'object_id',
            'object_repr', 'user_email', 'user_name', 'timestamp'
        ]
        read_only_fields = fields