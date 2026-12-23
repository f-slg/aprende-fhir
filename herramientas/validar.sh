#!/usr/bin/env bash
# Valida el taller con el validador oficial de HL7 FHIR (R4):
#   1. las soluciones y los pasos intermedios deben pasar sin errores;
#   2. los errores a propósito marcados con "validador": "falla" en
#      herramientas/pasos.json deben ser detectados;
#   3. contra los perfiles ("perfiles" en herramientas/pasos.json: el perfil del
#      taller y la guía IPS), lo indicado en "deben_pasar" debe pasar y los
#      errores a propósito de ese perfil deben ser detectados.
# Los marcadores {{variable}} se reemplazan por ids de ejemplo antes de validar.
#
# Uso: herramientas/validar.sh [--avisos]
#      VALIDATOR_JAR=/ruta/validator_cli.jar herramientas/validar.sh
set -euo pipefail
raiz="$(cd "$(dirname "$0")/.." && pwd)"
jar="${VALIDATOR_JAR:-$raiz/.validador/validator_cli.jar}"
if [ ! -f "$jar" ]; then
  mkdir -p "$(dirname "$jar")"
  echo "Descargando el validador oficial de HL7..."
  curl -sSL -o "$jar" https://github.com/hapifhir/org.hl7.fhir.core/releases/latest/download/validator_cli.jar
fi
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/correctos" "$tmp/errores"
preparar() { sed -E 's/\{\{\$?([A-Za-z0-9]+)\}\}/ej-\1/g' "$1" > "$2/$(basename "$1")"; }
for f in "$raiz"/modulos/*/soluciones/*.json "$raiz"/modulos/*/pasos/*.json; do
  preparar "$f" "$tmp/correctos"
done
python3 - "$raiz" <<'PY' > "$tmp/deben_fallar.txt"
import json, os, sys
raiz = sys.argv[1]
for p in json.load(open(os.path.join(raiz, "herramientas", "pasos.json"), encoding="utf-8"))["pasos"]:
    e = p.get("espera", {})
    if e.get("validador") == "falla" and "perfil" not in e:
        print(os.path.join(raiz, p["archivo"]))
PY
while read -r f; do preparar "$f" "$tmp/errores"; done < "$tmp/deben_fallar.txt"

# Ejecuta el validador sobre una carpeta. Si se cierra sin escribir resultados (no
# es lo mismo que encontrar errores), muestra el final de su registro y reintenta una vez.
ejecutar_validador() {   # carpeta memoria [opciones del validador...]
  local dir="$1" memoria="$2" intento; shift 2
  for intento in 1 2; do
    java -Duser.language=en "-Xmx$memoria" -jar "$jar" -version 4.0.1 -language en "$@" \
      "$dir"/*.json -output "$dir/resultado.json" > "$dir/validador.log" 2>&1 || true
    [ -s "$dir/resultado.json" ] && return 0
    echo "El validador terminó sin resultados (intento $intento). Final de su registro:" >&2
    tail -n 25 "$dir/validador.log" >&2
  done
  return 0   # sin resultado.json, el resumen siguiente falla
}
validar() { ejecutar_validador "$1" 2g; }
echo "== Soluciones y pasos intermedios (deben pasar)"
validar "$tmp/correctos"
estado=0
python3 "$raiz/herramientas/resumen_validacion.py" "$tmp/correctos/resultado.json" "$@" | grep -v '^OK ' || estado=$?
python3 "$raiz/herramientas/resumen_validacion.py" "$tmp/correctos/resultado.json" > /dev/null || estado=1

echo
echo "== Errores a propósito (el validador debe detectarlos)"
validar "$tmp/errores"
python3 "$raiz/herramientas/resumen_validacion.py" "$tmp/errores/resultado.json" --deben-fallar || estado=1

# 3. Perfiles
for perfil in $(python3 -c "import json,sys; print(' '.join(json.load(open(sys.argv[1]))['perfiles']))" "$raiz/herramientas/pasos.json"); do
  python3 - "$raiz" "$perfil" <<'PY' > "$tmp/perfil.txt"
import json, os, sys
raiz, nombre = sys.argv[1], sys.argv[2]
m = json.load(open(os.path.join(raiz, "herramientas", "pasos.json"), encoding="utf-8"))
p = m["perfiles"][nombre]
ig = p["ig"] if "#" in p["ig"] else os.path.join(raiz, p["ig"])
print(ig); print(p["perfil"])
for a in p["deben_pasar"]: print("pasa", os.path.join(raiz, a))
for x in m["pasos"]:
    if x.get("espera", {}).get("perfil") == nombre: print("falla", os.path.join(raiz, x["archivo"]))
PY
  ig=$(sed -n 1p "$tmp/perfil.txt"); url=$(sed -n 2p "$tmp/perfil.txt")
  for tipo in pasa falla; do
    dir="$tmp/perfil-$perfil-$tipo"; mkdir -p "$dir"
    grep "^$tipo " "$tmp/perfil.txt" | cut -d' ' -f2- | while read -r f; do preparar "$f" "$dir"; done
    ls "$dir"/*.json > /dev/null 2>&1 || continue
    echo
    if [ "$tipo" = pasa ]; then echo "== Perfil '$perfil': deben pasar"; else echo "== Perfil '$perfil': errores a propósito (deben detectarse)"; fi
    ejecutar_validador "$dir" 3g -ig "$ig" -profile "$url"
    if [ "$tipo" = pasa ]; then
      python3 "$raiz/herramientas/resumen_validacion.py" "$dir/resultado.json" || estado=1
    else
      python3 "$raiz/herramientas/resumen_validacion.py" "$dir/resultado.json" --deben-fallar || estado=1
    fi
  done
done
exit $estado
