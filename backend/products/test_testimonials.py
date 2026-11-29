from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import Category, Product, ProductReview


class TestimonialTests(APITestCase):
    def setUp(self):
        category = Category.objects.create(name='Sarees', slug='sarees')
        self.product = Product.objects.create(name='Silk Saree', category=category, price=1000, stock=2)
        self.retired_product = Product.objects.create(name='Past Collection', category=category, price=1000, is_active=False)

    def review(self, number, product=None, public=True, first_name='Customer'):
        user = get_user_model().objects.create(email=f'person{number}@example.com', first_name=first_name)
        return ProductReview.objects.create(product=product or self.product, user=user, rating=4, title='Lovely', comment='A lovely outfit for a celebration.', is_verified=public)

    def test_public_reviews_include_all_pages_and_retired_products(self):
        for number in range(21):
            self.review(number)
        retired = self.review(21, product=self.retired_product, first_name='')
        self.review(22, public=False)
        first = self.client.get('/api/products/testimonials/')
        second = self.client.get('/api/products/testimonials/', {'page': 2})
        self.assertEqual(first.status_code, 200)
        self.assertEqual(first.data['count'], 22)
        self.assertEqual(len(first.data['results']), 20)
        self.assertEqual(len(second.data['results']), 2)
        all_reviews = first.data['results'] + second.data['results']
        entry = next(item for item in all_reviews if item['id'] == retired.pk)
        self.assertEqual(entry['user_name'], 'Shaaz customer')
        self.assertIsNone(entry['product_slug'])
        self.assertNotIn('email', entry)

    def test_no_reviews_returns_empty_list(self):
        response = self.client.get('/api/products/testimonials/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['results'], [])
