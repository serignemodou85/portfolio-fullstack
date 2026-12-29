from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response

from portfolio_backend.permissions import IsAdminOrReadOnly
from .models import Testimonial
from .serializers import TestimonialSerializer


class TestimonialViewSet(viewsets.ModelViewSet):
    """Public : témoignages publiés uniquement. Staff : tous, en lecture et écriture."""
    serializer_class = TestimonialSerializer
    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filterset_fields = ['is_archived']

    def get_queryset(self):
        qs = Testimonial.objects.all()
        user = self.request.user
        if not (user and user.is_authenticated and user.is_staff):
            qs = qs.filter(is_published=True, is_archived=False)
        return qs

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def archive(self, request, pk=None):
        obj = self.get_object()
        obj.is_archived = True
        obj.save(update_fields=['is_archived'])
        return Response(TestimonialSerializer(obj).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def restore(self, request, pk=None):
        obj = self.get_object()
        obj.is_archived = False
        obj.save(update_fields=['is_archived'])
        return Response(TestimonialSerializer(obj).data)
