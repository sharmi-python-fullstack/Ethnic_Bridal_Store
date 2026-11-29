from rest_framework.test import APITestCase

from .models import Category, Product


class CatalogSearchTests(APITestCase):
    def setUp(self):
        self.parent = Category.objects.create(name='Bridal Collection', slug='bridal-collection')
        self.child = Category.objects.create(name='Designer Sarees', slug='designer-sarees', parent=self.parent)
        self.grandchild = Category.objects.create(name='Silk Sarees', slug='silk-sarees', parent=self.child)
        self.other = Category.objects.create(name='Sherwanis', slug='sherwanis')
        Product.objects.create(name='Silk Grace', category=self.grandchild, description='Traditional style', price=1000, stock=2)
        Product.objects.create(name='Regal Suit', category=self.other, description='Formal attire', price=2000, stock=1)
        Product.objects.create(name='Hidden Silk', category=self.grandchild, description='Inactive', price=100, is_active=False)

    def names(self, params):
        response = self.client.get('/api/products/', params)
        self.assertEqual(response.status_code, 200)
        return {item['name'] for item in response.data['results']}

    def test_search_matches_products_and_category_names(self):
        self.assertEqual(self.names({'search': 'silk'}), {'Silk Grace'})
        self.assertEqual(self.names({'search': 'sherwani'}), {'Regal Suit'})
        self.assertEqual(self.names({'search': 'bridal'}), {'Silk Grace'})

    def test_category_filters_include_active_descendants(self):
        self.assertEqual(self.names({'category': 'bridal-collection'}), {'Silk Grace'})
        self.assertEqual(self.names({'category': 'designer-sarees'}), {'Silk Grace'})
        self.assertEqual(self.names({'category': 'sherwanis'}), {'Regal Suit'})
        self.assertEqual(self.names({'category': 'unknown'}), set())
        self.assertEqual(self.names({'category_id': self.parent.pk}), {'Silk Grace'})

    def test_search_combines_with_selected_category(self):
        self.assertEqual(self.names({'search': 'silk', 'category': 'bridal-collection'}), {'Silk Grace'})
        self.assertEqual(self.names({'search': 'silk', 'category': 'sherwanis'}), set())

    def test_category_results_include_later_pages(self):
        for number in range(21):
            Product.objects.create(
                name=f'Saree {number}', category=self.grandchild,
                description='Silk saree', price=1000, stock=1,
            )
        first = self.client.get('/api/products/', {'category': self.parent.slug})
        second = self.client.get('/api/products/', {'category': self.parent.slug, 'page': 2})
        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(first.data['count'], 22)
        self.assertEqual(len(first.data['results']), 20)
        self.assertEqual(len(second.data['results']), 2)
