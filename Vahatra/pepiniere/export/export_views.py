# pepiniere/views.py
from django.http import HttpResponse
from django.views.decorators.http import require_GET
from pepiniere.models import Plantation
from pepiniere.resources import PlantationResource
from import_export.formats.base_formats import XLSX

@require_GET
def export_plantations_xlsx(request):
    # queryset optimisé : prefetch suivis + tailles + espece + traitement
    qs = Plantation.objects.all().select_related('espece', 'traitement').prefetch_related(
        'suiviplantation_set__suiviplantation_taille_set'
    )

    resource = PlantationResource()
    dataset = resource.export(qs)  # Dataset
    # dataset.export('xlsx') renvoie bytes
    xlsx_bytes = dataset.export('xlsx')

    filename = "pepiniere_vahatra.xlsx"
    response = HttpResponse(xlsx_bytes, content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    response['Content-Disposition'] = f'attachment; filename="{filename}"'
    return response
