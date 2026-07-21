from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group, Permission

User = get_user_model()


class Command(BaseCommand):
    help = 'Creates admin and user groups, and seeds default admin user'

    def handle(self, *args, **options):
        # Create User group
        user_group, _ = Group.objects.get_or_create(name='User')
        self.stdout.write(self.style.SUCCESS('Ensured "User" group exists'))

        # Create Admin group with user management permissions
        admin_group, _ = Group.objects.get_or_create(name='Admin')
        user_permissions = Permission.objects.filter(
            content_type__app_label='users'
        )
        admin_group.permissions.set(user_permissions)
        self.stdout.write(self.style.SUCCESS('Ensured "Admin" group exists with user permissions'))

        # Create admin user
        if not User.objects.filter(username='admin').exists():
            admin_user = User.objects.create_superuser(
                username='admin',
                email='admin@example.com',
                password='admin123',
                first_name='Admin',
                last_name='User',
                is_staff=True
            )
            admin_user.groups.add(admin_group)
            self.stdout.write(self.style.SUCCESS('Created admin user (admin / admin123)'))
        else:
            self.stdout.write(self.style.WARNING('Admin user already exists'))
