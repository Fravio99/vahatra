from rest_framework import serializers
from .models import (
    Espece, Zone, Traitement, Defaut, CauseMort,
    Periode, Plantation, SuiviPlantation,
    Plantation_Defaut, Plantation_CauseMort,
    SuiviPlantation_Taille
)
from django.contrib.auth.models import User
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


# ==========================
# JWT Custom Serializer
# ==========================
class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Ajouter des champs personnalisés dans le payload
        token['username'] = user.username
        token['is_staff'] = user.is_staff
        token['is_superuser'] = user.is_superuser
        return token


# ==========================
# User Serializers
# ==========================
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = '__all__'


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    password2 = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2']

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError("Les mots de passe ne correspondent pas.")
        return data

    def create(self, validated_data):
        user = User(
            username=validated_data['username'],
            email=validated_data['email'],
            last_name= validated_data['last_name'],
            first_name=validated_data['first_name']

        )
        user.set_password(validated_data['password'])
        user.save()
        return user


# ==========================
# Basic Models Serializers
# ==========================
class EspeceSerializer(serializers.ModelSerializer):
    plantation_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Espece
        fields = ("id", "nom", "plantation_count")  # adapte si tu as d'autres champs


class ZoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Zone
        fields = ['uuid', 'colonne', 'ligne', 'poteau', 'rangee']


class TraitementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Traitement
        fields = ['uuid', 'numero', 'nom']


class DefautSerializer(serializers.ModelSerializer):
    class Meta:
        model = Defaut
        fields = ['uuid', 'nom']


class CauseMortSerializer(serializers.ModelSerializer):
    class Meta:
        model = CauseMort
        fields = ['uuid', 'nom']


class PeriodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Periode
        fields = ['uuid', 'nom']


# ==========================
# Plantation Serializers
# ==========================
class SuiviPlantationTailleSerializer(serializers.ModelSerializer):
    # read-only suivi imbriqué ; on peut aussi accepter suivi_uuid pour write
    suivi_uuid = serializers.PrimaryKeyRelatedField(
        queryset=SuiviPlantation.objects.all(),
        source='suivi',
        write_only=True,
        required=False
    )

    class Meta:
        model = SuiviPlantation_Taille
        fields = ['id', 'uuid', 'suivi', 'suivi_uuid', 'taille', 'created_at', 'updated_at']
        read_only_fields = ['id', 'uuid', 'created_at', 'updated_at', 'suivi']


class SuiviPlantationSerializer(serializers.ModelSerializer):
    plantation = serializers.PrimaryKeyRelatedField(read_only=True)
    periode = serializers.SerializerMethodField()
    # nested tailles (reverse relation name par défaut)
    tailles = SuiviPlantationTailleSerializer(many=True, read_only=True, source='suiviplantation_taille_set')

    # write-only fk fields for create/update
    plantation_uuid = serializers.PrimaryKeyRelatedField(
        queryset=Plantation.objects.all(), source='plantation', write_only=True, required=False
    )
    periode_uuid = serializers.PrimaryKeyRelatedField(
        queryset=Periode.objects.all(), source='periode', write_only=True, required=False
    )

    class Meta:
        model = SuiviPlantation
        fields = [
            'id', 'uuid', 'plantation', 'plantation_uuid',
            'periode', 'periode_uuid', 'date_mesure',
            'tailles', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'uuid', 'plantation', 'periode', 'created_at', 'updated_at']

    def get_periode(self, obj):
        # return minimal periode representation
        if obj.periode:
            return {'id': obj.periode.id, 'uuid': str(obj.periode.uuid), 'nom': obj.periode.nom}
        return None

# ==========================
# Plantation / Defaut
# ==========================


# Serializer pour la liaison Plantation_Defaut (simple & safe)
# Serializer pour la liaison Plantation_Defaut (aligné sur PlantationCauseMortSerializer)
class PlantationDefautSerializer(serializers.ModelSerializer):
    # retourner le defaut imbriqué en lecture seule
    defaut = DefautSerializer(read_only=True)

    # FK write-only pour la création / mise à jour
    plantation_uuid = serializers.PrimaryKeyRelatedField(
        queryset=Plantation.objects.all(), source='plantation', write_only=True, required=False
    )
    defaut_uuid = serializers.PrimaryKeyRelatedField(
        queryset=Defaut.objects.all(), source='defaut', write_only=True
    )

    class Meta:
        model = Plantation_Defaut
        # suivre la même structure que PlantationCauseMortSerializer (inclure uuid)
        fields = ['id', 'uuid', 'plantation', 'plantation_uuid', 'defaut', 'defaut_uuid', 'date_obs', 'created_at', 'updated_at']
        read_only_fields = ['id', 'uuid', 'plantation', 'defaut', 'created_at', 'updated_at']



class PlantationCauseMortSerializer(serializers.ModelSerializer):
    # retourner la cause imbriquée
    cause = CauseMortSerializer(read_only=True)
    plantation_uuid = serializers.PrimaryKeyRelatedField(
        queryset=Plantation.objects.all(), source='plantation', write_only=True, required=False
    )
    cause_uuid = serializers.PrimaryKeyRelatedField(
        queryset=CauseMort.objects.all(), source='cause', write_only=True
    )

    class Meta:
        model = Plantation_CauseMort
        fields = ['id', 'uuid', 'plantation', 'plantation_uuid', 'cause', 'cause_uuid', 'date_obs', 'created_at', 'updated_at']
        read_only_fields = ['id', 'uuid', 'plantation', 'cause', 'created_at', 'updated_at']

class PlantationSerializer(serializers.ModelSerializer):
    espece = serializers.SerializerMethodField()
    traitement = serializers.SerializerMethodField()
    zone = serializers.SerializerMethodField()
    suivis = SuiviPlantationSerializer(many=True, read_only=True, source='suiviplantation_set')
    defauts = PlantationDefautSerializer(many=True, read_only=True, source='plantation_defaut_set')
    causes_mort = PlantationCauseMortSerializer(many=True, read_only=True, source='plantation_causemort_set')

    espece_uuid = serializers.PrimaryKeyRelatedField(
        queryset=Espece.objects.all(), source='espece', write_only=True, required=False
    )
    traitement_uuid = serializers.PrimaryKeyRelatedField(
        queryset=Traitement.objects.all(), source='traitement', write_only=True, allow_null=True, required=False
    )
    zone_uuid = serializers.PrimaryKeyRelatedField(
        queryset=Zone.objects.all(), source='zone', write_only=True, required=False
    )

    class Meta:
        model = Plantation
        fields = '__all__'

    def get_espece(self, obj):
        if obj.espece:
            return {'id': obj.espece.id, 'uuid': str(obj.espece.uuid), 'nom': obj.espece.nom}
        return None

    def get_traitement(self, obj):
        if obj.traitement:
            return {'id': obj.traitement.id, 'uuid': str(obj.traitement.uuid), 'numero': obj.traitement.numero, 'nom': obj.traitement.nom}
        return None

    def get_zone(self, obj):
        if obj.zone:
            return {'id': obj.zone.id, 'uuid': str(obj.zone.uuid), 'colonne': obj.zone.colonne, 'ligne': obj.zone.ligne, 'poteau': obj.zone.poteau, 'rangee': obj.zone.rangee}
        return None
