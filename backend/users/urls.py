from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('auth/login/', views.LoginView.as_view(), name='login'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('users/', views.UserListCreateView.as_view(), name='user-list-create'),
    path('users/<int:pk>/', views.UserDeleteView.as_view(), name='user-delete'),
    path('roles/assign/', views.RoleAssignView.as_view(), name='role-assign'),
    path('roles/', views.RoleListView.as_view(), name='role-list'),
    path('me/permissions/', views.MyPermissionsView.as_view(), name='my-permissions'),
]
