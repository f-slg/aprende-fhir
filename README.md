<p align="center">
  <img src="imagenes/logo.png" width="150" alt="logo de Aprende FHIR">
</p>

<h1 align="center">Aprende FHIR desde cero</h1>
<p align="center"><strong>Taller práctico de HL7 FHIR R4 con un caso clínico ecuatoriano</strong></p>
<p align="center">
  <a href="https://github.com/f-slg/aprende-fhir/actions/workflows/validar.yaml"><img src="https://github.com/f-slg/aprende-fhir/actions/workflows/validar.yaml/badge.svg" alt="Recursos validados"></a>
  <img src="https://img.shields.io/badge/FHIR-R4%20(4.0.1)-0F2233" alt="FHIR R4">
  <img src="https://img.shields.io/badge/idioma-espa%C3%B1ol-F2B705" alt="En español">
  <a href="https://doi.org/10.5281/zenodo.25549760"><img src="https://zenodo.org/badge/DOI/10.5281/zenodo.25549760.svg" alt="DOI 10.5281/zenodo.25549760"></a>
</p>
<p align="center">
  <a href="https://f-slg.github.io/aprende-fhir/"><strong>Abrir el sitio web del taller</strong></a>
</p>
<p align="center">
  <a href="#empieza-aquí">Empezar</a> ·
  <a href="#módulos">Módulos</a> ·
  <a href="CASO.md">El caso</a> ·
  <a href="GUIA-DE-ESTUDIO.md">Guía de estudio</a> ·
  <a href="PREPARACION.md">Preparar tu entorno</a> ·
  <a href="#in-english">In English</a>
</p>

---

Aprende FHIR haciendo: crearás, buscarás, corregirás y enlazarás **36 tipos de
recursos** siguiendo a un mismo paciente ficticio, desde su primera consulta
hasta el resumen internacional (IPS) que lleva de viaje.

- **Para quién:** profesionales de salud, epidemiólogos, estudiantes y equipos
  técnicos que se acercan por primera vez a FHIR. No hace falta saber programar.
- **Qué trae cada módulo:** una ficha de cada recurso, su construcción paso a
  paso, errores a propósito para aprender a leerlos y una autoevaluación.
