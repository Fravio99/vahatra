# pepiniere/api/views.py
import logging
from django.db import transaction
from django.utils import timezone
from django.utils.dateparse import parse_date, parse_datetime
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny

from pepiniere.models import (
    Espece, Zone, Traitement, Plantation,
    SuiviPlantation, Plantation_Defaut,
    Plantation_CauseMort, SuiviPlantation_Taille,
    Defaut, CauseMort, Periode
)

logger = logging.getLogger(__name__)


def _clean_obj(obj, exclude=('id', 'uuid', 'synced_at')):
    out = {}
    for k, v in (obj or {}).items():
        if k in exclude:
            continue
        # NitroSQLite wrapper -> None
        if isinstance(v, dict) and v.get('isNitroSQLiteNull'):
            out[k] = None
        else:
            out[k] = v
    return out


def _parse_date_field(val):
    if val is None or val == '':
        return None
    d = parse_date(val)
    if d:
        return d
    dt = parse_datetime(val)
    if dt:
        return dt.date()
    return None


def _parse_datetime(val):
    if val is None or val == '':
        return None
    try:
        return parse_datetime(val)
    except Exception:
        return None


def _safe_update_or_create(model, uuid, defaults):
    """
    wrapper for update_or_create that returns (created_bool, instance, error_or_None)
    """
    try:
        instance, created = model.objects.update_or_create(uuid=uuid, defaults=defaults)
        return created, instance, None
    except Exception as e:
        logger.exception("upsert error %s %s", model.__name__, uuid)
        return False, None, str(e)


# ---------- upsert merge functions ----------
def upsert_merge_plantation(obj):
    uuid = obj.get('uuid')
    if not uuid:
        return 'error', None, 'missing uuid'
    defaults = _clean_obj(obj)

    # resolve relations (zone & espece required)
    zone_uuid = obj.get('zone_uuid') or obj.get('zone')
    espece_uuid = obj.get('espece_uuid') or obj.get('espece')
    traitement_uuid = obj.get('traitement_uuid') or obj.get('traitement')

    if not zone_uuid:
        return 'error', uuid, 'missing relation: zone_uuid is required'
    if not espece_uuid:
        return 'error', uuid, 'missing relation: espece_uuid is required'

    try:
        defaults['zone'] = Zone.objects.get(uuid=zone_uuid)
    except Zone.DoesNotExist as e:
        return 'error', uuid, f'missing relation: {str(e)}'
    try:
        defaults['espece'] = Espece.objects.get(uuid=espece_uuid)
    except Espece.DoesNotExist as e:
        return 'error', uuid, f'missing relation: {str(e)}'

    # traitement optional: set to None if not found
    if traitement_uuid:
        try:
            defaults['traitement'] = Traitement.objects.get(uuid=traitement_uuid)
        except Traitement.DoesNotExist:
            defaults['traitement'] = None

    # parse date fields
    for df in ('date_de_plantation', 'date_premiere_levee', 'date_levee_majoritaire', 'date_derniere_levee', 'date_sortie'):
        if df in defaults:
            defaults[df] = _parse_date_field(defaults[df])

    merge_fields = ['zone', 'espece', 'traitement', 'nb_graine_plantee', 'date_de_plantation',
                    'date_premiere_levee', 'date_levee_majoritaire', 'date_derniere_levee',
                    'nb_plante_posse', 'type_racine', 'date_sortie']

    client_ts = _parse_datetime(obj.get('client_modified_at') or obj.get('modified_at') or obj.get('updated_at'))
    inst = Plantation.objects.filter(uuid=uuid).first()
    if not inst:
        # require date_de_plantation when creating
        if 'date_de_plantation' not in defaults or not defaults.get('date_de_plantation'):
            return 'error', uuid, 'missing field: date_de_plantation is required'
        try:
            create_kwargs = {f: defaults[f] for f in merge_fields if f in defaults}
            new = Plantation.objects.create(uuid=uuid, **create_kwargs)
            try:
                new.updated_at = timezone.now()
                new.save(update_fields=['updated_at'])
            except Exception:
                pass
            return 'created', uuid, None
        except Exception as e:
            logger.exception("plantation create failed %s", e)
            return 'error', uuid, str(e)

    server_ts = getattr(inst, 'updated_at', None)
    client_newer = False
    if client_ts and server_ts:
        client_newer = client_ts > server_ts
    elif client_ts and not server_ts:
        client_newer = True

    changed = False
    for f in merge_fields:
        if f not in defaults:
            continue
        incoming = defaults[f]
        current = getattr(inst, f, None)
        # prefer fill-empty, otherwise respect client timestamp
        if current in (None, '', []):
            setattr(inst, f, incoming)
            changed = True
            continue
        if client_newer and incoming not in (None, ''):
            setattr(inst, f, incoming)
            changed = True
            continue
    if changed:
        try:
            inst.updated_at = timezone.now()
        except Exception:
            pass
        inst.save()
        return 'updated', uuid, None
    return 'noop', uuid, None


