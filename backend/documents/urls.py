from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import DocumentViewSet, SearchView

router = DefaultRouter()
router.register("documents", DocumentViewSet, basename="document")

urlpatterns = [
    *router.urls,
    path("search/", SearchView.as_view(), name="search"),
]