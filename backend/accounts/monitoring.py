import time
import platform
import sys
from datetime import timedelta

import django
from django.conf import settings
from django.db import connection
from django.core.cache import caches
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response

_server_start = timezone.now()


def _check_database():
    try:
        start = time.monotonic()
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
        latency_ms = round((time.monotonic() - start) * 1000, 1)
        return {'status': 'ok', 'latency_ms': latency_ms}
    except Exception as e:
        return {'status': 'error', 'detail': str(e)}


def _check_cache(alias='default'):
    try:
        key = '_monitoring_ping'
        cache = caches[alias]
        cache.set(key, 1, 10)
        ok = cache.get(key) == 1
        cache.delete(key)
        return {'status': 'ok' if ok else 'error'}
    except Exception as e:
        return {'status': 'error', 'detail': str(e)}


def _check_cloudinary():
    try:
        import cloudinary.api
        start = time.monotonic()
        cloudinary.api.ping()
        latency_ms = round((time.monotonic() - start) * 1000, 1)
        return {'status': 'ok', 'latency_ms': latency_ms}
    except Exception as e:
        return {'status': 'error', 'detail': str(e)}


def _recent_audit_entries():
    from accounts.models import AuditLog
    entries = AuditLog.objects.order_by('-timestamp')[:10].values(
        'id', 'action', 'target_type', 'target_repr', 'user_email', 'timestamp'
    )
    return [
        {
            'id': e['id'],
            'action': e['action'],
            'target': f"{e['target_type']} — {e['target_repr']}",
            'user': e['user_email'],
            'timestamp': e['timestamp'].isoformat(),
        }
        for e in entries
    ]


def _model_counts():
    from projects.models import Project
    from experience.models import Experience
    from skills.models import SkillCategory, Skill
    from blog.models import Article
    from contact.models import ContactMessage
    from testimonials.models import Testimonial
    from accounts.models import AuditLog
    return {
        'projects': Project.objects.count(),
        'experiences': Experience.objects.count(),
        'skill_categories': SkillCategory.objects.count(),
        'skills': Skill.objects.count(),
        'articles': Article.objects.count(),
        'messages': ContactMessage.objects.count(),
        'testimonials': Testimonial.objects.count(),
        'audit_logs': AuditLog.objects.count(),
    }


@api_view(['GET'])
@permission_classes([IsAdminUser])
def monitoring_view(request):
    now = timezone.now()
    uptime = now - _server_start
    uptime_str = str(timedelta(seconds=int(uptime.total_seconds())))

    return Response({
        'server': {
            'uptime': uptime_str,
            'started_at': _server_start.isoformat(),
            'python': sys.version.split()[0],
            'django': django.__version__,
            'platform': platform.platform(),
            'debug': settings.DEBUG,
        },
        'services': {
            'database': _check_database(),
            'cache_default': _check_cache('default'),
            'cache_security': _check_cache('security'),
            'cloudinary': _check_cloudinary(),
        },
        'counts': _model_counts(),
        'recent_activity': _recent_audit_entries(),
    })
