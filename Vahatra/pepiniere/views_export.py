# # pepiniere/views_export.py
# import tablib
# from django.http import HttpResponse
# from django.views.decorators.http import require_GET
# from django.utils.dateformat import format as date_format
# from .models import Plantation

# # combien de suivis maximum à mettre sur une ligne
# MAX_SUIVIS = 12
# MAX_DEFAUT_ET_MORT = 5


# def _format_date(d):
#     if d is None:
#         return ""
#     try:
#         return date_format(d, "Y-m-d")
#     except Exception:
#         return str(d)


# @require_GET
# def export_plantations_xlsx(request):
#     # queryset optimisée : prefetches nécessaires pour éviter N+1
#     qs = (
#         Plantation.objects
#         .all()
#         .select_related('espece', 'traitement')
#         .prefetch_related(
#             'suiviplantation_set__suiviplantation_taille_set',
#             'plantation_defaut_set__defaut',
#             'plantation_causemort_set__cause'
#         )
#     )

#     # entêtes
#     headers = [
#         "Espece",
#         "Traitement",
#         "Nb graines plantées", 
#         "Date plantation",
#         "Date première levée",
#         "Temps de première levée"
#         "Date levée majoritaire",
#         "Temps de levée majoritaire",
#         "Date dernière levée",
#         "Temps de dernière levée",
#         "Temps d'émergence",
#         "Nb plantes poussées",
#         "Taux de germination en %",
#         "Type racine",
#         "Date sortie",
#     ]

#     # suivis
#     for mois in range(2, (MAX_SUIVIS * 2) + 1, 2):  # 2, 4, 6, ...
#         headers.append(f"Suivi_{mois}mois_Date")
#         headers.append(f"Suivi_{mois}mois_Tailles")

#     # défauts
#     for i in range(1, MAX_DEFAUT_ET_MORT + 1):
#         headers.append(f"Defaut{i}")
#         headers.append(f"Defaut{i}_date")

#     # causes de mort
#     for i in range(1, MAX_DEFAUT_ET_MORT + 1):
#         headers.append(f"CauseMort{i}")
#         headers.append(f"CauseMort{i}_date")

#     dataset = tablib.Dataset(headers=headers)

#     for p in qs:
#         suivis = list(p.suiviplantation_set.all())
#         defauts = list(p.plantation_defaut_set.all())
#         causes_mort = list(p.plantation_causemort_set.all())

#         row = [
#             (p.espece.nom if p.espece else ""),
#             (p.traitement.nom if p.traitement else ""),
#             (int(p.nb_graine_plantee) if p.nb_graine_plantee is not None else None),           
#             _format_date(p.date_de_plantation),
#             _format_date(p.date_premiere_levee),
#             _format_date(p.date_levee_majoritaire),
#             _format_date(p.date_derniere_levee),
#             (int(p.nb_plante_posse) if p.nb_plante_posse is not None else None),
#             (p.type_racine or ""),
#             _format_date(p.date_sortie),
#         ]

#         # suivis
#         for i in range(MAX_SUIVIS):
#             if i < len(suivis):
#                 s = suivis[i]
#                 s_date = _format_date(s.date_mesure)
#                 tailles_qs = list(s.suiviplantation_taille_set.all())
#                 tailles_str = ", ".join(str(int(t.taille)) for t in tailles_qs) if tailles_qs else ""
#                 row.append(s_date)
#                 row.append(tailles_str)
#             else:
#                 row.append("N/C")
#                 row.append("N/C")

#         # défauts
#         for i in range(MAX_DEFAUT_ET_MORT):
#             if i < len(defauts):
#                 d = defauts[i]
#                 row.append(d.defaut.nom if d.defaut else "N/C")
#                 row.append(_format_date(d.date_obs))
#             else:
#                 row.append("N/C")
#                 row.append("N/C")

#         # causes de mort
#         for i in range(MAX_DEFAUT_ET_MORT):
#             if i < len(causes_mort):
#                 c = causes_mort[i]
#                 row.append(c.cause.nom if c.cause else "N/C")
#                 row.append(_format_date(c.date_obs))
#             else:
#                 row.append("N/C")
#                 row.append("N/C")

#         # remplacer None ou vide
#         row = ["N/C" if (v in [None, ""]) else v for v in row]

#         dataset.append(tuple(row))

#     xlsx_data = dataset.export('xlsx')
#     response = HttpResponse(
#         xlsx_data,
#         content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
#     )
#     response['Content-Disposition'] = 'attachment; filename="plantations_export.xlsx"'
#     return response


# pepiniere/views_export.py
import tablib
from django.http import HttpResponse
from django.views.decorators.http import require_GET
from django.utils.dateformat import format as date_format
from .models import Plantation

# combien de suivis maximum à mettre sur une ligne
MAX_SUIVIS = 12
MAX_DEFAUT_ET_MORT = 5


def _format_date(d):
    if d is None:
        return ""
    try:
        return date_format(d, "Y-m-d")
    except Exception:
        return str(d)


