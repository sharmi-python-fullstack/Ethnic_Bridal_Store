from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import SocialMediaLink, StoreLocation, StoreTag, NearbyLocality, AdditionalStore


class SocialMediaLinksView(APIView):
    """Expose active footer links only; editing is restricted to Django admin."""
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        links = SocialMediaLink.objects.filter(is_active=True).values('platform', 'url')
        return Response(list(links))


class StoreLocationView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        location = StoreLocation.objects.order_by('pk').values(
            'name', 'address', 'landmark', 'phone', 'opening_hours', 'map_query',
        ).first()
        return Response(location or {})


class StoreDiscoveryView(APIView):
    """Expose only the store owner's active discovery entries."""
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({
            'tags': list(StoreTag.objects.filter(is_active=True).values('id', 'name', 'search_query')),
            'localities': list(NearbyLocality.objects.filter(is_active=True).values('id', 'name', 'map_query')),
            'stores': list(AdditionalStore.objects.filter(is_active=True).values('id', 'name', 'address', 'phone', 'opening_hours', 'map_query', 'is_example')),
        })
