from rest_framework import viewsets, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Count
from rest_framework.decorators import action
from .models import Espece, Traitement, Defaut, CauseMort, Periode, Plantation, SuiviPlantation, Zone, Plantation_Defaut, Plantation_CauseMort, SuiviPlantation_Taille 
from django.contrib.auth.models import User
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.exceptions import PermissionDenied
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import (
    EspeceSerializer,ZoneSerializer, TraitementSerializer, DefautSerializer, CauseMortSerializer, PlantationDefautSerializer, PlantationCauseMortSerializer,
    PlantationSerializer, PeriodeSerializer, SuiviPlantationSerializer, SuiviPlantationTailleSerializer, RegisterSerializer, 
    MyTokenObtainPairSerializer, UserSerializer
)
from django.db.models import Prefetch# core/views.py
from django.http import JsonResponse
import socket

def get_local_ip():
    """
    Retourne l'IP locale LAN comme dans ipconfig (IPv4)
    """
    ip = "127.0.0.1"  # fallback
    try:
        # ouvre une connexion UDP vers internet (pas besoin que ça réussisse)
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))  # Google DNS
        ip = s.getsockname()[0]
        s.close()
    except Exception:
        pass
    return ip

def get_server_ip(request):
    ip_address = get_local_ip()
    return JsonResponse({"ip": ip_address})


class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    return Response({
        "id": request.user.id,
        "username": request.user.username,
        "email": request.user.email,
        "is_staff": request.user.is_staff,
        "is_superuser": request.user.is_superuser
    })

class EspeceViewSet(viewsets.ModelViewSet):
    queryset = Espece.objects.all()
    serializer_class = EspeceSerializer
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'])
    def with_counts(self, request):
        """
        Retourne la liste des espèces avec le nombre de plantations associées
        accessible via /api/especes/with_counts/
        """
        qs = Espece.objects.annotate(plantation_count=Count('plantation'))
        # si tu veux pagination, tu peux utiliser self.paginate_queryset(...)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

class TraitementViewSet(viewsets.ModelViewSet):
    queryset = Traitement.objects.all()
    serializer_class = TraitementSerializer
    permission_classes = [IsAuthenticated]

class DefautViewSet(viewsets.ModelViewSet):
    queryset = Defaut.objects.all()
    serializer_class = DefautSerializer
    permission_classes = [IsAuthenticated]

class CauseMortViewSet(viewsets.ModelViewSet):
    queryset = CauseMort.objects.all()
    serializer_class = CauseMortSerializer
    permission_classes = [IsAuthenticated]

class PlantationViewSet(viewsets.ModelViewSet):
    queryset = Plantation.objects.all() \
        .select_related('espece', 'zone', 'traitement') \
        .prefetch_related(
            Prefetch('suiviplantation_set', queryset=SuiviPlantation.objects.all().prefetch_related('suiviplantation_taille_set')),
            Prefetch('plantation_defaut_set', queryset=Plantation_Defaut.objects.all().select_related('defaut')),
            Prefetch('plantation_causemort_set', queryset=Plantation_CauseMort.objects.all().select_related('cause')),
        )
    serializer_class = PlantationSerializer
    permission_classes = [IsAuthenticated]

    # Si tu veux filtrer par utilisateur, override get_queryset accordingly


class SuiviPlantationViewSet(viewsets.ModelViewSet):
    queryset = SuiviPlantation.objects.all().select_related('plantation', 'periode')\
        .prefetch_related('suiviplantation_taille_set')
    serializer_class = SuiviPlantationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        plantation_id = self.request.query_params.get('plantation')
        if plantation_id:
            qs = qs.filter(plantation__id=plantation_id)
        return qs

class PeriodeViewSet(viewsets.ModelViewSet):
    queryset = Periode.objects.all()
    serializer_class = PeriodeSerializer
    permission_classes = [IsAuthenticated]

class ZoneViewSet(viewsets.ModelViewSet):
    queryset = Zone.objects.all()
    serializer_class = ZoneSerializer
    permission_classes = [IsAuthenticated]


class PlantationDefautViewSet(viewsets.ModelViewSet):
    queryset = Plantation_Defaut.objects.all()
    serializer_class = PlantationDefautSerializer
    permission_classes = [IsAuthenticated]

class PlantationCauseMortViewSet(viewsets.ModelViewSet):
    queryset = Plantation_CauseMort.objects.all()
    serializer_class = PlantationCauseMortSerializer
    permission_classes = [IsAuthenticated]

class SuiviPlantationTailleViewSet(viewsets.ModelViewSet):
    queryset = SuiviPlantation_Taille.objects.all()
    serializer_class = SuiviPlantationTailleSerializer
    permission_classes = [IsAuthenticated]


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