@require_GET
def export_plantations_xlsx(request):
    # queryset optimisée : prefetches nécessaires pour éviter N+1
    qs = (
        Plantation.objects
        .all()
        .select_related('espece', 'traitement')
        .prefetch_related(
            'suiviplantation_set__suiviplantation_taille_set',
            'plantation_defaut_set__defaut',
            'plantation_causemort_set__cause'
        )
    )

    # entêtes (corrigées + colonnes "temps" et "taux de germination")
    headers = [
        "Espece",
        "Traitement",
        "Nb graines plantées",
        "Date plantation",
        "Date première levée",
        "Temps de première levée (jours)",
        "Date levée majoritaire",
        "Temps de levée majoritaire (jours)",
        "Date dernière levée",
        "Temps de dernière levée (jours)",
        "Temps d'émergence (jours)",
        "Nb plantes poussées",
        "Taux de germination (ratio / %)",
        "Type racine",
        "Date sortie",
    ]

    # suivis
    for mois in range(2, (MAX_SUIVIS * 2) + 1, 2):  # 2, 4, 6, ...
        headers.append(f"Suivi_{mois}mois_Date")
        headers.append(f"Suivi_{mois}mois_Tailles")

    # défauts
    for i in range(1, MAX_DEFAUT_ET_MORT + 1):
        headers.append(f"Defaut{i}")
        headers.append(f"Defaut{i}_date")

    # causes de mort
    for i in range(1, MAX_DEFAUT_ET_MORT + 1):
        headers.append(f"CauseMort{i}")
        headers.append(f"CauseMort{i}_date")

    dataset = tablib.Dataset(headers=headers)

    for p in qs:
        suivis = list(p.suiviplantation_set.all())
        defauts = list(p.plantation_defaut_set.all())
        causes_mort = list(p.plantation_causemort_set.all())

        # calculs des durées (jours) et taux de germination
        def days_between(a, b):
            try:
                if a is None or b is None:
                    return None
                return (b - a).days
            except Exception:
                return None

        dp = p.date_de_plantation
        d_first = p.date_premiere_levee
        d_major = p.date_levee_majoritaire
        d_last = p.date_derniere_levee

        days_first = days_between(dp, d_first)
        days_major = days_between(dp, d_major)
        days_last = days_between(dp, d_last)
        emergence = None
        if days_first is not None and days_last is not None:
            emergence = days_last - days_first

        nb_seed = p.nb_graine_plantee
        nb_pushed = p.nb_plante_posse
        germ_str = None
        if nb_seed is not None and nb_pushed is not None and nb_seed != 0:
            percent = round((float(nb_pushed) / float(nb_seed)) * 100, 1)
            germ_str = f"{percent}"
        elif nb_seed is not None and nb_pushed is not None:
            germ_str = f"{int(nb_pushed)}/{int(nb_seed)}"

        # construire la ligne dans le même ordre que headers
        row = [
            (p.espece.nom if p.espece else ""),
            (p.traitement.nom if p.traitement else ""),
            (int(p.nb_graine_plantee) if p.nb_graine_plantee is not None else None),
            _format_date(dp),
            _format_date(d_first),
            (int(days_first) if days_first is not None else ""),
            _format_date(d_major),
            (int(days_major) if days_major is not None else ""),
            _format_date(d_last),
            (int(days_last) if days_last is not None else ""),
            (int(emergence) if emergence is not None else ""),
            (int(p.nb_plante_posse) if p.nb_plante_posse is not None else None),
            (germ_str or ""),
            (p.type_racine or ""),
            _format_date(p.date_sortie),
        ]

        # suivis (date + tailles)
        for i in range(MAX_SUIVIS):
            if i < len(suivis):
                s = suivis[i]
                s_date = _format_date(s.date_mesure)
                tailles_qs = list(s.suiviplantation_taille_set.all())
                tailles_str = ", ".join(str(int(t.taille)) for t in tailles_qs) if tailles_qs else ""
                row.append(s_date if s_date else "")
                row.append(tailles_str if tailles_str else "")
            else:
                row.append("")
                row.append("")

        # défauts
        for i in range(MAX_DEFAUT_ET_MORT):
            if i < len(defauts):
                d = defauts[i]
                row.append(d.defaut.nom if (hasattr(d, 'defaut') and d.defaut) else (getattr(d, 'nom', "") or ""))
                row.append(_format_date(d.date_obs))
            else:
                row.append("")
                row.append("")

        # causes de mort
        for i in range(MAX_DEFAUT_ET_MORT):
            if i < len(causes_mort):
                c = causes_mort[i]
                row.append(c.cause.nom if (hasattr(c, 'cause') and c.cause) else (getattr(c, 'nom', "") or ""))
                row.append(_format_date(c.date_obs))
            else:
                row.append("")
                row.append("")

        # remplacer None ou "" par "N/C" si on veut affichage explicite
        row = ["N/C" if (v is None or v == "") else v for v in row]

        dataset.append(tuple(row))

    xlsx_data = dataset.export('xlsx')
    response = HttpResponse(
        xlsx_data,
        content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
    response['Content-Disposition'] = 'attachment; filename="plantations_export.xlsx"'
    return response
