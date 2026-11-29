from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .models import StoreLocation


class StoreLocationTests(TestCase):
    def test_public_location_uses_saved_store_details(self):
        location = StoreLocation.objects.get()
        location.address = '42 Example Road, Chennai'
        location.map_query = '13.0827,80.2707'
        location.save()
        response = self.client.get('/api/store-location/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['address'], '42 Example Road, Chennai')
        self.assertEqual(response.json()['map_query'], '13.0827,80.2707')

    def test_admin_can_update_store_location(self):
        user = get_user_model().objects.create(
            email='admin@example.com', first_name='Admin', last_name='User',
            is_staff=True, is_superuser=True,
        )
        self.client.force_login(user)
        location = StoreLocation.objects.get()
        response = self.client.post(reverse('admin:products_storelocation_change', args=[location.pk]), {
            'name': 'Shaaz Ethnicwear', 'address': 'Updated shop address', 'phone': '+91 12345 67890',
            'landmark': 'Near the market', 'opening_hours': 'Daily, 10 AM–8 PM', 'map_query': '',
            '_save': 'Save',
        })
        self.assertEqual(response.status_code, 302)
        self.assertEqual(self.client.get('/api/store-location/').json()['address'], 'Updated shop address')

    def test_empty_location_is_safe(self):
        StoreLocation.objects.all().delete()
        self.assertEqual(self.client.get('/api/store-location/').json(), {})
