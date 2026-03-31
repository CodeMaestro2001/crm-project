from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import Company, Contact
from .serializers import (
    CompanySerializer,
    CompanyCreateUpdateSerializer,
    ContactSerializer,
)
from .filters import CompanyFilter, ContactFilter
from apps.accounts.permissions import IsAdminRole, IsManagerOrAdmin
from apps.activity.signals import set_current_user


class CompanyViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = CompanyFilter
    search_fields = ['name', 'industry', 'country']
    ordering_fields = ['name', 'created_at']

    def get_queryset(self):
        return Company.objects.for_organization(
            self.request.user.organization
        )

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return CompanyCreateUpdateSerializer
        return CompanySerializer

    def get_permissions(self):
        if self.action == 'destroy':
            return [IsAuthenticated(), IsAdminRole()]
        if self.action in ['update', 'partial_update']:
            return [IsAuthenticated(), IsManagerOrAdmin()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        set_current_user(self.request.user)
        serializer.save(organization=self.request.user.organization)

    def perform_update(self, serializer):
        set_current_user(self.request.user)
        serializer.save()

    def destroy(self, request, *args, **kwargs):
        set_current_user(request.user)
        instance = self.get_object()
        instance.delete()
        return Response(
            {'detail': 'Company deleted successfully.'},
            status=status.HTTP_200_OK
        )

    @action(detail=False, methods=['get'], url_path='deleted')
    def deleted_list(self, request):
        qs = Company.objects.filter(
            organization=request.user.organization,
            is_deleted=True
        )
        serializer = CompanySerializer(qs, many=True)
        return Response(serializer.data)


class ContactViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = ContactSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = ContactFilter
    search_fields = ['full_name', 'email', 'role']
    ordering_fields = ['full_name', 'created_at']

    def get_queryset(self):
        return Contact.objects.for_organization(
            self.request.user.organization
        )

    def get_permissions(self):
        if self.action == 'destroy':
            return [IsAuthenticated(), IsAdminRole()]
        if self.action in ['update', 'partial_update']:
            return [IsAuthenticated(), IsManagerOrAdmin()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        set_current_user(self.request.user)
        serializer.save(organization=self.request.user.organization)

    def perform_update(self, serializer):
        set_current_user(self.request.user)
        serializer.save()

    def destroy(self, request, *args, **kwargs):
        set_current_user(request.user)
        instance = self.get_object()
        instance.delete()
        return Response(
            {'detail': 'Contact deleted successfully.'},
            status=status.HTTP_200_OK
        )

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
