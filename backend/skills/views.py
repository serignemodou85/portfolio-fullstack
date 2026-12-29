# skills/views.py
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from django.views.decorators.cache import cache_page
from django.conf import settings
from django.db.models import Count

from portfolio_backend.permissions import IsAdminOrReadOnly
from .models import SkillCategory, Skill
from .serializers import (
    SkillCategorySerializer,
    SkillSerializer,
    SkillCreateUpdateSerializer,
    SkillCategoryWithSkillsSerializer
)


class SkillCategoryViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour les categories de competences
    """
    serializer_class = SkillCategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['is_archived']

    def get_queryset(self):
        qs = SkillCategory.objects.annotate(skills_count=Count('skills')).order_by('order')
        user = self.request.user
        if not (user and user.is_authenticated and user.is_staff):
            qs = qs.filter(is_archived=False)
        return qs

    @action(detail=False, methods=['get'])
    def with_skills(self, request):
        def _view(req):
            cats = self.get_queryset().prefetch_related('skills')
            return Response(SkillCategoryWithSkillsSerializer(cats, many=True).data)
        if request.user and request.user.is_authenticated:
            return _view(request)
        return cache_page(settings.CACHE_TTL)(_view)(request)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def archive(self, request, pk=None):
        obj = self.get_object()
        obj.is_archived = True
        obj.save(update_fields=['is_archived'])
        return Response(SkillCategorySerializer(obj).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def restore(self, request, pk=None):
        obj = self.get_object()
        obj.is_archived = False
        obj.save(update_fields=['is_archived'])
        return Response(SkillCategorySerializer(obj).data)


class SkillViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour les competences
    """
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['is_archived']

    def get_queryset(self):
        qs = Skill.objects.select_related('category', 'created_by').all().order_by('category', 'order')
        user = self.request.user
        if not (user and user.is_authenticated and user.is_staff):
            qs = qs.filter(is_archived=False)
        return qs

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return SkillCreateUpdateSerializer
        return SkillSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def archive(self, request, pk=None):
        obj = self.get_object()
        obj.is_archived = True
        obj.save(update_fields=['is_archived'])
        return Response(SkillSerializer(obj).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def restore(self, request, pk=None):
        obj = self.get_object()
        obj.is_archived = False
        obj.save(update_fields=['is_archived'])
        return Response(SkillSerializer(obj).data)
