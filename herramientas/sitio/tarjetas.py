"""Convierte herramientas/tarjetas.json en los datos de la página de repaso y en un
archivo de texto que Anki importa directamente. Lo llama construir.py."""
import html
import json
import os
import re


def a_html(texto):
    """El Markdown de las tarjetas (código, negrita y saltos de línea) como HTML seguro."""
    partes = re.split(r"`([^`]*)`", texto)
    for i, parte in enumerate(partes):
        parte = html.escape(parte, quote=False)
        partes[i] = f"<code>{parte}</code>" if i % 2 else parte
    unido = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", "".join(partes))
    return unido.replace("\n", "<br>")


def generar(raiz, destino, titulos):
    """titulos: {número de módulo: (título, carpeta)}"""
    with open(os.path.join(raiz, "herramientas", "tarjetas.json"), encoding="utf-8") as f:
        tarjetas = json.load(f)["tarjetas"]
    if len({t["id"] for t in tarjetas}) != len(tarjetas):
        raise SystemExit("Hay ids repetidos en herramientas/tarjetas.json")
    sin_modulo = {t["m"] for t in tarjetas} - set(titulos)
    if sin_modulo:
        raise SystemExit(f"Hay tarjetas de módulos que no existen: {sorted(sin_modulo)}")
    os.makedirs(destino, exist_ok=True)

    sitio = {"modulos": [{"n": n, "titulo": t, "carpeta": c} for n, (t, c) in sorted(titulos.items())],
             "tarjetas": [{"id": t["id"], "m": t["m"], "p": a_html(t["p"]), "r": a_html(t["r"])}
                          for t in tarjetas]}
    with open(os.path.join(destino, "tarjetas-sitio.json"), "w", encoding="utf-8") as f:
        json.dump(sitio, f, ensure_ascii=False)

    # El guid fijo permite que Anki actualice las tarjetas al importar una versión nueva.
    lineas = ["#separator:tab", "#html:true", "#deck:Aprende FHIR", "#guid column:1", "#tags column:4"]
    for t in tarjetas:
        campos = [f'aprende-fhir-{t["id"]}', a_html(t["p"]), a_html(t["r"]),
                  f'fhir::modulo-{t["m"]:02d} fhir::{t["tipo"]}']
        # Anki trata las comillas como delimitador: se entrecomilla y se duplican.
        lineas.append("\t".join('"' + c.replace("\t", " ").replace('"', '""') + '"' for c in campos))
    with open(os.path.join(destino, "aprende-fhir-anki.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(lineas) + "\n")
    return len(tarjetas)
