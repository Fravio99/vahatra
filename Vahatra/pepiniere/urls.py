from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import current_user
from .api.sync.sync_views import SyncAPIView
from .views_export import export_plantations_xlsx
from pepiniere.views import (
    EspeceViewSet, TraitementViewSet, DefautViewSet, CauseMortViewSet, ZoneViewSet, SuiviPlantationTailleViewSet, get_server_ip,
    PlantationViewSet, PeriodeViewSet, SuiviPlantationViewSet, RegisterView, UserViewSet, PlantationDefautViewSet, PlantationCauseMortViewSet
)

router = DefaultRouter()
router.register(r'especes', EspeceViewSet)
router.register(r'traitements', TraitementViewSet)
router.register(r'defauts', DefautViewSet)
router.register(r'tailles', SuiviPlantationTailleViewSet)
router.register(r'zones', ZoneViewSet)
router.register(r'plantation-defaut', PlantationDefautViewSet)
router.register(r'plantation-causes-mort', PlantationCauseMortViewSet)
router.register(r'causes-mort', CauseMortViewSet)
router.register(r'plantations', PlantationViewSet)
router.register(r'periodes', PeriodeViewSet)
router.register(r'suivis', SuiviPlantationViewSet)
router.register(r'users', UserViewSet, basename='user')

urlpatterns = [
    path('', include(router.urls)),
    path('register/', RegisterView.as_view(), name='register'),
    path("me/", current_user, name="current_user"),
    path('sync/', SyncAPIView.as_view(), name='sync'),
    path('export/', export_plantations_xlsx, name='export_plantations_xlsx'),
    path('server-ip/', get_server_ip, name='server-ip'),
]