def upsert_merge_suivi(obj):
    uuid = obj.get('uuid')
    if not uuid:
        return 'error', None, 'missing uuid'
    defaults = _clean_obj(obj)

    # plantation & periode required
    p_uuid = obj.get('plantation_uuid') or obj.get('plantation')
    per_uuid = obj.get('periode_uuid') or obj.get('periode')

    if not p_uuid:
        return 'error', uuid, 'missing relation: plantation_uuid required'
    if not per_uuid:
        return 'error', uuid, 'missing relation: periode_uuid required'

    try:
        defaults['plantation'] = Plantation.objects.get(uuid=p_uuid)
    except Plantation.DoesNotExist as e:
        return 'error', uuid, f'missing relation: {str(e)}'
    try:
        defaults['periode'] = Periode.objects.get(uuid=per_uuid)
    except Periode.DoesNotExist as e:
        return 'error', uuid, f'missing relation: {str(e)}'

    # parse date
    if 'date_mesure' in defaults:
        defaults['date_mesure'] = _parse_date_field(defaults['date_mesure'])

    merge_fields = ['plantation', 'periode', 'date_mesure']
    client_ts = _parse_datetime(obj.get('client_modified_at') or obj.get('modified_at') or obj.get('updated_at'))
    inst = SuiviPlantation.objects.filter(uuid=uuid).first()
    if not inst:
        try:
            create_kwargs = {f: defaults[f] for f in merge_fields if f in defaults}
            new = SuiviPlantation.objects.create(uuid=uuid, **create_kwargs)
            try:
                new.updated_at = timezone.now()
                new.save(update_fields=['updated_at'])
            except Exception:
                pass
            return 'created', uuid, None
        except Exception as e:
            logger.exception("suivi create failed %s", e)
            return 'error', uuid, str(e)

    server_ts = getattr(inst, 'updated_at', None)
    client_newer = False
    if client_ts and server_ts:
        client_newer = client_ts > server_ts
    elif client_ts and not server_ts:
        client_newer = True

    changed = False
    for f in merge_fields:
        if f not in defaults:
            continue
        incoming = defaults[f]
        current = getattr(inst, f, None)
        if current in (None, '', []):
            setattr(inst, f, incoming)
            changed = True
            continue
        if client_newer and incoming not in (None, ''):
            setattr(inst, f, incoming)
            changed = True
            continue
    if changed:
        try:
            inst.updated_at = timezone.now()
        except Exception:
            pass
        inst.save()
        return 'updated', uuid, None
    return 'noop', uuid, None


