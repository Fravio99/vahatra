from django.db import models
import uuid
from django.utils import timezone


class Espece(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    nom = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return self.nom


class Zone(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    colonne = models.CharField(max_length=255)
    ligne = models.PositiveIntegerField()
    poteau = models.PositiveIntegerField()
    rangee = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return f"{self.colonne}"


class Traitement(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    numero = models.PositiveIntegerField(null=True, blank=True)
    nom = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return self.nom


class Defaut(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    nom = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return self.nom


class CauseMort(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    nom = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return self.nom


class Periode(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    nom = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return self.nom


class Plantation(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    zone = models.ForeignKey(Zone, on_delete=models.CASCADE)
    espece = models.ForeignKey(Espece, on_delete=models.CASCADE)
    traitement = models.ForeignKey(Traitement, null=True, blank=True, on_delete=models.SET_NULL)

    nb_graine_plantee = models.PositiveIntegerField(null=True, blank=True)
    date_de_plantation = models.DateField()

    date_premiere_levee = models.DateField(null=True, blank=True)
    date_levee_majoritaire = models.DateField(null=True, blank=True)
    date_derniere_levee = models.DateField(null=True, blank=True)

    nb_plante_posse = models.PositiveIntegerField(null=True, blank=True)
    type_racine = models.CharField(max_length=255, null=True, blank=True)
    date_sortie = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return f"Plantation {self.id} - {self.espece.nom}"


class SuiviPlantation(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    plantation = models.ForeignKey(Plantation, on_delete=models.CASCADE)
    periode = models.ForeignKey(Periode, on_delete=models.CASCADE)
    date_mesure = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return f"Suivi {self.id} - Plantation {self.plantation.id}"


class Plantation_Defaut(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    plantation = models.ForeignKey(Plantation, on_delete=models.CASCADE)
    defaut = models.ForeignKey(Defaut, on_delete=models.CASCADE)
    date_obs = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return f"{self.plantation} - {self.defaut}"


class Plantation_CauseMort(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    plantation = models.ForeignKey(Plantation, on_delete=models.CASCADE)
    cause = models.ForeignKey(CauseMort, on_delete=models.CASCADE)
    date_obs = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return f"{self.plantation} - {self.cause}"


class SuiviPlantation_Taille(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    suivi = models.ForeignKey(SuiviPlantation, on_delete=models.CASCADE)
    taille = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)


    def __str__(self):
        return f"Taille {self.taille} (Suivi {self.suivi.id})"
