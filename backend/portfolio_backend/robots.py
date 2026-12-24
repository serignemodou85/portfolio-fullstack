from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.cache import cache_page


@cache_page(60 * 60 * 24)
def robots_txt(request):
    site_url = settings.SITE_URL.rstrip('/')
    body = (
        'User-agent: *\n'
        'Allow: /\n'
        'Disallow: /admin\n'
        '\n'
        f'Sitemap: {site_url}/sitemap.xml\n'
    )
    return HttpResponse(body, content_type='text/plain')