def upsert_merge_taille(obj):
    uuid = obj.get('uuid')
    if not uuid:
        return 'error', None, 'missing uuid'
    defaults = _clean_obj(obj)

    suivi_uuid = obj.get('suivi_uuid') or obj.get('suivi')
    if not suivi_uuid:
        return 'error', uuid, 'missing relation: suivi_uuid required'
    try:
        defaults['suivi'] = SuiviPlantation.objects.get(uuid=suivi_uuid)
    except SuiviPlantation.DoesNotExist as e:
        return 'error', uuid, f'missing relation: {str(e)}'

    merge_fields = ['suivi', 'taille']
    client_ts = _parse_datetime(obj.get('client_modified_at') or obj.get('modified_at') or obj.get('updated_at'))
    inst = SuiviPlantation_Taille.objects.filter(uuid=uuid).first()
    if not inst:
        try:
            create_kwargs = {f: defaults[f] for f in merge_fields if f in defaults}
            new = SuiviPlantation_Taille.objects.create(uuid=uuid, **create_kwargs)
            try:
                new.updated_at = timezone.now()
                new.save(update_fields=['updated_at'])
            except Exception:
                pass
            return 'created', uuid, None
        except Exception as e:
            logger.exception("taille create failed %s", e)
            return 'error', uuid, str(e)

    server_ts = getattr(inst, 'updated_at', None)
    client_newer = False
    if client_ts and server_ts:
        client_newer = client_ts > server_ts
    elif client_ts and not server_ts:
        client_newer = True

    changed = False
    for f in merge_fields:
        if f not in defaults:
            continue
        incoming = defaults[f]
        current = getattr(inst, f, None)
        if current in (None, '', []):
            setattr(inst, f, incoming)
            changed = True
            continue
        if client_newer and incoming not in (None, ''):
            setattr(inst, f, incoming)
            changed = True
            continue
    if changed:
        try:
            inst.updated_at = timezone.now()
        except Exception:
            pass
        inst.save()
        return 'updated', uuid, None
    return 'noop', uuid, None

def upsert_merge_plantation_defaut(obj):
    uuid = obj.get('uuid')
    if not uuid:
        return 'error', None, 'missing uuid'
    defaults = _clean_obj(obj)

    # relations required: plantation & defaut
    plantation_uuid = obj.get('plantation_uuid') or obj.get('plantation')
    defaut_uuid = obj.get('defaut_uuid') or obj.get('defaut')

    if not plantation_uuid:
        return 'error', uuid, 'missing relation: plantation_uuid required'
    if not defaut_uuid:
        return 'error', uuid, 'missing relation: defaut_uuid required'

    try:
        defaults['plantation'] = Plantation.objects.get(uuid=plantation_uuid)
    except Plantation.DoesNotExist as e:
        return 'error', uuid, f'missing relation: {str(e)}'
    try:
        defaults['defaut'] = Defaut.objects.get(uuid=defaut_uuid)
    except Defaut.DoesNotExist as e:
        return 'error', uuid, f'missing relation: {str(e)}'

    # parse date_obs if present
    if 'date_obs' in defaults:
        defaults['date_obs'] = _parse_date_field(defaults['date_obs'])

    merge_fields = ['plantation', 'defaut', 'date_obs']
    client_ts = _parse_datetime(obj.get('client_modified_at') or obj.get('modified_at') or obj.get('updated_at'))
    inst = Plantation_Defaut.objects.filter(uuid=uuid).first()

    if not inst:
        try:
            create_kwargs = {f: defaults[f] for f in merge_fields if f in defaults}
            new = Plantation_Defaut.objects.create(uuid=uuid, **create_kwargs)
            try:
                new.updated_at = timezone.now()
                new.save(update_fields=['updated_at'])
            except Exception:
                pass
            return 'created', uuid, None
        except Exception as e:
            logger.exception("plantation_defaut create failed %s", e)
            return 'error', uuid, str(e)

    # existing -> merge based on timestamps (same logic as others)
    server_ts = getattr(inst, 'updated_at', None)
    client_newer = False
    if client_ts and server_ts:
        client_newer = client_ts > server_ts
    elif client_ts and not server_ts:
        client_newer = True

    changed = False
    for f in merge_fields:
        if f not in defaults:
            continue
        incoming = defaults[f]
        current = getattr(inst, f, None)
        if current in (None, '', []):
            setattr(inst, f, incoming)
            changed = True
            continue
        if client_newer and incoming not in (None, ''):
            setattr(inst, f, incoming)
            changed = True
            continue

    if changed:
        try:
            inst.updated_at = timezone.now()
        except Exception:
            pass
        inst.save()
        return 'updated', uuid, None

    return 'noop', uuid, None


