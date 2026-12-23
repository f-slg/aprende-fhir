# Guía de estudio · Aprende FHIR

[Inicio](README.md) · [Módulos](README.md#módulos) · [Tarjetas de repaso](https://f-slg.github.io/aprende-fhir/tarjetas/)

> **Para quién es.** Para quien no quiere "haber hecho el taller", sino
> **dominarlo**: poder modelar un caso clínico en FHIR desde cero, sin mirar
> los ejemplos, y explicar cada decisión.
>
> **Ritmo previsto:** 3 a 5 horas por semana · **22 semanas** (unos 5 meses).
> **Tiempo de taller puro:** 23,6 horas. El resto es lo que convierte haberlo
> leído en saberlo.

## Por qué no basta con hacer los 20 módulos

Si sigues los módulos en orden copiando y pegando el JSON, en 24 horas habrás
terminado y en dos meses no recordarás la diferencia entre `clinicalStatus` y
`verificationStatus`. Es lo normal: **reconocer** un ejemplo correcto es
muchísimo más fácil que **producirlo**, y leer no entrena producir.

Esta guía añade tres cosas al taller:

1. **Reconstrucción sin mirar.** Después de cada módulo, vuelves a escribir el
   recurso principal desde cero, con la página cerrada.
2. **Repaso espaciado.** 137 tarjetas que vuelven a aparecer justo antes de
   que se te olviden, no cuando ya se te olvidaron.
3. **Criterios de dominio verificables.** Para cada módulo, una lista de cosas
   que **sabes hacer o no sabes hacer**. Sin autoengaño.

## El método, en cuatro reglas

**1. Produce antes de leer la solución.** En cada ejercicio, escribe tu
intento primero. Un intento fallido con la corrección delante vale más que
tres lecturas de la respuesta correcta.

**2. Cierra la página y reconstruye.** Al terminar un módulo, abre un archivo
en blanco y escribe el recurso principal de memoria. Luego compara con
`soluciones/`. Lo que te falte es exactamente lo que no sabías, y ahora lo
sabes.

**3. Provoca los errores tú mismo.** Los módulos 01, 06, 08, 12, 14, 15 y 19
traen errores a propósito. Haz más: quita un elemento obligatorio, cambia un
`system`, manda un número entre comillas. Aprender a leer un
`OperationOutcome` es la mitad del trabajo real.

**4. Explícalo en voz alta.** Si no puedes explicar por qué la alergia de Luis
no va dentro del Patient, no lo sabes todavía. Explicárselo a alguien (o a una
grabadora) encuentra los huecos que la lectura tapa.

> **Lo que no funciona:** releer el módulo, subrayar, ver el JSON y asentir.
> Da sensación de avance y no deja nada. Si una sesión no te costó esfuerzo,
> probablemente no aprendiste nada en ella.

## El mapa de dependencias

Los módulos no son independientes. Esto es lo que necesita cada uno, tomado de
su propia cabecera:

```mermaid
flowchart TD
    accTitle: Dependencias entre los módulos del taller
    accDescr: El módulo 01 es la base. Del 02 salen el 03 y el 04. El 05 necesita el 02 y el 04, el 06 el 05, y a partir de ahí las ramas se cruzan hasta los módulos avanzados 17 a 20, que necesitan todo lo anterior.
    M01["01 Fundamentos"] --> M02["02 Patient"]
    M02 --> M03["03 Transacciones"]
    M02 --> M04["04 Profesionales"]
    M02 --> M05["05 Diagnóstico y encuentro"]
    M04 --> M05
    M05 --> M06["06 Observaciones"]
    M05 --> M07["07 Antecedentes"]
    M06 --> M07
    M04 --> M08["08 Vacunación"]
    M05 --> M08
    M06 --> M09["09 Documentos"]
    M04 --> M10["10 Órdenes y derivación"]
    M07 --> M10
    M06 --> M11["11 Anatomía patológica"]
    M10 --> M11
    M10 --> M12["12 Plan y consentimiento"]
    M11 --> M12
    M11 --> M13["13 Procedimientos"]
    M12 --> M13
    M10 --> M14["14 Citas"]
    M11 --> M14
    M11 --> M15["15 Medicamentos"]
    M14 --> M15
    M15 --> M16["16 Seguimiento"]
    M16 --> AV["17 Búsquedas · 18 Terminologías<br/>19 IPS · 20 SQL on FHIR"]
```

Dos lecturas prácticas de este mapa:

- **El módulo 05 es el cuello de botella.** Casi todo lo clínico pasa por
  Condition y Encounter. Si lo dejas flojo, arrastras el problema nueve
  módulos.
- **Los cuatro avanzados necesitan el expediente completo.** No se pueden
  adelantar: el 17 busca sobre los 60 recursos de Luis, y el 20 los convierte
  en tablas. Si saltas al 17 sin haber creado el expediente, no tendrás sobre
  qué buscar.

---

## El plan, semana a semana

Cada semana son **3 a 5 horas**. La columna "taller" es el tiempo que declara
el módulo; el resto de la sesión es reconstrucción y repaso.

### Fase 0 · Preparación (semana 1, 2 h)

| Qué | Dónde |
|---|---|
| Elegir camino e instalar: Postman, R o curl | [Elige tu camino](README.md#elige-tu-camino) |
| Levantar tu propio HAPI con Docker o Podman | [Los servidores](PREPARACION.md#los-servidores) |
| Leer el caso clínico completo, de principio a fin | [El caso](CASO.md) |
| Abrir un cuaderno de ids: tipo, id, servidor | [Guardar los ID](PREPARACION.md#guardar-los-id-y-limpiar-los-recursos-de-prueba) |

> **Levanta tu propio servidor.** Son dos minutos y cambia la experiencia: en
> el público conviven los recursos de otros participantes y los recuentos de
> los ejercicios no cuadran. `docker run -p 8080:8080 hapiproject/hapi:latest`.

### Fase 1 · El núcleo (semanas 2-5, 16 h)

Seis módulos que son el 80 % de lo que usarás siempre.

| Semana | Módulos | Taller | Reconstruir sin mirar |
|---|---|---|---|
| 2 | 01 Fundamentos · 02 Patient | 1 h 45 | El Patient completo de Luis, con sus dos identificadores y las extensiones de apellidos |
| 3 | 03 Transacciones · 04 Profesionales | 1 h 25 | Un Bundle `transaction` que cree dos recursos enlazados con `urn:uuid:` |
| 4 | 05 Diagnóstico y encuentro | 1 h | La Condition de la intoxicación con sus dos estados, y el Encounter que la contiene |
| 5 | 06 Observaciones | 1 h 15 | El panel de presión arterial con sus dos `component` | 

Al terminar: **Checkpoint 1**.

### Fase 2 · El expediente (semanas 6-14, 36 h)

Diez módulos que construyen la historia completa. Es la fase larga: aquí se
abandona. Si una semana no puedes, **salta el repaso nuevo pero no las
tarjetas**.

| Semana | Módulos | Taller | Reconstruir sin mirar |
|---|---|---|---|
| 6 | 07 Antecedentes | 1 h 15 | La alergia a la penicilina, con criticidad y reacción |
| 7 | 08 Vacunación · 09 Documentos | 2 h | La vacuna diferida con su `statusReason` |
| 8 | 10 Órdenes y derivación | 1 h 30 | La ServiceRequest de la biopsia y el informe que la cumple con `basedOn` |
| 9 | 11 Anatomía patológica | 1 h 30 | El DiagnosticReport con su muestra y su conclusión |
| 10 | 12 Plan y consentimiento | 1 h 15 | El CarePlan con equipo, metas y actividades |
| 11 | 13 Procedimientos · 14 Citas | 1 h 55 | La cita, y su paso a `fulfilled` |
| 12 | 15 Medicamentos | 1 h 30 | La receta con su `Dosage` y la administración que la cumple |
| 13 | 16 Seguimiento | 1 h 15 | El QuestionnaireResponse con sus `linkId` |
| 14 | *Repaso de la fase* | — | **Checkpoint 2** |

### Fase 3 · El dominio (semanas 15-19, 20 h)

Aquí deja de tratarse de recursos sueltos y empieza a tratarse de sistemas.

| Semana | Módulo | Taller | Reconstruir sin mirar |
|---|---|---|---|
| 15 | 17 Búsquedas avanzadas y versiones | 1 h 30 | Cinco búsquedas de memoria: encadenada, `_has`, rango de fechas, `:missing`, paginación |
| 16 | 18 Terminologías y perfiles | 1 h 30 | Un perfil que exija categoría y código LOINC, y validarlo con `$validate` |
| 17 | 19 Resumen del paciente (IPS) | 1 h 30 | La Composition del IPS con sus tres secciones obligatorias |
| 18 | 20 SQL on FHIR | 1 h 30 | Un ViewDefinition de Observation con `where`, `constant` y `unionAll` |
| 19 | *Repaso de la fase* | — | **Checkpoint 3** |

### Fase 4 · Consolidación (semanas 20-22)

El taller ya no te enseña nada nuevo: ahora toca usarlo en algo que no sea el
caso de Luis.

| Semana | Qué |
|---|---|
| 20-21 | **Proyecto propio** (abajo): un caso clínico tuyo, modelado de cero |
| 22 | **Checkpoint 4** y plan de mantenimiento |

---

## Qué significa "dominar" cada módulo

No es haberlo leído. Es poder hacer estas cosas **con la página cerrada**.
Marca solo lo que realmente puedes hacer hoy.

### Nivel básico

| Módulo | Lo dominas cuando puedes... |
|---|---|
| **01** Fundamentos | Explicar la diferencia entre `id` e `identifier` · escribir un `valueQuantity` correcto de memoria · decir qué significa `0..*` y cómo se escribe con un solo valor · explicar por qué un `201` no garantiza que el recurso sea válido |
| **02** Patient | Escribir el Patient de Luis de cero con sus dos identificadores · explicar qué se pierde en un `PUT` incompleto y por qué · buscar un paciente por identificador sin confundirlo con un homónimo · decir dónde **no** va la información clínica |
| **03** Transacciones | Enviar una transacción a la dirección correcta · enlazar dos recursos nuevos con `urn:uuid:` · elegir entre `transaction` y `batch` y justificarlo · evitar un duplicado con `ifNoneExist` |
| **04** Profesionales | Decidir entre Practitioner y PractitionerRole · decidir entre Organization y Location · construir una jerarquía con `partOf` · explicar por qué el orden de creación importa |
| **05** Diagnóstico y encuentro | Codificar un diagnóstico en CIE-10 y SNOMED en un mismo `CodeableConcept` · poner los estados correctos a una sospecha diagnóstica · explicar qué es `[x]` en `onset[x]` · traer los diagnósticos de un Encounter con `_include` |
| **06** Observaciones | Escribir un signo vital que cumpla el perfil · explicar `unit` frente a `code` · decidir cuándo usar `component` · escribir un panel de presión arterial de memoria |

### Nivel intermedio

| Módulo | Lo dominas cuando puedes... |
|---|---|
| **07** Antecedentes | Elegir entre MedicationStatement y MedicationRequest · distinguir `criticality` de `reaction.severity` · decidir cuántos FamilyMemberHistory hacen falta · explicar qué se gana codificando los antecedentes |
| **08** Vacunación | Registrar una dosis no aplicada con su motivo · explicar por qué `status` es un modificador · indicar qué dosis del esquema es · decir qué cambia al transcribir de un carné de papel |
| **09** Documentos | Explicar por qué un documento no cambia cuando cambia el recurso original · ordenar las entradas de un Bundle `document` · justificar los `urn:uuid:` · enviar documento y transacción a las direcciones correctas |
| **10** Órdenes y derivación | Escribir una ServiceRequest con su `requester` correcto · cerrar el ciclo orden → resultado con `basedOn` · distinguir `performerType` de `performer` · recuperar los resultados de una orden con `_revinclude` |
| **11** Anatomía patológica | Corregir un resultado conservando el rastro · distinguir `bodySite` de un BodyStructure · armar un DiagnosticReport completo · enlazar un diagnóstico con su sustento |
| **12** Plan y consentimiento | Distinguir un CarePlan `plan` de una ServiceRequest `order` · explicar los dos estados de Goal · registrar una negativa del paciente · armar un CareTeam con roles |
| **13** Procedimientos | Decidir entre Procedure y ServiceRequest sin dudar · enlazar un procedimiento con su diagnóstico · completar `outcome`, `followUp` y `complication` |
| **14** Citas | Explicar la diferencia entre Slot y Appointment · recorrer los estados de una cita hasta `fulfilled` · marcar el cupo como ocupado · diagnosticar una búsqueda que devuelve datos viejos |
| **15** Medicamentos | Enlazar administración y orden con `request` · escribir un `Dosage` con texto y datos estructurados · suspender una receta correctamente · justificar una dosis con `supportingInformation` |
| **16** Seguimiento | Distinguir Questionnaire de QuestionnaireResponse · enlazar respuestas por `linkId` · extraer un dato como Observation con `derivedFrom` · explicar para qué sirve la `url` canónica |

### Nivel avanzado

| Módulo | Lo dominas cuando puedes... |
|---|---|
| **17** Búsquedas y versiones | Escribir una búsqueda encadenada y una inversa sin consultar · elegir el prefijo correcto para un rango · usar `:missing` para auditar calidad de registro · paginar siguiendo `next` · resolver un `409` de `If-Match` |
| **18** Terminologías y perfiles | Distinguir CodeSystem de ValueSet · elegir entre `$lookup`, `$expand`, `$validate-code` y `$subsumes` · escribir un perfil que restrinja un recurso · leer los `issue` de un `$validate` |
| **19** IPS | Nombrar las tres secciones obligatorias y sus códigos LOINC · explicar por qué no se omite una sección vacía · completar lo que le falta a un `$document` · explicar por qué la base no detecta el error |
| **20** SQL on FHIR | Escribir un ViewDefinition de cero · decidir entre `forEach` y `forEachOrNull` y justificar el impacto en el denominador · alinear las ramas de un `unionAll` · unir dos tablas por sus claves · diagnosticar una columna vacía |

## Los cuatro checkpoints

No son cuestionarios: son **ejercicios prácticos** con el servidor delante. Si
no pasas uno, el problema está en los módulos de esa fase, no en el
checkpoint.

### Checkpoint 1 · El núcleo (fin de la semana 5)

Con un servidor **limpio** y sin mirar ninguna solución:

1. Registra a un paciente nuevo (inventa los datos, cédula empezando por `99`)
   con dos identificadores y dirección.
2. Créalo junto con su médica y el hospital en **una sola transacción**,
   enlazados con `urn:uuid:`.
3. Regístrale una consulta con un diagnóstico codificado en CIE-10 **y**
   SNOMED, con `clinicalStatus` y `verificationStatus` coherentes.
4. Añade cuatro signos vitales, uno de ellos presión arterial con componentes.
5. Busca sus observaciones por la cédula, **sin usar el `id`** del paciente.

**Lo pasas si:** todo se creó sin errores, la presión tiene dos `component` y
la búsqueda por cédula devuelve las observaciones.

### Checkpoint 2 · El expediente (fin de la semana 14)

6. Al paciente del checkpoint 1, añádele una alergia con criticidad, una
   medicación habitual y un antecedente familiar.
7. Pide un estudio con una ServiceRequest y **cierra el ciclo**: emite el
   informe con `basedOn`, y recupéralo desde la orden con `_revinclude`.
8. Corrige un resultado con `PUT` y `amended`, y demuestra con `_history` que
   la versión anterior sigue ahí.
9. Agenda una cita, márcala como cumplida y marca su cupo como ocupado.
10. Prescribe un medicamento, regístralo como administrado y después
    suspéndelo con su motivo.

**Lo pasas si:** el ciclo orden → resultado se recorre en los dos sentidos y
el historial del resultado corregido tiene dos versiones.

### Checkpoint 3 · El dominio (fin de la semana 19)

11. Escribe cinco búsquedas de memoria: una encadenada, una con `_has`, un
    rango de fechas, una con `:missing` y una paginada.
12. Escribe un perfil que exija categoría y código LOINC en una Observation, y
    valida contra él un recurso correcto y uno incorrecto.
13. Arma el IPS de tu paciente con las tres secciones obligatorias y valídalo
    contra la guía oficial.
14. Escribe un ViewDefinition que saque una tabla de los signos vitales de tu
    paciente, con la presión arterial ya separada en dos filas.

**Lo pasas si:** el perfil rechaza el recurso incorrecto por el motivo
correcto, el IPS valida contra la guía, y la vista devuelve una fila por
medición.

### Checkpoint 4 · El examen final (semana 22)

**Sin ningún archivo del taller abierto**, modela un caso clínico completo que
no sea el de Luis: paciente, profesional, organización, atención,
diagnóstico, observaciones, tratamiento y resumen. Mínimo 15 recursos
enlazados. Después, extrae una tabla con una vista y valida todo con el
validador oficial.

**Lo pasas si:** el validador no reporta errores y puedes explicar cada
decisión de modelado: por qué ese recurso y no otro, por qué ese código, por
qué esa referencia.

---

## El repaso espaciado

Las 137 tarjetas se repasan en la [**página de tarjetas**](https://f-slg.github.io/aprende-fhir/tarjetas/),
que recuerda en tu navegador cuándo toca cada una. El banco completo está en
[`herramientas/tarjetas.json`](herramientas/tarjetas.json):
64 son las autoevaluaciones de los propios módulos y 73 cubren lo que los
resúmenes dan por sabido.

| Módulos | Tarjetas | | Módulos | Tarjetas |
|---|---|---|---|---|
| 01 Fundamentos | 10 | | 11 Anatomía patológica | 7 |
| 02 Patient | 8 | | 12 Plan y consentimiento | 5 |
| 03 Transacciones | 6 | | 13 Procedimientos | 4 |
| 04 Profesionales | 5 | | 14 Citas | 6 |
| 05 Diagnóstico y encuentro | 7 | | 15 Medicamentos | 6 |
| 06 Observaciones | 7 | | 16 Seguimiento | 6 |
| 07 Antecedentes | 5 | | 17 Búsquedas y versiones | 10 |
| 08 Vacunación | 6 | | 18 Terminologías y perfiles | 7 |
| 09 Documentos | 6 | | 19 IPS | 6 |
| 10 Órdenes y derivación | 6 | | 20 SQL on FHIR | 14 |

**Cómo se usan.** Diez minutos al principio de cada sesión, antes de abrir el
módulo nuevo. Nunca al final, cuando ya estás cansado.

**La regla de oro: responde en voz alta antes de dar la vuelta a la tarjeta.**
Si te la quedas mirando pensando "sí, esto me suena", no cuenta. El esfuerzo
de recuperar es lo que fija el recuerdo; reconocer la respuesta no hace nada.

**El intervalo.** Cada tarjeta vuelve según lo bien que la respondiste:

| Cómo respondiste | Cuándo vuelve |
|---|---|
| No la sabía | En la misma sesión |
| Me costó | 1 día |
| Bien | 3 días, luego 1 semana, 2 semanas, 1 mes... |

La página de tarjetas aplica estos intervalos por ti (después del mes, 2 y 3
meses). Si prefieres [Anki](https://apps.ankiweb.net/), descarga desde ahí el
archivo listo para importar; Anki calcula sus propios intervalos según cómo
respondas. En papel, tres montones (hoy / esta semana / este mes) funcionan
casi igual de bien.

**Después de las 22 semanas:** quince minutos de tarjetas una vez por semana
mantienen los 20 módulos vivos. Es muchísimo menos esfuerzo que volver a
aprenderlos.

## Proyectos de consolidación

El taller usa un solo caso. Dominar FHIR es poder modelar **otro**. Elige uno
según lo que hagas:

| Si trabajas en... | Proyecto |
|---|---|
| **Atención clínica** | Modela una consulta real tuya, anonimizada, de principio a fin: desde el registro del paciente hasta la receta. Valídalo todo. |
| **Epidemiología / salud pública** | Toma una ficha de notificación obligatoria de tu país y conviértela en recursos FHIR. Después extrae con una vista la tabla que hoy llenas a mano. |
| **Sistemas / integración** | Coge una tabla de tu base de datos y escribe el mapeo a FHIR: qué columna va a qué elemento, qué códigos faltan, qué referencias no existen. El módulo 20 y `fhir_desde_sql()` hacen justo esto. |
| **Investigación** | Define un `ViewDefinition` para la tabla analítica de un estudio tuyo, con sus criterios de inclusión en el `where`. |
| **Gestión / docencia** | Escribe una guía de implementación mínima: dos perfiles, un ValueSet y los identificadores de tu institución. |

**El criterio de éxito es el mismo en todos:** que el validador oficial no
reporte errores y que puedas defender cada decisión de modelado ante alguien
que pregunte "¿y por qué no lo pusiste aquí?".

## Señales de que todavía no lo dominas

Son todas normales a mitad de camino. Son un problema solo si siguen ahí al
final.

- Copias un recurso parecido y lo editas, en vez de escribirlo de cero.
- Ante un dato nuevo, no sabes en qué recurso va y buscas en qué módulo salía.
- Lees un `OperationOutcome` y no sabes si el problema es tuyo o del servidor.
- Confundes qué recurso es la **orden** y cuál el **resultado**.
- No distingues los pares de estados: `clinicalStatus`/`verificationStatus`,
  `lifecycleStatus`/`achievementStatus`, `status`/`intent`.
- Recuerdas que algo "llevaba una extensión", pero no por qué.
- Escribes un número entre comillas, o una coma decimal.

Si reconoces varias, no avances de fase: vuelve a los módulos implicados y
reconstruye sus recursos sin mirar.

## Qué viene después del módulo 20

| Siguiente paso | Dónde |
|---|---|
| La especificación, ya como referencia y no como muro | <https://hl7.org/fhir/R4/> |
| Las guías de implementación de tu país | Buscar "guía de implementación FHIR" + tu país |
| SQL on FHIR a fondo, con su suite de pruebas | <https://sql-on-fhir.org/> · `vignette("vistas", package = "fhirviews")` |
| Análisis y construcción de recursos desde R | [fhirviews](https://github.com/f-slg/fhirviews) |
| Certificación HL7 FHIR | <https://www.hl7.org/certification/> |
| La comunidad donde se resuelven las dudas reales | <https://chat.fhir.org> |

## Registro de avance

Copia esta tabla a tu cuaderno y rellénala. La columna que importa es la
última.

| # | Módulo | Hecho | Reconstruido sin mirar | Tarjetas en verde |
|---|---|:---:|:---:|:---:|
| 01 | Fundamentos | ☐ | ☐ | ☐ |
| 02 | Patient | ☐ | ☐ | ☐ |
| 03 | Transacciones | ☐ | ☐ | ☐ |
| 04 | Profesionales y organizaciones | ☐ | ☐ | ☐ |
| 05 | Diagnóstico y encuentro | ☐ | ☐ | ☐ |
| 06 | Observaciones | ☐ | ☐ | ☐ |
| — | **Checkpoint 1** | ☐ | | |
| 07 | Antecedentes | ☐ | ☐ | ☐ |
| 08 | Vacunación | ☐ | ☐ | ☐ |
| 09 | Documentos clínicos | ☐ | ☐ | ☐ |
| 10 | Órdenes y derivación | ☐ | ☐ | ☐ |
| 11 | Anatomía patológica | ☐ | ☐ | ☐ |
| 12 | Plan y consentimiento | ☐ | ☐ | ☐ |
| 13 | Procedimientos | ☐ | ☐ | ☐ |
| 14 | Citas | ☐ | ☐ | ☐ |
| 15 | Medicamentos | ☐ | ☐ | ☐ |
| 16 | Seguimiento | ☐ | ☐ | ☐ |
| — | **Checkpoint 2** | ☐ | | |
| 17 | Búsquedas avanzadas y versiones | ☐ | ☐ | ☐ |
| 18 | Terminologías y perfiles | ☐ | ☐ | ☐ |
| 19 | Resumen del paciente (IPS) | ☐ | ☐ | ☐ |
| 20 | SQL on FHIR | ☐ | ☐ | ☐ |
| — | **Checkpoint 3** | ☐ | | |
| — | **Proyecto propio** | ☐ | | |
| — | **Checkpoint 4** | ☐ | | |

---

> **Si solo te llevas una cosa de esta guía:** cierra la página y escribe el
> recurso de memoria. Todo lo demás —el calendario, las fases, los
> checkpoints— existe para que hagas eso con regularidad.
