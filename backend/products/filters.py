import django_filters
from django.db.models import Q
from rest_framework import filters
from .models import Category, Product


def active_category_descendants(roots):
    categories = list(Category.objects.filter(is_active=True).values_list('id', 'parent_id'))
    included = set(roots)
    frontier = set(included)
    while frontier:
        frontier = {category_id for category_id, parent_id in categories if parent_id in frontier} - included
        included.update(frontier)
    return included


class CatalogSearchFilter(filters.SearchFilter):
    """Search products and products belonging to matching category trees."""
    def filter_queryset(self, request, queryset, view):
        for term in self.get_search_terms(request):
            roots = Category.objects.filter(is_active=True, name__icontains=term).values_list('id', flat=True)
            category_ids = active_category_descendants(roots)
            queryset = queryset.filter(
                Q(name__icontains=term) | Q(description__icontains=term)
                | Q(fabric__icontains=term) | Q(color__icontains=term)
                | Q(category_id__in=category_ids)
            )
        return queryset


class ProductFilter(django_filters.FilterSet):
    """Filter set for product listings."""
    category = django_filters.CharFilter(method='filter_category')
    category_id = django_filters.NumberFilter(method='filter_category_id')
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    min_discount_price = django_filters.NumberFilter(
        field_name='discount_price', lookup_expr='gte'
    )
    max_discount_price = django_filters.NumberFilter(
        field_name='discount_price', lookup_expr='lte'
    )
    color = django_filters.CharFilter(field_name='color', lookup_expr='iexact')
    occasion = django_filters.CharFilter(field_name='occasion', lookup_expr='iexact')
    fabric = django_filters.CharFilter(field_name='fabric', lookup_expr='icontains')
    in_stock = django_filters.BooleanFilter(method='filter_in_stock')
    is_featured = django_filters.BooleanFilter(field_name='is_featured')
    has_discount = django_filters.BooleanFilter(method='filter_has_discount')

    class Meta:
        model = Product
        fields = [
            'category', 'category_id', 'min_price', 'max_price',
            'color', 'occasion', 'fabric', 'in_stock',
            'is_featured', 'has_discount',
        ]

    def filter_in_stock(self, queryset, name, value):
        if value:
            return queryset.filter(stock__gt=0)
        return queryset.filter(stock=0)

    def filter_has_discount(self, queryset, name, value):
        if value:
            return queryset.filter(discount_price__isnull=False)
        return queryset.filter(discount_price__isnull=True)

    @staticmethod
    def _include_descendants(queryset, roots):
        return queryset.filter(category_id__in=active_category_descendants(roots))

    def filter_category(self, queryset, name, value):
        roots = Category.objects.filter(slug=value, is_active=True).values_list('id', flat=True)
        return self._include_descendants(queryset, roots)

    def filter_category_id(self, queryset, name, value):
        roots = Category.objects.filter(pk=value, is_active=True).values_list('id', flat=True)
        return self._include_descendants(queryset, roots)