def upsert_merge_plantation_causemort(obj):
    uuid = obj.get('uuid')
    if not uuid:
        return 'error', None, 'missing uuid'
    defaults = _clean_obj(obj)

    # relations required: plantation & cause
    plantation_uuid = obj.get('plantation_uuid') or obj.get('plantation')
    cause_uuid = obj.get('cause_uuid') or obj.get('cause')

    if not plantation_uuid:
        return 'error', uuid, 'missing relation: plantation_uuid required'
    if not cause_uuid:
        return 'error', uuid, 'missing relation: cause_uuid required'

    try:
        defaults['plantation'] = Plantation.objects.get(uuid=plantation_uuid)
    except Plantation.DoesNotExist as e:
        return 'error', uuid, f'missing relation: {str(e)}'
    try:
        defaults['cause'] = CauseMort.objects.get(uuid=cause_uuid)
    except CauseMort.DoesNotExist as e:
        return 'error', uuid, f'missing relation: {str(e)}'

    # parse date_obs if present
    if 'date_obs' in defaults:
        defaults['date_obs'] = _parse_date_field(defaults['date_obs'])

    merge_fields = ['plantation', 'cause', 'date_obs']
    client_ts = _parse_datetime(obj.get('client_modified_at') or obj.get('modified_at') or obj.get('updated_at'))
    inst = Plantation_CauseMort.objects.filter(uuid=uuid).first()

    if not inst:
        try:
            create_kwargs = {f: defaults[f] for f in merge_fields if f in defaults}
            new = Plantation_CauseMort.objects.create(uuid=uuid, **create_kwargs)
            try:
                new.updated_at = timezone.now()
                new.save(update_fields=['updated_at'])
            except Exception:
                pass
            return 'created', uuid, None
        except Exception as e:
            logger.exception("plantation_causemort create failed %s", e)
            return 'error', uuid, str(e)

    server_ts = getattr(inst, 'updated_at', None)
    client_newer = False
    if client_ts and server_ts:
        client_newer = client_ts > server_ts
    elif client_ts and not server_ts:
        client_newer = True

    changed = False
    for f in merge_fields:
        if f not in defaults:
            continue
        incoming = defaults[f]
        current = getattr(inst, f, None)
        if current in (None, '', []):
            setattr(inst, f, incoming)
            changed = True
            continue
        if client_newer and incoming not in (None, ''):
            setattr(inst, f, incoming)
            changed = True
            continue

    if changed:
        try:
            inst.updated_at = timezone.now()
        except Exception:
            pass
        inst.save()
        return 'updated', uuid, None

    return 'noop', uuid, None



