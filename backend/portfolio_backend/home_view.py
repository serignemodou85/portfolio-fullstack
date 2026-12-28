from django.core.cache import cache
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from accounts.models import User
from accounts.serializers import UserPublicSerializer
from blog.models import Article
from blog.serializers import ArticleListSerializer
from experience.models import Experience
from experience.serializers import ExperienceSerializer
from projects.models import Project
from projects.serializers import ProjectListSerializer
from skills.models import SkillCategory, Skill
from testimonials.models import Testimonial
from testimonials.serializers import TestimonialSerializer
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

CACHE_KEY = 'home:payload'
CACHE_SECONDS = 120


@api_view(['GET'])
@permission_classes([AllowAny])
def home_payload(request):
    data = cache.get(CACHE_KEY)
    if data is not None:
        return Response(data)

    projects = Project.objects.select_related('created_by').exclude(status='archived').order_by('-created_at')[:50]
    articles = Article.objects.select_related('author', 'category').prefetch_related('tags').filter(status='published', is_featured=True).order_by('-published_at')[:6]
    experiences = Experience.objects.all().order_by('-start_date')[:100]
    testimonials = Testimonial.objects.filter(is_published=True).order_by('order')
    categories = SkillCategory.objects.prefetch_related('skills').order_by('order')
    skills_count = Skill.objects.count()

    profile = User.objects.filter(is_superuser=True).first()

    github_data = cache.get('github:repos')
    if github_data is None:
        username = settings.GITHUB_USERNAME
        try:
            from portfolio_backend.github import _fetch_repos
            github_data = {'username': username, 'repos': _fetch_repos(username)}
            cache.set('github:repos', github_data, 3600)
        except Exception as exc:
            logger.warning('github repos fetch failed: %s', exc)
            github_data = {'username': username, 'repos': []}

    ctx = {'request': request}

    data = {
        'projects': ProjectListSerializer(projects, many=True, context=ctx).data,
        'articles': ArticleListSerializer(articles, many=True, context=ctx).data,
        'experiences': ExperienceSerializer(experiences, many=True, context=ctx).data,
        'testimonials': TestimonialSerializer(testimonials, many=True, context=ctx).data,
        'skills_count': skills_count,
        'profile': UserPublicSerializer(profile, context=ctx).data if profile else None,
        'github': github_data,
    }

    cache.set(CACHE_KEY, data, CACHE_SECONDS)
    return Response(data)
