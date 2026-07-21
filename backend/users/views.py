from rest_framework import status, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.models import Group

from .serializers import (
    UserSerializer, UserCreateSerializer, LoginSerializer,
    RoleAssignSerializer, PermissionsSerializer
)
from .permissions import IsAdmin

User = get_user_model()


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = authenticate(
            username=serializer.validated_data['username'],
            password=serializer.validated_data['password']
        )

        if user is None:
            return Response(
                {'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_active:
            return Response(
                {'error': 'Account is disabled'},
                status=status.HTTP_403_FORBIDDEN
            )

        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': UserSerializer(user).data
        }, status=status.HTTP_200_OK)


class UserListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdmin]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return UserCreateSerializer
        return UserSerializer

    def get_queryset(self):
        return User.objects.all().order_by('-date_joined')


class UserDeleteView(generics.DestroyAPIView):
    permission_classes = [IsAdmin]
    queryset = User.objects.all()
    lookup_field = 'pk'


class RoleAssignView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request):
        serializer = RoleAssignSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = User.objects.get(pk=serializer.validated_data['user_id'])
        group = Group.objects.get(name=serializer.validated_data['group_name'])

        user.groups.clear()
        user.groups.add(group)

        return Response(
            {'message': f'Role {group.name} assigned to {user.username}'},
            status=status.HTTP_200_OK
        )


class RoleListView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        groups = Group.objects.all()
        data = []
        for group in groups:
            data.append({
                'id': group.id,
                'name': group.name,
                'user_count': group.user_set.count()
            })
        return Response(data, status=status.HTTP_200_OK)


class MyPermissionsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        groups = list(user.groups.values_list('name', flat=True))
        permissions = list(
            user.get_all_permissions()
        )

        return Response({
            'username': user.username,
            'groups': groups,
            'permissions': permissions
        }, status=status.HTTP_200_OK)
