import django_filters
from .models import Company, Contact


class CompanyFilter(django_filters.FilterSet):
    name = django_filters.CharFilter(lookup_expr='icontains')
    industry = django_filters.CharFilter(lookup_expr='icontains')
    country = django_filters.CharFilter(lookup_expr='icontains')

    class Meta:
        model = Company
        fields = ['name', 'industry', 'country']


class ContactFilter(django_filters.FilterSet):
    full_name = django_filters.CharFilter(lookup_expr='icontains')
    email = django_filters.CharFilter(lookup_expr='icontains')
    role = django_filters.CharFilter(lookup_expr='icontains')
    company = django_filters.UUIDFilter(field_name='company__id')

    class Meta:
        model = Contact
        fields = ['full_name', 'email', 'role', 'company']