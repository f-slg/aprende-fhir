"""Ejecuta la colección completa de Postman con newman y falla si falla algún paso.

Igual que r/taller.R y curl/taller.sh, los pasos del servidor de terminología
externo (módulo 18) solo dan un aviso si ese servidor no responde.

Uso: FHIRURL=http://localhost:8080/fhir python3 herramientas/probar_postman.py
Requiere newman (npm install --global newman@6).
"""
import json
import os
import subprocess
import sys
import tempfile

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
url = os.environ.get("FHIRURL", "http://localhost:8080/fhir")

with open(os.path.join(RAIZ, "herramientas", "pasos.json"), encoding="utf-8") as f:
    pasos = json.load(f)["pasos"]
externos = {f'{p["id"]} · {p["nombre"]}' for p in pasos if p.get("servidor") == "terminologia"}

with tempfile.TemporaryDirectory() as tmp:
    informe = os.path.join(tmp, "informe.json")
    subprocess.run([os.environ.get("NEWMAN", "newman"), "run",
                    os.path.join(RAIZ, "postman", "aprende-fhir.postman_collection.json"),
                    "--env-var", f"FHIRURL={url}", "--timeout-request", "60000",
                    "--reporters", "cli,json", "--reporter-json-export", informe], check=False)
    if not os.path.exists(informe):
        sys.exit("newman no terminó: no hay informe.")
    with open(informe, encoding="utf-8") as f:
        ejecucion = json.load(f)["run"]

ejecutados = ejecucion["stats"]["requests"]["total"]
errores = []
for fallo in ejecucion["failures"]:
    nombre = (fallo.get("source") or {}).get("name", "?")
    mensaje = f'{nombre}: {fallo["error"].get("message", "")}'
    if nombre in externos:
        print("AVISO  servidor de terminología ·", mensaje)
    else:
        errores.append(mensaje)
if ejecutados != len(pasos):
    errores.append(f"se ejecutaron {ejecutados} peticiones y el taller tiene {len(pasos)} pasos")
for e in errores:
    print("ERROR ", e)
print(f"\n{ejecutados} peticiones, {len(errores)} errores.")
sys.exit(1 if errores else 0)
