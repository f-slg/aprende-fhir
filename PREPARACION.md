# Preparar tu entorno

[Inicio](README.md) · [El caso](CASO.md) · [Módulos](README.md#módulos)

Cómo elegir servidor, llevar un registro de lo que creas, trabajar desde VS Code
y validar tus recursos.

## Los servidores

Por defecto se usa el servidor público de HAPI FHIR:
`https://hapi.fhir.org/baseR4` (variable `FHIRURL`). El módulo 18 usa además
el servidor de terminología de HL7, `https://tx.fhir.org/r4` (variable
`TXURL`). Para cambiarlos, edita las variables en Postman, o en R y curl:

```bash
FHIRURL=http://localhost:8080/fhir curl/taller.sh
```

Si tienes Docker o Podman puedes levantar tu propio servidor en un minuto:

```bash
docker run -p 8080:8080 hapiproject/hapi:latest
```

y usar `http://localhost:8080/fhir`.

## Guardar los ID y limpiar los recursos de prueba

Después de cada creación, guarda inmediatamente el `id` devuelto, el tipo de
recurso y la dirección del servidor, antes de enviar otra petición. Conserva
también los ID de intentos preliminares: los necesitarás para leer o borrar
exactamente lo que creaste. Las variables automáticas del taller no sustituyen
un registro de todos los intentos si repites pasos o cierras la sesión.

Los módulos 01, 06, 08, 12, 14, 15 y 19 incluyen recursos con errores intencionales
que se eliminan al terminar el ejercicio. Usa únicamente el ID de tu propia
respuesta de creación. Un borrado con `200` o `204` indica éxito; en HAPI, una
lectura posterior suele devolver `410`. No uses un ID de un error de duplicado
ni borres recursos encontrados solo por nombre o por la cédula ficticia
compartida. Si pierdes el ID, revisa la respuesta o el registro de tu cliente;
si no lo recuperas, deja la limpieza como no confirmada.

Conserva los recursos válidos del caso mientras avanzas: los módulos siguientes
los referencian. Los cuestionarios y recursos canónicos creados de forma
condicional pueden estar compartidos con otros participantes.

## Desde VS Code con Postman

El repositorio viene preconfigurado para VS Code. Ábrelo con
`code aprende-fhir` y acepta instalar las **extensiones recomendadas**
(Postman, R, vista previa de Mermaid y herramientas FHIR).

1. En la barra lateral, abre **Postman** e inicia sesión (la extensión usa tu
   cuenta de Postman, la gratuita basta).
2. Importa la colección **desde Postman web**. La extensión de VS Code puede
   fallar al importar colecciones ("Could not import collection"), pero usa tu
   misma cuenta: lo que importes en la web aparece solo en VS Code.
   - Abre <https://go.postman.co>, entra en **My Workspace** y pulsa **Import**
     (icono junto a *Collections*, o `Ctrl+O`). No uses el buscador de arriba.
   - Pega el enlace de la colección:
     `https://raw.githubusercontent.com/f-slg/aprende-fhir/main/postman/aprende-fhir.postman_collection.json`
   - Si prefieres partes más pequeñas, en `postman/niveles/` está la misma
     colección dividida en básico, intermedio y avanzado.
3. Importa también un entorno de la carpeta `postman/` (desde la web o desde
   la extensión, con **Import → File**; los entornos sí entran desde VS Code):
   - `hapi-publico.postman_environment.json`: servidor público de HAPI.
   - `hapi-local.postman_environment.json`: tu HAPI en `http://localhost:8080/fhir`.
4. Selecciona el entorno arriba a la derecha y ejecuta las peticiones en orden
   con **Send**. Cada `POST` guarda el `id` en el entorno seleccionado, así que
   los módulos siguientes (aunque estén en otra parte) ya lo encuentran. Para
   correrla entera, usa **Run** sobre la colección.

Con el README del módulo abierto a un lado (vista previa: `Ctrl+Shift+V`) y
Postman al otro, sigues la explicación y ejecutas cada paso sin salir del editor.

En **Terminal → Ejecutar tarea…** tienes atajos para lo demás:

| Tarea | Qué hace |
|---|---|
| HAPI local: iniciar / detener | Levanta o detiene un HAPI FHIR con Podman o Docker y espera a que responda |
| Taller: ejecutar la colección de Postman (newman) | Corre la colección completa desde la terminal y muestra qué paso falla |
| Taller: ejecutar con curl | `curl/taller.sh`, todo o hasta el módulo que elijas |
| Taller: ejecutar con R | `r/taller.R`, todo o hasta el módulo que elijas |
| Validar con el validador oficial de HL7 | `herramientas/validar.sh` |
| Actualizar pasos, fichas y colección de Postman | `herramientas/actualizar.py` |
| Sitio web: vista previa | El sitio en `http://127.0.0.1:8000` |

## Validar tus recursos

Cuando escribas tus propias soluciones, valídalas con el validador oficial de
HL7. Necesitas tener Java instalado:

```bash
herramientas/validar.sh
```

El script descarga el validador la primera vez y valida contra FHIR R4
(estructura, cardinalidades, reglas y códigos LOINC, SNOMED CT, CIE-10 y CVX)
todas las soluciones y versiones intermedias. Además comprueba que el
validador detecte cada error a propósito, y valida contra el **perfil del
taller** (módulo 18) y contra la **guía oficial IPS** (módulo 19). Agrega `--avisos` al final
para ver también las advertencias. También puedes validar un recurso suelto
en <https://validator.fhir.org/>.

## Preguntas frecuentes

**¿Por qué el servidor aceptó un recurso con errores?** Muchos servidores no
validan todo al guardar: descartan elementos desconocidos o aceptan recursos
a los que les falta algo obligatorio. El módulo 01 lo explica y cada módulo
tiene un error a propósito de cada tipo. Valida siempre tus recursos.

**¿Por qué aparece varias veces el mismo paciente?** Cada `POST` crea un
recurso nuevo. Si ejecutas el taller dos veces, tendrás dos "Luis". Es un
buen motivo para conocer la creación condicional del módulo 03. En HAPI
público, una creación idéntica también puede ser rechazada con `HAPI-2840`.
El UUID del módulo 01 resuelve la repetición de ese ejercicio; no hace
repetible automáticamente todo el taller. Para practicar de nuevo desde cero,
usa una instancia local nueva y conserva los ID de cada ejecución.

**¿Los códigos son reales?** Sí. LOINC, SNOMED CT, CIE-10 y UCUM son las
terminologías reales, y el validador revisa cada código y su nombre. Lo
ficticio son las personas, los identificadores y los establecimientos.

**¿Los `system` de los identificadores son oficiales?** No. Usamos direcciones
didácticas (`https://f-slg.github.io/aprende-fhir/sid/...`). En un proyecto
real se usan las que defina la guía de implementación nacional.