- **Comprobado en cada cambio:** las 80 soluciones y sus 133 versiones
  intermedias pasan el [validador oficial de HL7](https://github.com/hapifhir/org.hl7.fhir.core),
  y el taller completo se ejecuta en un servidor [HAPI FHIR](https://hapifhir.io/).

> **Solo datos ficticios.** Si usas un servidor público, todo lo que envíes será
> visible para cualquiera: nunca subas datos reales de pacientes.

## Empieza aquí

1. **Conoce a Luis.** Lee [el caso](CASO.md): 46 años, una intoxicación
   alimentaria y, semanas después, un nódulo en la mama.
2. **Elige una herramienta** en la tabla de abajo. Si dudas, Postman.
3. **Haz el [módulo 01](modulos/01-fundamentos/README.md)** y sigue en orden.

### Elige tu camino

| | Ideal si... | Cómo empezar |
|---|---|---|
| **Postman** | Es tu primera vez con FHIR o no programas. Ves cada petición y cada respuesta. | Instala [Postman](https://www.postman.com/downloads/), importa [`postman/aprende-fhir.postman_collection.json`](postman/aprende-fhir.postman_collection.json) y ejecuta las peticiones en orden. Cada `POST` guarda el `id` creado para las siguientes. |
| **R / RStudio** | Trabajas con datos y quieres convertir los resultados en tablas. | Abre `aprende-fhir.Rproj`, instala `httr2`, `jsonlite` y `uuid`, y sigue [`r/primeros_pasos.R`](r/primeros_pasos.R). Con `source("r/taller.R")` ejecutas todo. |
| **curl** | Prefieres la terminal o quieres automatizar. | `curl/taller.sh` ejecuta todo el taller; `curl/taller.sh 05` solo hasta el módulo 05. Requiere `curl`, `jq` y Python 3. |

Los tres caminos usan los mismos archivos JSON y la misma lista de pasos
([`herramientas/pasos.json`](herramientas/pasos.json)).

Por defecto se usa el servidor público de HAPI FHIR. En
[Preparar tu entorno](PREPARACION.md) está cómo levantar el tuyo, trabajar desde
VS Code, limpiar los recursos de prueba y validar lo que escribas.

## Módulos

El taller tiene tres niveles y 20 módulos, que se siguen en orden.

**Nivel básico**

| | Módulo | Recursos | Aprendes a... |
|---|---|---|---|
| 01 | [Fundamentos](modulos/01-fundamentos/README.md) | CapabilityStatement, OperationOutcome | Qué es FHIR, los tipos de datos, la cardinalidad, la API REST y los dos tipos de error |
| 02 | [Patient](modulos/02-patient/README.md) | Patient | Construir un paciente paso a paso; crear, leer, buscar, actualizar y ver el historial |
| 03 | [Transacciones](modulos/03-transacciones/README.md) | Bundle `transaction` | Enviar varios recursos a la vez, todo o nada, sin duplicados |
| 04 | [Profesionales y organizaciones](modulos/04-profesionales-y-organizaciones/README.md) | Practitioner, Organization | Modelar a la médica y la jerarquía de establecimientos |
| 05 | [Diagnóstico y encuentro](modulos/05-diagnostico-y-encuentro/README.md) | Condition, Encounter | Codificar con CIE-10 y SNOMED CT y traer recursos con `_include` |
| 06 | [Observaciones](modulos/06-observaciones/README.md) | Observation | Signos vitales con LOINC y UCUM, y los tipos de `value[x]` |

**Nivel intermedio**

| | Módulo | Recursos | Aprendes a... |
|---|---|---|---|
| 07 | [Antecedentes](modulos/07-antecedentes/README.md) | AllergyIntolerance, MedicationStatement, FamilyMemberHistory | Registrar alergias, medicación habitual y antecedentes familiares |
| 08 | [Vacunación](modulos/08-vacunacion/README.md) | Immunization | Registrar vacunas aplicadas y diferidas, con lote y dosis del esquema |
| 09 | [Documentos clínicos](modulos/09-documentos-clinicos/README.md) | Composition, Bundle `document` | Crear un documento autocontenido e inmutable |
| 10 | [Órdenes y derivación](modulos/10-ordenes-y-derivacion/README.md) | Location, PractitionerRole, ServiceRequest | Pedir estudios, derivar y cerrar el ciclo orden → resultado con `_revinclude` |
| 11 | [Anatomía patológica](modulos/11-anatomia-patologica/README.md) | BodyStructure, Specimen, DiagnosticReport | Registrar una biopsia, corregir resultados y emitir un informe |
| 12 | [Plan y consentimiento](modulos/12-plan-y-consentimiento/README.md) | CareTeam, Goal, CarePlan, Consent | Registrar el comité de tumores, sus metas, el plan y el consentimiento informado |
| 13 | [Procedimientos](modulos/13-procedimientos/README.md) | Procedure | Registrar una cirugía con su motivo y resultado |
| 14 | [Citas](modulos/14-citas/README.md) | Schedule, Slot, Appointment, AppointmentResponse | Agendar, confirmar, cumplir y cancelar citas, y entender la caché del servidor |
| 15 | [Medicamentos](modulos/15-medicamentos/README.md) | MedicationRequest, MedicationAdministration | Prescribir, administrar y suspender un tratamiento |
| 16 | [Seguimiento](modulos/16-seguimiento/README.md) | Questionnaire, QuestionnaireResponse | Definir y responder un cuestionario, extraer datos y ver todo con `$everything` |

**Nivel avanzado**

| | Módulo | Recursos | Aprendes a... |
|---|---|---|---|
| 17 | [Búsquedas avanzadas y versiones](modulos/17-busquedas-y-versiones/README.md) | — | Tipos de parámetros, prefijos, modificadores, búsquedas encadenadas e inversas (`_has`), paginación, versiones y `If-Match` |
| 18 | [Terminologías y perfiles](modulos/18-terminologias-y-perfiles/README.md) | CodeSystem, ValueSet, StructureDefinition | `$lookup`, `$validate-code`, `$expand`, `$subsumes`; escribir un perfil y validar con `$validate` |
| 19 | [Resumen del paciente (IPS)](modulos/19-resumen-ips/README.md) | Composition IPS, Bundle `document` | Armar el IPS de Luis, usar `$document` y validar contra la guía oficial IPS |
| 20 | [SQL on FHIR](modulos/20-sql-on-fhir/README.md) | ViewDefinition | Convertir los recursos en tablas con `ViewDefinition`: `select`, `column`, `where`, `forEach` y `unionAll`, en R con fhirviews |

> **¿Quieres dominarlos, no solo recorrerlos?** La
> [**guía de estudio**](GUIA-DE-ESTUDIO.md) propone un plan de 22 semanas a
> 3-5 h, con criterios de dominio por módulo, cuatro checkpoints prácticos y
> 137 [**tarjetas de repaso espaciado**](https://f-slg.github.io/aprende-fhir/tarjetas/), en el navegador o en Anki.

## Colaborar

¿Encontraste un error o tienes una idea para un módulo nuevo? Abre un
[issue](https://github.com/f-slg/aprende-fhir/issues). También ayuda mucho que
hagas un módulo y cuentes dónde te trabaste, en el
[issue #2](https://github.com/f-slg/aprende-fhir/issues/2). En
[CONTRIBUTING.md](CONTRIBUTING.md) está cómo preparar y probar un cambio.

## Agradecimientos

- **Styp Canto Rondón** ([@stypcanto](https://github.com/stypcanto)), coautor: escribió el
  [módulo 20 sobre SQL on FHIR](modulos/20-sql-on-fhir/README.md), la
  [guía de estudio](GUIA-DE-ESTUDIO.md) y el banco de 137 tarjetas.
- [@barsham](https://github.com/barsham): probó el módulo 01 en el servidor
  público, encontró por qué no se podía repetir y verificó la corrección.

## Cómo citar

> Salas Guerrero, R. F., & Canto Rondón, S. (2026). *Aprende FHIR desde cero:
> taller práctico de HL7 FHIR R4 con un caso clínico ecuatoriano* (versión 1.0.0).
> Zenodo. <https://doi.org/10.5281/zenodo.25549761>

Ese DOI es el de la versión 1.0.0. Para citar el taller en general, usa
[10.5281/zenodo.25549760](https://doi.org/10.5281/zenodo.25549760), que lleva
siempre a la versión más reciente.

GitHub ofrece la cita en otros formatos con **Cite this repository**
([`CITATION.cff`](CITATION.cff)).

## In English

> *Aprende FHIR desde cero* ("Learn FHIR from scratch") is a
> hands-on HL7 FHIR R4 (4.0.1) workshop **in Spanish**. You create, search,
> fix and link **36 resource types** while following a single Ecuadorian
> patient, from the first visit to the International Patient Summary (IPS)
> they take abroad. Each module has a card per resource and exercises for
> Postman, R or curl (module 20 is R-only), and every R4 example resource is
> validated in CI.
> [Open the workshop site](https://f-slg.github.io/aprende-fhir/).

## Licencia y aviso

- El contenido del taller (textos, casos y recursos JSON) se distribuye bajo
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es): puedes
  usarlo y adaptarlo citando la fuente.
- El código (scripts de R, curl y herramientas) se distribuye bajo
  [licencia MIT](LICENSE).

HL7® y FHIR® son marcas registradas de Health Level Seven International. Este
taller es un proyecto educativo independiente y no implica afiliación ni aval
de HL7.

Autores: **Dr. Fabricio Salas Guerrero** y **Styp Canto Rondón**

Contacto: [LinkedIn](https://www.linkedin.com/in/fslg/) ·
[Más proyectos](https://github.com/f-slg)
