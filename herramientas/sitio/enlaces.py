"""Busca enlaces internos rotos (archivos y anclas) en el sitio ya construido."""
import glob
import os
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit


class Pagina(HTMLParser):
    def __init__(self, archivo):
        super().__init__()
        self.enlaces, self.ids = [], set()
        with open(archivo, encoding="utf-8") as f:
            self.feed(f.read())

    def handle_starttag(self, etiqueta, atributos):
        atributos = dict(atributos)
        self.ids.update(v for v in (atributos.get("id"), atributos.get("name")) if v)
        self.enlaces += [atributos[a] for a in ("href", "src") if atributos.get(a)]


def rotos(sitio):
    paginas = {os.path.realpath(p): Pagina(p)
               for p in glob.glob(os.path.join(sitio, "**", "*.html"), recursive=True)
               if os.path.basename(p) != "404.html"}
    resultado = []
    for archivo, pagina in paginas.items():
        for enlace in sorted(set(pagina.enlaces)):
            partes = urlsplit(enlace)
            if partes.scheme or partes.netloc or partes.path.startswith("/"):
                continue
            destino = archivo
            if partes.path:
                destino = os.path.realpath(os.path.join(os.path.dirname(archivo), unquote(partes.path)))
                if os.path.isdir(destino):
                    destino = os.path.join(destino, "index.html")
            ancla = unquote(partes.fragment)
            falta_ancla = (ancla and not ancla.startswith("__") and destino in paginas
                           and ancla not in paginas[destino].ids)
            if not os.path.exists(destino) or falta_ancla:
                resultado.append((os.path.relpath(archivo, os.path.realpath(sitio)), enlace))
    return resultado
