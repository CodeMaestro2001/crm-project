from rest_framework import serializers
from .models import Company, Contact


class CompanySerializer(serializers.ModelSerializer):
    contacts_count = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = [
            'id', 'name', 'industry', 'country',
            'logo', 'contacts_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_contacts_count(self, obj):
        return obj.contacts.filter(is_deleted=False).count()


class CompanyCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = ['id', 'name', 'industry', 'country', 'logo']
        read_only_fields = ['id']

    def validate_name(self, value):
        if not value.strip():
            raise serializers.ValidationError('Company name cannot be blank.')
        return value


class ContactSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source='company.name', read_only=True)

    class Meta:
        model = Contact
        fields = [
            'id', 'full_name', 'email', 'phone',
            'role', 'company', 'company_name', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_email(self, value):
        request = self.context.get('request')
        company_id = self.initial_data.get('company')
        instance = self.instance

        qs = Contact.objects.filter(
            company_id=company_id,
            email=value,
            is_deleted=False
        )
        if instance:
            qs = qs.exclude(pk=instance.pk)

        if qs.exists():
            raise serializers.ValidationError(
                'A contact with this email already exists in this company.'
            )
        return value