from import_export import resources, fields, widgets
from import_export.widgets import ForeignKeyWidget, IntegerWidget, DateWidget
from .models import Plantation, Espece, Traitement, SuiviPlantation, SuiviPlantation_Taille

MAX_SUIVIS = 12  # nombre maximum de suivis

class PlantationResource(resources.ModelResource):
    # ForeignKeys
    espece = fields.Field(
        column_name='Espèce',
        attribute='espece',
        widget=ForeignKeyWidget(Espece, 'nom')
    )
    traitement = fields.Field(
        column_name='Traitement',
        attribute='traitement',
        widget=ForeignKeyWidget(Traitement, 'nom')
    )

    # Champs numériques
    nb_graine_plantee = fields.Field(column_name='Nb graines plantées', attribute='nb_graine_plantee', widget=IntegerWidget())
    nb_plante_posse = fields.Field(column_name='Nb de plante poussée', attribute='nb_plante_posse', widget=IntegerWidget())

    # Champs texte
    type_racine = fields.Field(column_name='Type racine', attribute='type_racine')

    # Champs dates
    date_de_plantation = fields.Field(column_name='Date plantation', attribute='date_de_plantation', widget=DateWidget(format='%Y-%m-%d'))
    date_premiere_levee = fields.Field(column_name='Première levée', attribute='date_premiere_levee', widget=DateWidget(format='%Y-%m-%d'))
    date_levee_majoritaire = fields.Field(column_name='Levée majoritaire', attribute='date_levee_majoritaire', widget=DateWidget(format='%Y-%m-%d'))
    date_derniere_levee = fields.Field(column_name='Dernière levée', attribute='date_derniere_levee', widget=DateWidget(format='%Y-%m-%d'))
    date_sortie = fields.Field(column_name='Date de sortie', attribute='date_sortie', widget=DateWidget(format='%Y-%m-%d'))

    # Colonnes Suivis dynamiques (sans attribute)
    for i in range(1, MAX_SUIVIS + 1):
        locals()[f'suivi{i}_date'] = fields.Field(column_name=f'Suivi{i}_date')
        locals()[f'suivi{i}_taille'] = fields.Field(column_name=f'Suivi{i}_taille')

    def dehydrate(self, plantation):
        """
        Remplit les colonnes Suivi1_date, Suivi1_taille ... en utilisant les modèles
        """
        data = super().dehydrate(plantation)
        suivis = plantation.suiviplantation_set.all().prefetch_related('suiviplantation_taille_set').order_by('date_mesure')
        for i in range(1, MAX_SUIVIS + 1):
            if i <= len(suivis):
                s = suivis[i - 1]
                taille = s.suiviplantation_taille_set.first().taille if s.suiviplantation_taille_set.exists() else ''
                data[f'suivi{i}_date'] = s.date_mesure.strftime('%Y-%m-%d') if s.date_mesure else ''
                data[f'suivi{i}_taille'] = taille
            else:
                data[f'suivi{i}_date'] = 'N/C'
                data[f'suivi{i}_taille'] = 'N/C'
        return data

    class Meta:
        model = Plantation
        fields = (
            'espece',
            'traitement',
            'nb_graine_plantee',
            'date_de_plantation',
            'date_premiere_levee',
            'date_levee_majoritaire',
            'date_derniere_levee',
            'nb_plante_posse',
            'type_racine',
            'date_sortie',
        ) + tuple(f'suivi{i}_{f}' for i in range(1, MAX_SUIVIS+1) for f in ['date','taille'])
