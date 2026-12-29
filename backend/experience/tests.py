from datetime import date

from django.core.cache import caches
from django.test import SimpleTestCase, TestCase
from rest_framework.test import APIClient

from accounts.models import User
from portfolio_backend.cloudinary_utils import safe_raw_url
from .models import Experience


def resource(db_value):
    """Simule la lecture en base d'un CloudinaryField."""
    return Experience._meta.get_field('certificate_file').to_python(db_value)


class CertificateUrlTests(SimpleTestCase):
    def test_legacy_image_certificate_points_to_image_delivery(self):
        url = safe_raw_url(resource('image/upload/media/experience/certificates/Certificat_v9oo4k'))
        self.assertIn('/image/upload/', url)
        self.assertTrue(url.endswith('/media/experience/certificates/Certificat_v9oo4k'))

    def test_raw_upload_keeps_raw_delivery_version_and_extension(self):
        url = safe_raw_url(resource('raw/upload/v1786918336/media/cv/sgdwcg6v8xg9nsxciwkz.pdf'))
        self.assertIn('/raw/upload/v1786918336/', url)
        self.assertTrue(url.endswith('sgdwcg6v8xg9nsxciwkz.pdf'))
        self.assertTrue(url.startswith('https://'))

    def test_empty_value(self):
        self.assertIsNone(safe_raw_url(None))


def make_experience(owner, n, **extra):
    defaults = dict(
        type='work', title=f'Poste {n}', company=f'Entreprise {n}',
        description='Description', start_date=date(2024, 1, 1), created_by=owner,
    )
    defaults.update(extra)
    return Experience.objects.create(**defaults)


class ExperienceAPITests(TestCase):
    def setUp(self):
        caches['default'].clear()
        self.client = APIClient()
        self.admin = User.objects.create_user('admin', 'admin@example.com', 'x', is_staff=True)

    def test_anonymous_can_list_but_not_write(self):
        make_experience(self.admin, 1)
        self.assertEqual(self.client.get('/api/experiences/').status_code, 200)
        self.assertEqual(self.client.post('/api/experiences/', {}, format='json').status_code, 401)

    def test_non_staff_cannot_write(self):
        user = User.objects.create_user('visitor', 'v@example.com', 'x')
        self.client.force_authenticate(user)
        self.assertEqual(self.client.post('/api/experiences/', {}, format='json').status_code, 403)

    def test_staff_crud(self):
        self.client.force_authenticate(self.admin)
        payload = {
            'type': 'certification', 'title': 'AWS', 'company': 'Amazon',
            'description': 'Cloud cert', 'start_date': '2024-06-01',
        }
        r = self.client.post('/api/experiences/', payload, format='json')
        self.assertEqual(r.status_code, 201)
        pk = r.data['id']

        r = self.client.patch(f'/api/experiences/{pk}/', {'title': 'AWS Pro'}, format='json')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data['title'], 'AWS Pro')

        self.assertEqual(self.client.delete(f'/api/experiences/{pk}/').status_code, 204)
        self.assertFalse(Experience.objects.filter(pk=pk).exists())

    def test_archived_hidden_from_public(self):
        make_experience(self.admin, 1)
        make_experience(self.admin, 2, is_archived=True)
        response = self.client.get('/api/experiences/')
        titles = [e['title'] for e in response.data['results']]
        self.assertIn('Poste 1', titles)
        self.assertNotIn('Poste 2', titles)

    def test_staff_sees_archived(self):
        make_experience(self.admin, 1, is_archived=True)
        self.client.force_authenticate(self.admin)
        response = self.client.get('/api/experiences/')
        self.assertEqual(len(response.data['results']), 1)

    def test_archive_and_restore_actions(self):
        exp = make_experience(self.admin, 1)
        self.client.force_authenticate(self.admin)
        r = self.client.post(f'/api/experiences/{exp.pk}/archive/')
        self.assertEqual(r.status_code, 200)
        exp.refresh_from_db()
        self.assertTrue(exp.is_archived)

        r = self.client.post(f'/api/experiences/{exp.pk}/restore/')
        self.assertEqual(r.status_code, 200)
        exp.refresh_from_db()
        self.assertFalse(exp.is_archived)

    def test_validation_end_date_before_start(self):
        self.client.force_authenticate(self.admin)
        payload = {
            'type': 'work', 'title': 'T', 'company': 'C',
            'description': 'D', 'start_date': '2025-06-01', 'end_date': '2024-01-01',
        }
        r = self.client.post('/api/experiences/', payload, format='json')
        self.assertEqual(r.status_code, 400)
