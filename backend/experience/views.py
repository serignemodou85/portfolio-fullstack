# experience/views.py
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAdminUser, SAFE_METHODS
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.views.decorators.cache import cache_page
from django.conf import settings
from portfolio_backend.permissions import IsAdminOrReadOnly
from .models import Experience
from .serializers import ExperienceSerializer, ExperienceCreateUpdateSerializer

class ExperienceViewSet(viewsets.ModelViewSet):
    queryset = Experience.objects.all().order_by('-start_date')
    permission_classes = [IsAdminOrReadOnly]

    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['type', 'is_current', 'is_archived']

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not (user and user.is_authenticated and user.is_staff):
            qs = qs.filter(is_archived=False)
        return qs

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return ExperienceCreateUpdateSerializer
        return ExperienceSerializer

    def get_authenticators(self):
        if self.request.method in SAFE_METHODS:
            return []
        return super().get_authenticators()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def list(self, request, *args, **kwargs):
        if request.user and request.user.is_authenticated:
            return super().list(request, *args, **kwargs)
        return cache_page(settings.CACHE_TTL)(super().list)(request, *args, **kwargs)

    def retrieve(self, request, *args, **kwargs):
        if request.user and request.user.is_authenticated:
            return super().retrieve(request, *args, **kwargs)
        return cache_page(settings.CACHE_TTL)(super().retrieve)(request, *args, **kwargs)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def archive(self, request, pk=None):
        obj = self.get_object()
        obj.is_archived = True
        obj.save(update_fields=['is_archived'])
        return Response(ExperienceSerializer(obj).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def restore(self, request, pk=None):
        obj = self.get_object()
        obj.is_archived = False
        obj.save(update_fields=['is_archived'])
        return Response(ExperienceSerializer(obj).data)
