from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from apps.crm.models import Company, Contact
from .models import ActivityLog

_current_user = {}


def set_current_user(user):
    _current_user['user'] = user


def get_current_user():
    return _current_user.get('user')


def log_activity(sender, instance, action):
    user = get_current_user()
    if not user or not hasattr(instance, 'organization'):
        return

    ActivityLog.objects.create(
        organization=instance.organization,
        user=user,
        action=action,
        model_name=sender.__name__,
        object_id=str(instance.pk),
        object_repr=str(instance),
    )


@receiver(post_save, sender=Company)
def log_company_save(sender, instance, created, **kwargs):
    if instance.is_deleted:
        return
    action = 'CREATE' if created else 'UPDATE'
    log_activity(sender, instance, action)


@receiver(post_save, sender=Contact)
def log_contact_save(sender, instance, created, **kwargs):
    if instance.is_deleted:
        return
    action = 'CREATE' if created else 'UPDATE'
    log_activity(sender, instance, action)


@receiver(post_delete, sender=Company)
def log_company_delete(sender, instance, **kwargs):
    log_activity(sender, instance, 'DELETE')


@receiver(post_delete, sender=Contact)
def log_contact_delete(sender, instance, **kwargs):
    log_activity(sender, instance, 'DELETE')