from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .models import AdditionalStore, NearbyLocality, StoreTag


class StoreDiscoveryTests(TestCase):
    def setUp(self):
        AdditionalStore.objects.filter(is_example=True).delete()

    def test_returns_active_entries_and_requested_localities(self):
        StoreTag.objects.create(name='Silk sarees', search_query='silk', display_order=1)
        StoreTag.objects.create(name='Hidden tag', is_active=False)
        NearbyLocality.objects.create(name='Hidden locality', is_active=False)
        AdditionalStore.objects.create(name='Shaaz branch', address='1 Test Street', phone='123', opening_hours='10 AM to 7 PM')
        AdditionalStore.objects.create(name='Hidden branch', address='2 Test Street', is_active=False)

        response = self.client.get('/api/store-discovery/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual([tag['name'] for tag in data['tags']], ['Silk sarees'])
        self.assertEqual(data['tags'][0]['search_query'], 'silk')
        self.assertEqual([place['name'] for place in data['localities']], ['Anna Nagar, Chennai', 'Coimbatore', 'Kodaikanal'])
        self.assertEqual([store['name'] for store in data['stores']], ['Shaaz branch'])
        self.assertEqual(data['stores'][0]['address'], '1 Test Street')

    def test_admin_can_add_branch_and_it_is_public(self):
        user = get_user_model().objects.create(email='admin@example.com', is_staff=True, is_superuser=True)
        self.client.force_login(user)
        response = self.client.post(reverse('admin:products_additionalstore_add'), {
            'name': 'New branch', 'address': 'New street', 'phone': '', 'opening_hours': '',
            'map_query': '', 'display_order': 0, 'is_active': 'on', '_save': 'Save',
        })
        self.assertEqual(response.status_code, 302)
        self.assertEqual(self.client.get('/api/store-discovery/').json()['stores'][0]['name'], 'New branch')

    def test_example_branch_is_identified_in_public_data(self):
        AdditionalStore.objects.create(name='Sample', address='Example address', is_example=True)
        store = self.client.get('/api/store-discovery/').json()['stores'][0]
        self.assertTrue(store['is_example'])
