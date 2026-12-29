from django.core.cache import caches
from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from .models import Skill, SkillCategory


class SkillAPITests(TestCase):
    def setUp(self):
        caches['default'].clear()
        self.client = APIClient()
        self.admin = User.objects.create_user('admin', 'admin@example.com', 'x', is_staff=True)
        self.category = SkillCategory.objects.create(name='Data', icon='database', order=1)
        Skill.objects.create(name='Python', category=self.category, proficiency=3, created_by=self.admin)

    def test_categories_with_skills_are_public(self):
        response = self.client.get('/api/skill-categories/with_skills/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data[0]['skills'][0]['name'], 'Python')

    def test_anonymous_and_non_staff_cannot_write(self):
        self.assertEqual(self.client.post('/api/skill-categories/', {'name': 'X', 'order': 2}, format='json').status_code, 401)
        self.client.force_authenticate(User.objects.create_user('visitor', 'v@example.com', 'x'))
        self.assertEqual(self.client.post('/api/skill-categories/', {'name': 'X', 'order': 2}, format='json').status_code, 403)

    def test_staff_crud_category(self):
        self.client.force_authenticate(self.admin)
        r = self.client.post('/api/skill-categories/', {'name': 'DevOps', 'icon': 'cloud', 'order': 2}, format='json')
        self.assertEqual(r.status_code, 201)
        pk = r.data['id']
        r = self.client.patch(f'/api/skill-categories/{pk}/', {'name': 'Cloud'}, format='json')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data['name'], 'Cloud')
        self.assertEqual(self.client.delete(f'/api/skill-categories/{pk}/').status_code, 204)

    def test_staff_crud_skill(self):
        self.client.force_authenticate(self.admin)
        payload = {
            'name': 'SQL', 'category': self.category.pk,
            'proficiency': 4, 'percentage': 90, 'years_of_experience': 5,
        }
        r = self.client.post('/api/skills/', payload, format='json')
        self.assertEqual(r.status_code, 201)
        pk = r.data['id']
        r = self.client.patch(f'/api/skills/{pk}/', {'percentage': 95}, format='json')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data['percentage'], 95)
        self.assertEqual(self.client.delete(f'/api/skills/{pk}/').status_code, 204)

    def test_archive_restore_category(self):
        self.client.force_authenticate(self.admin)
        r = self.client.post(f'/api/skill-categories/{self.category.pk}/archive/')
        self.assertEqual(r.status_code, 200)
        self.category.refresh_from_db()
        self.assertTrue(self.category.is_archived)
        self.client.post(f'/api/skill-categories/{self.category.pk}/restore/')
        self.category.refresh_from_db()
        self.assertFalse(self.category.is_archived)

    def test_archive_restore_skill(self):
        self.client.force_authenticate(self.admin)
        skill = Skill.objects.first()
        self.client.post(f'/api/skills/{skill.pk}/archive/')
        skill.refresh_from_db()
        self.assertTrue(skill.is_archived)
        self.client.post(f'/api/skills/{skill.pk}/restore/')
        skill.refresh_from_db()
        self.assertFalse(skill.is_archived)

    def test_archived_category_hidden_from_public(self):
        SkillCategory.objects.create(name='Archived', icon='x', order=99, is_archived=True)
        response = self.client.get('/api/skill-categories/')
        names = [c['name'] for c in response.data['results']]
        self.assertNotIn('Archived', names)

    def test_unique_skill_per_category(self):
        self.client.force_authenticate(self.admin)
        payload = {'name': 'Python', 'category': self.category.pk, 'proficiency': 2, 'percentage': 50}
        r = self.client.post('/api/skills/', payload, format='json')
        self.assertEqual(r.status_code, 400)