# ---------- API View ----------
class SyncAPIView(APIView):
    permission_classes = [AllowAny]

    @transaction.atomic
    def post(self, request):
        data = request.data or {}

        import json, sys, logging
        logger = logging.getLogger(__name__)
        # debug logs
        try:
            logger.info("SYNC endpoint received payload keys: %s", list(data.keys()))
            # counts per key
            counts = {k: len(data.get(k) or []) for k in ['especes', 'zones', 'traitements', 'defauts', 'plantations', 'suivis', 'plantation_defauts', 'plantation_causemorts', 'tailles', 'periodes', 'cause_morts']}
            logger.info("SYNC counts: %s", counts)
            # log first 2 items of each non-empty
            for k in counts:
                if counts[k] > 0:
                    logger.info("SYNC sample %s: %s", k, json.dumps((data.get(k) or [])[:2], default=str))
        except Exception as e:
            logger.exception("Error logging incoming payload: %s", e)

        report = {}
        errors = []

        # upsert simple for root tables
        def upsert_simple(model, items, key_name):
            created = 0; updated = 0; accepted = []; local_err = []
            for obj in items or []:
                uuid = obj.get('uuid')
                if not uuid:
                    local_err.append({'obj': obj, 'error': 'missing uuid'}); continue
                defaults = _clean_obj(obj)
                # Prevent client from overriding server timestamps
                defaults.pop('updated_at', None)
                defaults.pop('created_at', None)
                c, inst, err = _safe_update_or_create(model, uuid, defaults)
                if err:
                    local_err.append({'uuid': uuid, 'error': err})
                else:
                    accepted.append(uuid)
                    if c:
                        created += 1
                    else:
                        updated += 1
            return {'accepted': accepted, 'created': created, 'updated': updated}, local_err

        # Roots in correct order
        res, err = upsert_simple(Espece, data.get('especes'), 'especes'); report['especes'] = res; errors.extend(err)
        res, err = upsert_simple(Zone, data.get('zones'), 'zones'); report['zones'] = res; errors.extend(err)
        res, err = upsert_simple(Traitement, data.get('traitements'), 'traitements'); report['traitements'] = res; errors.extend(err)
        res, err = upsert_simple(Defaut, data.get('defauts'), 'defauts'); report['defauts'] = res; errors.extend(err)
        res, err = upsert_simple(CauseMort, data.get('cause_morts') or data.get('causeMort'), 'cause_morts'); report['cause_morts'] = res; errors.extend(err)
        res, err = upsert_simple(Periode, data.get('periodes'), 'periodes'); report['periodes'] = res; errors.extend(err)

        # Plantations (merge)
        acc = []; created = 0; updated = 0; local_err = []
        for obj in data.get('plantations', []) or []:
            action, uuid, err = upsert_merge_plantation(obj)
            if err:
                local_err.append({'uuid': uuid, 'error': err})
            else:
                acc.append(uuid)
                if action == 'created':
                    created += 1
                elif action == 'updated':
                    updated += 1
        report['plantations'] = {'accepted': acc, 'created': created, 'updated': updated}
        errors.extend(local_err)

        # Suivis
        acc = []; created = 0; updated = 0; local_err = []
        for obj in data.get('suivis', []) or []:
            action, uuid, err = upsert_merge_suivi(obj)
            if err:
                local_err.append({'uuid': uuid, 'error': err})
            else:
                acc.append(uuid)
                if action == 'created':
                    created += 1
                elif action == 'updated':
                    updated += 1
        report['suivis'] = {'accepted': acc, 'created': created, 'updated': updated}
        errors.extend(local_err)

        # Plantation_Defaut (merge sensible)
        acc = []; created = 0; updated = 0; local_err = []
        for obj in data.get('plantation_defauts', []) or []:
            action, uuid, err = upsert_merge_plantation_defaut(obj)
            if err:
                local_err.append({'uuid': uuid, 'error': err})
            else:
                if uuid:
                    acc.append(uuid)
                    if action == 'created':
                        created += 1
                    elif action == 'updated':
                        updated += 1
        report['plantation_defauts'] = {'accepted': acc, 'created': created, 'updated': updated}
        errors.extend(local_err)


        # Plantation_CauseMort (merge sensible)
        acc = []; created = 0; updated = 0; local_err = []
        for obj in data.get('plantation_causemorts', []) or []:
            action, uuid, err = upsert_merge_plantation_causemort(obj)
            if err:
                local_err.append({'uuid': uuid, 'error': err})
            else:
                if uuid:
                    acc.append(uuid)
                    if action == 'created':
                        created += 1
                    elif action == 'updated':
                        updated += 1
        report['plantation_causemorts'] = {'accepted': acc, 'created': created, 'updated': updated}
        errors.extend(local_err)


        # Tailles (merge)
        acc = []; created = 0; updated = 0; local_err = []
        for obj in data.get('tailles', []) or []:
            action, uuid, err = upsert_merge_taille(obj)
            if err:
                local_err.append({'uuid': uuid, 'error': err})
            else:
                acc.append(uuid)
                if action == 'created':
                    created += 1
                elif action == 'updated':
                    updated += 1
        report['tailles'] = {'accepted': acc, 'created': created, 'updated': updated}
        errors.extend(local_err)

        logger.info("SYNC report: %s", json.dumps(report))
        logger.info("SYNC errors sample: %s", json.dumps(errors[:10], default=str))

        return Response({'ok': True, 'report': report, 'errors': errors}, status=200)
