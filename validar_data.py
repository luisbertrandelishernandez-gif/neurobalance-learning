# -*- coding: utf-8 -*-
"""
Validador de datos JSON para NeuroBalance Learning (Tarea G2)
Verifica integridad de todos los archivos de datos.
"""
import json
import sys
import os

def main():
    base = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(base, 'data')
    errors = []
    warnings = []

    # G2.1 - Validar curso.json
    print("=== Validando curso.json ===")
    try:
        with open(os.path.join(data_dir, 'curso.json'), 'r', encoding='utf-8') as f:
            curso = json.load(f)
        modulos = curso.get('modulos', [])
        assert len(modulos) == 4, f"Se esperan 4 modulos, hay {len(modulos)}"
        total_lecciones = 0
        for mod in modulos:
            lecs = mod.get('lecciones', [])
            assert len(lecs) >= 3, f"Modulo {mod['id']} tiene {len(lecs)} lecciones (minimo 3)"
            for lec in lecs:
                assert lec.get('fuente_uuid') or lec.get('fuente_nombre'), f"Leccion {lec['id']} sin fuente"
                assert len(lec.get('contenido', '')) > 100, f"Leccion {lec['id']} contenido muy corto"
            total_lecciones += len(lecs)
        print(f"  OK: {len(modulos)} modulos, {total_lecciones} lecciones")
    except FileNotFoundError:
        errors.append("curso.json NO EXISTE")
        print("  ERROR: archivo no encontrado")
    except Exception as e:
        errors.append(f"curso.json: {e}")
        print(f"  ERROR: {e}")

    # G2.2 - Validar tests_preguntas.json
    print("\n=== Validando tests_preguntas.json ===")
    try:
        with open(os.path.join(data_dir, 'tests_preguntas.json'), 'r', encoding='utf-8') as f:
            tests = json.load(f)
        total_preguntas = 0
        for mid, mdata in tests.get('modulos', {}).items():
            pregs = mdata.get('preguntas', [])
            for q in pregs:
                assert len(q.get('opciones', {})) == 4, f"Pregunta {q['id']}: no tiene 4 opciones"
                assert q['respuesta_correcta'] in q['opciones'], f"Pregunta {q['id']}: respuesta invalida"
                assert q.get('nivel') in ('facil', 'medio', 'dificil'), f"Pregunta {q['id']}: nivel invalido"
            total_preguntas += len(pregs)
        assert total_preguntas >= 40, f"Solo {total_preguntas} preguntas (minimo 40)"
        print(f"  OK: {total_preguntas} preguntas validadas")
    except Exception as e:
        errors.append(f"tests_preguntas.json: {e}")
        print(f"  ERROR: {e}")

    # G2.3 - Validar casos_generados.json
    print("\n=== Validando casos_generados.json ===")
    try:
        with open(os.path.join(data_dir, 'casos_generados.json'), 'r', encoding='utf-8') as f:
            casos = json.load(f)
        patrones_validos = {'P1','P4','P5','P9','P10','P14','P-CRONO','P-GAIN','P-MIX'}
        patron_count = {}
        for caso in casos['casos']:
            p = caso['patron_correcto']
            assert p in patrones_validos, f"Patron invalido: {p} en {caso['caso_id']}"
            patron_count[p] = patron_count.get(p, 0) + 1
            hrv = caso['hrv_metricas']
            assert hrv.get('RMSSD_ms', 0) > 0, f"{caso['caso_id']}: RMSSD invalido"
            assert hrv.get('FC_media_lpm', 0) > 30, f"{caso['caso_id']}: FC invalida"
        total = len(casos['casos'])
        assert total >= 40, f"Solo {total} casos (minimo 40)"
        print(f"  OK: {total} casos validados")
        print(f"  Distribucion: {patron_count}")
    except Exception as e:
        errors.append(f"casos_generados.json: {e}")
        print(f"  ERROR: {e}")

    # G2.4 - Validar patrones_fichas.json
    print("\n=== Validando patrones_fichas.json ===")
    try:
        with open(os.path.join(data_dir, 'patrones_fichas.json'), 'r', encoding='utf-8') as f:
            fichas = json.load(f)
        assert len(fichas['fichas']) == 9, f"Se esperan 9 fichas, hay {len(fichas['fichas'])}"
        for f in fichas['fichas']:
            assert f.get('criterios_numericos_clave'), f"Ficha {f['id']} sin criterios"
            assert f.get('tratamiento_principal'), f"Ficha {f['id']} sin tratamiento"
        print(f"  OK: {len(fichas['fichas'])} fichas")
    except Exception as e:
        errors.append(f"patrones_fichas.json: {e}")
        print(f"  ERROR: {e}")

    # G2.5 - Validar biblioteca_papers.json
    print("\n=== Validando biblioteca_papers.json ===")
    try:
        with open(os.path.join(data_dir, 'biblioteca_papers.json'), 'r', encoding='utf-8') as f:
            papers = json.load(f)
        total = len(papers.get('papers', []))
        if total >= 5:
            print(f"  OK: {total} papers")
        else:
            if papers.get('estado') == 'SEMILLA':
                warnings.append("Biblioteca en estado SEMILLA (esperado)")
                print(f"  WARN: {total} papers (estado SEMILLA - esperado)")
            else:
                warnings.append(f"Solo {total} papers")
                print(f"  WARN: solo {total} papers")
    except Exception as e:
        errors.append(f"biblioteca_papers.json: {e}")
        print(f"  ERROR: {e}")

    # Resumen
    print("\n" + "=" * 50)
    if errors:
        print(f"ERRORES: {len(errors)}")
        for e in errors:
            print(f"  - {e}")
        sys.exit(1)
    else:
        print("VALIDACION COMPLETA - TODO OK")
        if warnings:
            print(f"Warnings: {len(warnings)}")
            for w in warnings:
                print(f"  - {w}")
        sys.exit(0)

if __name__ == '__main__':
    main()