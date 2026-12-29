import io

from django.core.cache import caches
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from django.utils import timezone
from PIL import Image
from rest_framework.test import APIClient

from accounts.models import User
from .models import Article, Category, Tag


def _tiny_image(name='test.jpg'):
    buf = io.BytesIO()
    Image.new('RGB', (1, 1), 'red').save(buf, 'JPEG')
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type='image/jpeg')


class ArticleAPITests(TestCase):
    def setUp(self):
        caches['default'].clear()
        self.client = APIClient()
        self.author = User.objects.create_user('admin', 'admin@example.com', 'x', is_staff=True)
        self.category = Category.objects.create(name='Data')
        self.tags = [Tag.objects.create(name=f'tag{i}') for i in range(3)]

    def make_article(self, n, status='published'):
        article = Article.objects.create(
            title=f'Article {n}', slug=f'article-{n}', excerpt='Résumé', content='Contenu',
            featured_image='blog/featured/x.jpg', category=self.category, author=self.author,
            status=status, published_at=timezone.now(),
        )
        article.tags.set(self.tags)
        return article

    def test_drafts_are_hidden_from_public(self):
        self.make_article(1)
        self.make_article(2, status='draft')
        response = self.client.get('/api/blog/articles/')
        self.assertEqual([a['slug'] for a in response.data['results']], ['article-1'])
        self.assertEqual(self.client.get('/api/blog/articles/article-2/').status_code, 404)

    def test_list_query_count_does_not_grow_with_rows(self):
        self.client.force_authenticate(self.author)
        self.make_article(1)
        with CaptureQueriesContext(connection) as small:
            self.client.get('/api/blog/articles/')
        for n in range(2, 8):
            self.make_article(n)
        with CaptureQueriesContext(connection) as large:
            self.client.get('/api/blog/articles/')
        self.assertEqual(len(small), len(large))

    def test_staff_crud_article(self):
        self.client.force_authenticate(self.author)
        payload = {
            'title': 'Nouvel article', 'slug': 'nouvel-article', 'excerpt': 'Résumé',
            'content': 'Contenu long ici', 'featured_image': _tiny_image(),
            'category': self.category.pk,
            'status': 'draft', 'reading_time': 3,
        }
        r = self.client.post('/api/blog/articles/', payload, format='multipart')
        self.assertEqual(r.status_code, 201)
        slug = r.data['slug']
        r = self.client.patch(f'/api/blog/articles/{slug}/', {'status': 'published'}, format='json')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(self.client.delete(f'/api/blog/articles/{slug}/').status_code, 204)

    def test_staff_crud_category(self):
        self.client.force_authenticate(self.author)
        r = self.client.post('/api/blog/categories/', {'name': 'DevOps', 'slug': 'devops'}, format='json')
        self.assertEqual(r.status_code, 201)
        slug = r.data['slug']
        r = self.client.patch(f'/api/blog/categories/{slug}/', {'description': 'Infra'}, format='json')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(self.client.delete(f'/api/blog/categories/{slug}/').status_code, 204)

    def test_staff_crud_tag(self):
        self.client.force_authenticate(self.author)
        r = self.client.post('/api/blog/tags/', {'name': 'docker', 'slug': 'docker'}, format='json')
        self.assertEqual(r.status_code, 201)
        slug = r.data['slug']
        self.assertEqual(self.client.delete(f'/api/blog/tags/{slug}/').status_code, 204)

    def test_data_url_in_content_rejected(self):
        self.client.force_authenticate(self.author)
        payload = {
            'title': 'Bad', 'slug': 'bad', 'excerpt': 'x',
            'content': 'Texte avec data:image/png;base64,ABC123 dedans',
            'featured_image': 'blog/x.jpg', 'category': self.category.pk,
            'status': 'draft', 'reading_time': 1,
        }
        r = self.client.post('/api/blog/articles/', payload, format='json')
        self.assertEqual(r.status_code, 400)

    def test_view_count_incremented_for_public(self):
        a = self.make_article(1)
        self.client.get(f'/api/blog/articles/{a.slug}/')
        a.refresh_from_db()
        self.assertEqual(a.views_count, 1)
