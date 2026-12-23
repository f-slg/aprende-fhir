# Módulo 20 · SQL on FHIR: de recursos a tablas

[← Módulo 19](../19-resumen-ips/README.md) · [Inicio](../../README.md)

> **Nivel:** avanzado · **Duración:** 90 minutos · **Necesitas:** módulos 01 a 19
> (este módulo consulta el expediente completo de Luis) y R.
> No tiene camino de Postman ni de curl: lee [por qué](#por-qué-este-módulo-solo-tiene-camino-de-r).

## Lo que vas a aprender

1. Qué es un **ViewDefinition** y por qué no es un recurso de FHIR R4.
2. A leer y escribir su estructura: `resource`, `select`, `column`, `where`
   y `constant`.
3. A construir una vista **paso a paso**, de una columna a una tabla completa.
4. A multiplicar filas con **`forEach`** y a conservar las vacías con
   **`forEachOrNull`**.
5. A unir ramas con **`unionAll`** para aplanar paneles como la presión
   arterial.
6. A enlazar tablas entre sí con **`getResourceKey()`** y
   **`getReferenceKey()`**.
7. A **leer los errores** del validador de vistas, y a distinguir un error de
   un aviso.

## La historia

El expediente de Luis ya está completo: 60 recursos, de la primera consulta
al IPS. Hasta ahora lo recorriste recurso por recurso, leyendo JSON.

Ahora llega otra pregunta. La unidad de epidemiología del hospital prepara el
informe trimestral y necesita **una tabla**: una fila por paciente, otra por
signo vital, otra por diagnóstico. No quiere JSON anidado; quiere algo que
entre en una hoja de cálculo, en un gráfico y en una consulta SQL.

Podrías escribir un script que recorra el JSON y arme la tabla. El problema
es que ese script solo sirve para ti: no se puede revisar, no se puede
compartir y, cuando el informe cambie, hay que tocar código.

**SQL on FHIR** resuelve eso. Describes la tabla **una vez**, en un archivo
JSON llamado `ViewDefinition`, y ese archivo lo ejecuta cualquier
implementación compatible: fhirviews en R, Pathling en Spark, Aidbox en
PostgreSQL. La definición viaja; el motor cambia.

> **Esto ya no es la API REST.** Los módulos 01 a 19 tratan de cómo se
> **guardan y se buscan** los recursos. Este trata de cómo se **analizan**.
> Son dos mundos que se tocan: la vista se alimenta de lo que devuelve la
> búsqueda.

---

## Ficha del recurso: ViewDefinition

**¿Qué es?** La descripción **portable** de cómo convertir recursos FHIR
(árboles JSON) en una tabla plana: qué tipo de recurso leer, qué filas
producir y qué columnas tiene cada fila.

**¿Para qué se usa?** Para análisis, investigación, vigilancia
epidemiológica, tableros e informes. Es el puente entre FHIR y las
herramientas que trabajan con tablas: SQL, R, Python, una hoja de cálculo.

**¿Cuándo usar otra cosa?**

- Para **obtener** los recursos del servidor, una búsqueda (módulo 17). La
  vista no busca: transforma lo que ya tienes.
- Para extraer **un solo dato** de **un solo recurso**, una expresión
  FHIRPath suelta. La vista se justifica cuando quieres una tabla repetible.
- Para validar estructura o terminología, `$validate` y los perfiles
  (módulo 18). Una vista no valida nada.

> **Ojo: no es un recurso de FHIR R4.** `ViewDefinition` está definido en la
> guía de implementación [SQL on FHIR](https://sql-on-fhir.org/), no en la
> especificación base. Por eso:
>
> - no lo encuentras en <https://hl7.org/fhir/R4/resourcelist.html>;
> - el validador oficial de HL7 que usa el taller
>   (`herramientas/validar.sh`) **no** lo revisa, y por eso las vistas de
>   este módulo viven en `vistas/` y no en `soluciones/`;
> - quien lo valida es el motor: en R, `vista_validar()`.
>
> La ficha que sigue está escrita a mano desde la especificación de SQL on
> FHIR. Las de los módulos 01 a 19 se generan desde el paquete oficial de
> R4, que no contiene este tipo.

**Elementos principales**

| Elemento | Cardinalidad | Tipo | Para qué |
|---|---|---|---|
| `resourceType` | 0..1 | `string` | Siempre `"ViewDefinition"` |
| `name` | 0..1 | `string` | Nombre de la tabla; debe ser válido como identificador |
| `title` | 0..1 | `string` | Nombre legible |
| `description` | 0..1 | `markdown` | Qué contiene cada fila (escríbelo: es la documentación de la tabla) |
| `status` | 1..1 | `code` | `draft`, `active`, `retired`, `unknown` |
| **`resource`** | **1..1** | `code` | **El tipo de recurso que lee la vista.** Los demás se ignoran |
| `constant` | 0..* | — | Valores con nombre, que las expresiones usan como `%nombre` |
| **`select`** | **1..*** | — | **Qué filas y qué columnas produce** |
| `where` | 0..* | — | Condiciones FHIRPath: solo pasan los recursos que las cumplen **todas** |

## Ficha: qué hay dentro de un `select`

Un `select` responde dos preguntas: **cuántas filas** y **qué columnas**.

| Elemento | Cardinalidad | Qué hace |
|---|---|---|
| `column` | 0..* | Las columnas de este nivel |
| `select` | 0..* | Selecciones anidadas; sus filas se combinan con las de este nivel |
| `forEach` | 0..1 | Una fila por cada elemento que devuelve la expresión. Si no devuelve ninguno, **el recurso desaparece** de la tabla |
| `forEachOrNull` | 0..1 | Igual, pero si no devuelve ninguno deja **una fila con las columnas vacías** |
| `unionAll` | 0..* | Apila las filas de varias ramas. Todas deben producir **las mismas columnas, en el mismo orden** |
| `repeat` | 0..1 | Recorre una estructura que se anida en sí misma (los `item` de un Questionnaire, por ejemplo) |

Un mismo `select` puede tener **como mucho uno** de `forEach`,
`forEachOrNull` y `repeat`, y tiene que tener al menos uno de `column`,
`select` o `unionAll`.

**La regla de las filas.** Sin `forEach`, un recurso da **una** fila. Con
`forEach`, da **tantas como elementos** devuelva la expresión. Los niveles se
multiplican: un `forEach` sobre `name` dentro de otro sobre `contact` da una
fila por cada combinación.

## Ficha: las columnas

| Elemento | Cardinalidad | Para qué |
|---|---|---|
| `name` | 1..1 | Nombre de la columna |
| `path` | 1..1 | Expresión **FHIRPath**, evaluada sobre el nivel en el que está |
| `type` | 0..1 | Tipo FHIR del valor (`code`, `date`, `decimal`, `boolean`...) |
| `collection` | 0..1 | `true` si la columna puede tener varios valores; en R llega como lista |
| `description` | 0..1 | Qué es esta columna |

Dos reglas que cuestan un error si se olvidan:

- El **nombre** tiene que ser válido en SQL: empieza con una letra y solo usa
  letras, números y `_`. Nada de espacios, tildes ni guiones.
- Si la columna **no** es `collection` y la expresión devuelve más de un
  valor, es un error **al ejecutar**, con los datos delante. Por eso tantas
  rutas terminan en `.first()`.

Conviene indicar `type` siempre que lo sepas: así la columna tiene el mismo
tipo aunque los datos de hoy no tengan ningún valor.

## Ficha: `getResourceKey()` y `getReferenceKey()`

Son dos funciones que **añade** SQL on FHIR a FHIRPath, y son las que
permiten **unir las tablas entre sí**:

| Función | Devuelve | Ejemplo |
|---|---|---|
| `getResourceKey()` | La clave del recurso actual | En la vista de pacientes, la columna `id` |
| `getReferenceKey()` | La clave a la que apunta una referencia | `subject.getReferenceKey()` |
| `getReferenceKey(Patient)` | Igual, pero **solo** si la referencia apunta a ese tipo | `subject.getReferenceKey(Patient)` |

En fhirviews devuelven el **id** del recurso: de `"Patient/patient"` sale
`patient`, no `Patient/patient`. Si pones el tipo y la referencia apunta a
otro, la columna queda vacía: es la forma de no mezclar un `subject` que es
`Patient` con uno que es `Group`.

Con esas dos funciones, la columna `id` de la tabla de pacientes y la columna
`paciente` de la tabla de signos vitales **se pueden unir**, igual que una
clave primaria y una foránea.

---

## Por qué este módulo solo tiene camino de R

Los módulos 01 a 19 se pueden hacer en Postman, en R o en curl, porque todos
hablan con el servidor por HTTP: `GET`, `POST`, `PUT`.

Ejecutar un `ViewDefinition` es otra cosa: hace falta un **motor** que
evalúe FHIRPath y arme la tabla. La especificación define una operación
`$run-view` para que el servidor lo haga, pero **los servidores HAPI del
taller no la implementan**. Compruébalo tú, como en el módulo 01: busca
`run-view` en la respuesta de `GET {{FHIRURL}}/metadata`. Sin esa operación,
Postman y curl no tienen con qué ejecutar la vista.

Por eso aquí el motor es [**fhirviews**](https://github.com/f-slg/fhirviews),
un paquete de R que implementa SQL on FHIR y pasa las 144 pruebas de la suite
oficial de conformidad. Lo que escribas es **JSON estándar**: las mismas
vistas de este módulo funcionan en cualquier otra implementación.

## Preparar el entorno

```r
install.packages("pak")          # una sola vez
pak::pak("f-slg/fhirviews")      # necesita R >= 4.1
library(fhirviews)
```

> El motor evalúa FHIRPath con `fhirpath.js` sobre el paquete **V8**. En
> Linux puede pedir `libv8-dev` (Debian/Ubuntu) o `v8-devel` (Fedora). No
> hace falta Java ni Spark.

El paquete trae **el expediente de Luis** como archivo NDJSON: los mismos 60
recursos que construiste en los módulos 02 a 19, uno por línea.

```r
archivo <- system.file("extdata", "caso_clinico.ndjson", package = "fhirviews")
caso <- fhir_recursos(archivo)
length(caso)
#> [1] 60
```

Trabajaremos sobre ese archivo, no sobre el servidor, por una razón
práctica: sus ids son **estables** (`patient`, `obs-fc`, `condition-cancer`),
así que las tablas de este módulo te van a salir **idénticas**. Al final del
módulo verás cómo ejecutar la misma vista contra el servidor, donde los ids
son los que te asignó HAPI.

---

## 20a · La vista de pacientes, paso a paso

Como en el módulo 02, vamos del mínimo al completo. **Las cuatro versiones
son válidas**: cada una produce una tabla correcta, solo que con menos
columnas.

### Paso 1 · Lo mínimo que es una vista

Una vista necesita dos cosas: el tipo de recurso y al menos una columna
([`20a_paso1.json`](vistas/pasos/20a_paso1.json)).

```json
{
  "resourceType": "ViewDefinition",
  "name": "pacientes",
  "status": "active",
  "resource": "Patient",
  "select": [
    {
      "column": [
        {"name": "id", "path": "getResourceKey()"}
      ]
    }
  ]
}
```

```r
vista <- vista_leer("modulos/20-sql-on-fhir/vistas/pasos/20a_paso1.json")
vista_ejecutar(caso, vista)
```

| id |
|---|
| patient |

**Una fila.** De los 60 recursos del archivo, la vista usó solo el único
`Patient` y descartó los otros 59: eso es lo que hace `resource`.

### Paso 2 · Las columnas directas

Sexo y fecha de nacimiento son elementos de primer nivel: la ruta es el
nombre del elemento ([`20a_paso2.json`](vistas/pasos/20a_paso2.json)).

```json
{
  "name": "sexo", "path": "gender", "type": "code"
},
{
  "name": "nacimiento", "path": "birthDate", "type": "date"
}
```

| id | sexo | nacimiento |
|---|---|---|
| patient | male | 1979-03-12 |

La fecha llega como **texto**, no como `Date` de R. No es un descuido: FHIR
admite fechas parciales (`"1979"`, `"1979-03"`), y ninguna clase de fecha de
R las representa. Si necesitas una fecha real, conviértela tú después.

### Paso 3 · La cédula, con una constante

La cédula está dentro de `identifier`, que es una lista: hay que decir
**cuál** de los identificadores queremos. Luis tiene dos (la cédula y la
historia clínica), y se distinguen por su `system`
([`20a_paso3.json`](vistas/pasos/20a_paso3.json)).

```json
"constant": [
  {"name": "sid_cedula", "valueString": "https://f-slg.github.io/aprende-fhir/sid/cedula"}
],
```

```json
{
  "name": "cedula",
  "path": "identifier.where(system = %sid_cedula).value.first()",
  "type": "string"
}
```

Tres piezas en una ruta:

- `where(system = %sid_cedula)` filtra la lista. `%sid_cedula` es la
  constante: se escribe una vez arriba y se usa donde haga falta.
- `.value` toma el valor del identificador que quedó.
- `.first()` garantiza **un solo valor**. Sin él, si algún día el paciente
  tuviera dos identificadores con ese mismo `system`, la vista fallaría al
  ejecutarse, porque la columna no es `collection`.

| id | cedula | sexo | nacimiento |
|---|---|---|---|
| patient | 9900000017 | male | 1979-03-12 |

### Paso 4 · La dirección, en un segundo nivel

Las columnas de la dirección no cuelgan del paciente, sino de un
`Address`. En vez de repetir `address.where(...).first().city`,
`address.where(...).first().state` y así cuatro veces, se abre un **segundo
`select`** que se posiciona una vez en la dirección y evalúa las cuatro
columnas desde ahí ([`20a_paso4.json`](vistas/pasos/20a_paso4.json)).

```json
{
  "forEachOrNull": "address.where(use = 'home' or use.empty()).first()",
  "column": [
    {"name": "ciudad", "path": "city", "type": "string"},
    {"name": "canton", "path": "district", "type": "string"},
    {"name": "provincia", "path": "state", "type": "string"},
    {"name": "pais", "path": "country", "type": "string"}
  ]
}
```

Fíjate en que las rutas son `city`, no `address.city`: **dentro de un
`forEach` las rutas se evalúan sobre el elemento**, no sobre el recurso.

¿Y por qué `forEachOrNull` y no `forEach`, si `.first()` ya devuelve como
mucho uno? Por los pacientes **sin** dirección registrada. Con `forEach`
desaparecerían de la tabla; con `forEachOrNull` aparecen con las cuatro
columnas vacías. En un censo, perder a quien no tiene dirección es un error
grave: es justo la población que te interesa contar.

| id | cedula | sexo | nacimiento | ciudad | canton | provincia | pais |
|---|---|---|---|---|---|---|---|
| patient | 9900000017 | male | 1979-03-12 | Quito | Quito | Pichincha | EC |

La solución [`20a_pacientes.json`](vistas/20a_pacientes.json) es esta misma
vista con `title`, `description` y una `description` por columna. No cambian
el resultado; cambian que dentro de seis meses alguien entienda la tabla sin
preguntarte.

---

## Ejercicios

Todas las tablas de esta sección salen del archivo del caso. Si ejecutas las
vistas contra tu servidor, los valores serán los mismos pero los **ids**
serán los que te asignó HAPI.

### 20b · `forEach`: una fila por nombre

Luis tiene **dos** nombres registrados: el oficial completo y el usual con el
que lo llaman. Esta vista hace una fila con cada uno
([`20b_nombres.json`](vistas/20b_nombres.json)).

```json
{
  "forEach": "name",
  "column": [
    {"name": "orden", "path": "%rowIndex", "type": "integer"},
    {"name": "uso", "path": "use", "type": "code"},
    {"name": "texto", "path": "text", "type": "string"},
    {"name": "apellidos", "path": "family", "type": "string"},
    {"name": "nombres", "path": "given", "type": "string", "collection": true}
  ]
}
```

```r
vista_ejecutar(caso, vista_leer("modulos/20-sql-on-fhir/vistas/20b_nombres.json"))
```

| id | orden | uso | texto | apellidos | nombres |
|---|---|---|---|---|---|
| patient | 0 | official | Luis Alberto Paredes Cevallos | Paredes Cevallos | Luis, Alberto |
| patient | 1 | usual | Luis Paredes | *(vacío)* | *(vacío)* |

Cuatro cosas que mirar:

- **Un recurso, dos filas.** La columna `id` del primer `select` se repite en
  las dos: las columnas del nivel de arriba se copian en cada fila de abajo.
- **`%rowIndex` empieza en 0**, no en 1. Es la posición del elemento dentro
  de la lista, y es la forma de hacer una clave única por fila
  (`id` + `orden`) cuando un recurso produce varias.
- **El nombre usual está vacío** en `apellidos` y `nombres`: solo tiene
  `text`. No es un fallo de la vista, es cómo está el dato. Una tabla honesta
  muestra el hueco.
- **`nombres` es `collection: true`** porque Luis tiene dos nombres de pila.
  En R esa columna es una **lista**, no texto. Si quieres texto, pide
  `given.join(' ')` y quita `collection`.

### 20c · `where` y `constant`: los signos vitales

Ahora cambiamos de recurso. `where` filtra **recursos enteros**: solo pasan
los que cumplen la condición ([`20c_signos_vitales.json`](vistas/20c_signos_vitales.json)).

```json
"where": [
  {"path": "category.coding.where(code = 'vital-signs').exists()"}
]
```

| id | paciente | fecha | codigo | descripcion | valor | unidad |
|---|---|---|---|---|---|---|
| obs-pa | patient | 2025-03-20T07:30:00-05:00 | 85354-9 | Presión arterial | *(vacío)* | *(vacío)* |
| obs-temp | patient | 2025-03-20T07:30:00-05:00 | 8310-5 | Temperatura corporal | 38.4 | Cel |
| obs-fr | patient | 2025-03-20T07:30:00-05:00 | 9279-1 | Frecuencia respiratoria | 20 | /min |
| obs-fc | patient | 2025-03-20T07:30:00-05:00 | 8867-4 | Frecuencia cardíaca | 102 | /min |
| obs-bsa | patient | 2025-07-01 | 8277-6 | Superficie corporal | 1.77 | m2 |

De las 12 observaciones de Luis quedan **5**: las de categoría
`vital-signs`. Las de laboratorio, el motivo de consulta y el dolor del
cuestionario no pasan el filtro.

Tres detalles:

- La constante se llama `sistema_loinc` y no `loinc` porque `%loinc`, `%sct` y
  `%ucum` son nombres reservados de FHIRPath.
- La columna `paciente` usa `subject.getReferenceKey(Patient)` y devuelve
  `patient`: **la misma clave** que la columna `id` de la vista 20a. Ya
  puedes unir las dos tablas.
- **La presión arterial no tiene valor.** No está mal registrada: un panel de
  presión arterial guarda sus dos cifras en `component`, y
  `value.ofType(Quantity)` no las ve (módulo 06). Si hicieras un promedio de
  esta columna, la presión simplemente no contaría. Eso lo arregla 20d.

### 20d · `unionAll`: aplanar la presión arterial

`unionAll` **apila** las filas de varias ramas. Aquí la primera rama toma las
observaciones que sí tienen un valor propio, y la segunda abre los
componentes de presión sistólica (`8480-6`) y diastólica (`8462-4`)
([`20d_presion_arterial.json`](vistas/20d_presion_arterial.json)).

```json
"unionAll": [
  {
    "forEach": "where(value.ofType(Quantity).exists())",
    "column": [ ... ]
  },
  {
    "forEach": "component.where(code.coding.where(system = %sistema_loinc and (code = '8480-6' or code = '8462-4')).exists())",
    "column": [ ... ]
  }
]
```

| id | paciente | fecha | codigo | descripcion | valor | unidad |
|---|---|---|---|---|---|---|
| obs-pa | patient | 2025-03-20T07:30:00-05:00 | 8480-6 | Presión sistólica | 128 | mm[Hg] |
| obs-pa | patient | 2025-03-20T07:30:00-05:00 | 8462-4 | Presión diastólica | 84 | mm[Hg] |
| obs-temp | patient | 2025-03-20T07:30:00-05:00 | 8310-5 | Temperatura corporal | 38.4 | Cel |
| obs-fr | patient | 2025-03-20T07:30:00-05:00 | 9279-1 | Frecuencia respiratoria | 20 | /min |
| obs-fc | patient | 2025-03-20T07:30:00-05:00 | 8867-4 | Frecuencia cardíaca | 102 | /min |
| obs-bsa | patient | 2025-07-01 | 8277-6 | Superficie corporal | 1.77 | m2 |

Seis filas en vez de cinco: `obs-pa` dejó de ser una fila vacía y se convirtió
en **dos filas con cifras**. Ahora sí puedes calcular una presión sistólica
media.

Fíjate en el **orden**: el motor recorre recurso por recurso y, dentro de
cada recurso, rama por rama. Por eso las dos filas de `obs-pa` salen juntas y
primero, aunque vengan de la segunda rama. Y fíjate en que la columna `id`
vale `obs-pa` en las dos: la fila ya no es "una observación", es "una
medición". Para contar observaciones ahora tendrías que contar **ids
distintos**.

> **La regla de `unionAll`:** todas las ramas tienen que producir **las
> mismas columnas, con los mismos nombres y en el mismo orden**. Es lo que
> rompe el error 20i.

### 20e · Diagnósticos: cuando falta un código

Dos diagnósticos confirmados, con sus códigos
([`20e_diagnosticos.json`](vistas/20e_diagnosticos.json)).

| id | codigo_cie10 | codigo_sct | descripcion | estado_clinico | categoria | inicio |
|---|---|---|---|---|---|---|
| condition-intox | A05.9 | *(vacío)* | Intoxicación alimentaria bacteriana, no especificada | resolved | encounter-diagnosis | 2025-03-17 |
| condition-cancer | C50.9 | 254837009 | Carcinoma ductal infiltrante de mama izquierda | active | problem-list-item | 2025-05-13 |

(La columna `paciente` se omite aquí por espacio; vale `patient` en las dos.)

La intoxicación **no tiene código SNOMED**: solo se codificó en CIE-10
(módulo 05). La celda vacía es información real. Si tu informe cuenta por
`codigo_sct`, la intoxicación no aparece en ninguna parte, y nadie te va a
avisar: el total simplemente sale más bajo. **Mira siempre las celdas vacías
antes de agregar.**

### 20f · Vacunas: por qué el estado importa

([`20f_vacunas.json`](vistas/20f_vacunas.json))

| id | estado | fecha | codigo_cvx | vacuna | lote |
|---|---|---|---|---|---|
| 08a-immunization-diferida | not-done | 2025-03-20T08:00:00-05:00 | 141 | Influenza estacional | *(vacío)* |
| flu-immunization | completed | 2025-04-03T10:10:00-05:00 | 141 | Influenza estacional | FLU-25-0417 |
| 08e-immunization-td | completed | 2025-04-03T10:10:00-05:00 | 09 | Td (tétanos y difteria, adultos) | TD-24-1180 |

(El archivo de fhirviews conserva una versión anterior del caso: usa **Td**, el
nombre internacional de la vacuna que en Ecuador se llama **dT**, y el código
`C50.9` en lugar de `C50.4`.)

Tres filas, pero **dos vacunas aplicadas**. La primera es la influenza que se
difirió porque Luis tenía fiebre (módulo 08): existe como registro, con su
motivo, pero no se puso. Por eso no tiene lote.

Contar las filas de esta tabla daría una cobertura de influenza del doble de
la real. El arreglo es un `where`:

```json
"where": [
  {"path": "status = 'completed'"}
]
```

Pruébalo: añade ese `where` a la vista y vuelve a ejecutarla. Quedan dos
filas.

---

## Errores a propósito

Como en los módulos 01, 06 y 15, aquí rompes la vista **a propósito** para
aprender a leer lo que te dice el motor. Los cuatro archivos están en
`vistas/errores/`.

La diferencia con los módulos anteriores: quien te responde ya no es el
servidor con un `OperationOutcome`, sino `vista_validar()`, a la que
`vista_leer()` llama automáticamente **antes** de tocar los datos. Los tres
primeros son **errores** y la vista no se ejecuta; el cuarto es un **aviso** y
sí se ejecuta.

### 20g · Un nombre de columna que SQL no acepta

([`20g_columna_invalida.json`](vistas/errores/20g_columna_invalida.json))

```json
{"name": "fecha nacimiento", "path": "birthDate", "type": "date"}
```

```r
vista_leer("modulos/20-sql-on-fhir/vistas/errores/20g_columna_invalida.json")
```

```
Error:
! El ViewDefinition no es válido.
✖ El nombre de columna "fecha nacimiento" (select[1].column[2]) no es válido:
  debe empezar con una letra y usar solo letras, números y _.
```

El espacio. Una columna de una vista va a terminar siendo una columna de una
tabla SQL, y `fecha nacimiento` no es un identificador válido. Usa
`fecha_nacimiento`. Lo mismo pasa con tildes (`año`), guiones (`fecha-nac`) y
nombres que empiezan con número (`1er_nombre`).

Fíjate en cómo te ubica el error: `select[1].column[2]` es la **segunda
columna del primer `select`**. Los índices son 1 en 1 (a diferencia de
`%rowIndex`, que empieza en 0).

### 20h · FHIRPath que no compila

([`20h_fhirpath_roto.json`](vistas/errores/20h_fhirpath_roto.json))

```json
{"name": "sexo", "path": "gender.where("}
```

```
Error:
! El ViewDefinition no es válido.
✖ La expresión de select[1].column[2].path no es válida: `gender.where(`.
```

El paréntesis sin cerrar. El motor **compila todas las expresiones** durante
la validación, así que un error de sintaxis aparece aquí y no en mitad de un
recorrido de dos millones de recursos. Es la diferencia entre enterarte en un
segundo o en veinte minutos.

### 20i · Ramas de `unionAll` desalineadas

([`20i_unionall_desalineado.json`](vistas/errores/20i_unionall_desalineado.json))

Las dos ramas declaran `codigo` y `valor`, pero **en orden distinto**:

```json
{"forEach": "where(...)",   "column": [{"name": "codigo", ...}, {"name": "valor", ...}]},
{"forEach": "component",    "column": [{"name": "valor", ...}, {"name": "codigo", ...}]}
```

```
Error:
! El ViewDefinition no es válido.
✖ Las ramas de select[2].unionAll no tienen las mismas columnas en el mismo
  orden: (codigo, valor) frente a (valor, codigo).
```

Las columnas se apilan **por posición**, no por nombre: sin esta regla, los
códigos LOINC acabarían en la columna de valores y nadie se daría cuenta
hasta ver un gráfico absurdo. Es el error más fácil de cometer cuando una
vista crece, porque copias una rama y reordenas sin pensar.

### 20j · Un elemento que no existe: aviso, no error

([`20j_elemento_inexistente.json`](vistas/errores/20j_elemento_inexistente.json))

```json
{"name": "apellidos", "path": "name.familia", "type": "string"}
```

En español sería `familia`; en FHIR el elemento se llama `family`. FHIRPath
**no da error** por eso: pedir un elemento que no existe devuelve una
colección vacía, exactamente igual que pedir uno que existe pero está vacío.
La vista se ejecuta y devuelve una columna llena de nada.

Por eso fhirviews compara las rutas contra el modelo de FHIR R4 y **avisa**:

```
Warning:
! El ViewDefinition usa elementos que no existen en FHIR R4.
! select[1].column[2].path: familia no es un elemento de <HumanName>
  (`name.familia`).
ℹ Esas rutas no devuelven valores: revisa la ortografía.
```

```r
vista_ejecutar(caso, vista_leer("modulos/20-sql-on-fhir/vistas/errores/20j_elemento_inexistente.json"))
```

| id | apellidos |
|---|---|
| patient | *(vacío)* |

**Aviso, no error**, y la vista corre igual. Esta es la clase de fallo más
peligrosa de todo el módulo: no rompe nada, no sale en rojo, y tu informe
dice que el 100 % de los pacientes no tiene apellido registrado. Si una
columna sale entera vacía, sospecha de la ruta antes que de los datos.

> El aviso solo cubre los **pasos de navegación simples**. En los elementos
> de elección (`value`, `effective`), las extensiones y las expresiones con
> operadores, el motor no puede decidir sin los datos y no avisa. Ahí la
> única defensa es probar la expresión suelta con
> `vista_fhirpath(caso, "...")`.

---

## El catálogo: vistas que ya están escritas

Para las tablas más habituales no hace falta empezar de cero. El paquete trae
ocho vistas listas, pensadas para vigilancia y salud pública:

```r
vista_catalogo()[, c("nombre", "recurso", "titulo")]
```

| nombre | recurso | Qué trae |
|---|---|---|
| `alergias` | AllergyIntolerance | Una fila por manifestación de cada reacción |
| `diagnosticos` | Condition | Diagnósticos con sus códigos |
| `encuentros` | Encounter | Atenciones con su periodo y su clase |
| `inmunizaciones` | Immunization | Vacunas con lote y dosis |
| `medicamentos` | MedicationRequest | Prescripciones |
| `notificacion_obligatoria` | Condition | Solo las enfermedades de notificación obligatoria |
| `pacientes` | Patient | Como tu 20a, con el código de división político-administrativa |
| `signos_vitales` | Observation | Como tu 20d, con la presión ya separada |

```r
vista_ejecutar(caso, vista_plantilla("signos_vitales"))
```

Todas usan `getResourceKey()` para `id` y `getReferenceKey()` para las claves
de otros recursos, así que **se pueden unir entre sí**. Compara
`vista_plantilla("signos_vitales")` con tu `20d_presion_arterial.json`: vas a
reconocer el mismo `unionAll`, porque el problema de la presión arterial es
el mismo para todo el mundo.

Son JSON normales, en `system.file("vistas", package = "fhirviews")`:
cópialos y ajústalos a tu informe.

## Unir dos tablas

Esto es lo que hacen posible `getResourceKey()` y `getReferenceKey()`:

```r
pacientes <- vista_ejecutar(caso, vista_leer("modulos/20-sql-on-fhir/vistas/20a_pacientes.json"))
vitales   <- vista_ejecutar(caso, vista_leer("modulos/20-sql-on-fhir/vistas/20d_presion_arterial.json"))

merge(vitales, pacientes, by.x = "paciente", by.y = "id")
```

Una tabla con la provincia de cada medición, lista para agrupar por
territorio. Ninguna de las dos vistas sabe nada de la otra: lo único que
comparten es el **convenio** de las claves.

## El motor DuckDB: cuando son millones

Hasta aquí, el motor evaluó FHIRPath recurso por recurso en memoria. Para un
expediente de 60 recursos sobra. Para una exportación poblacional de millones
(`$export`, módulo 17 de la especificación bulk data), no.

fhirviews puede **traducir la misma vista a SQL de DuckDB** y dejar que el
trabajo lo haga la base de datos, leyendo NDJSON o Parquet desde el disco:

```r
vista <- vista_leer("modulos/20-sql-on-fhir/vistas/20a_pacientes.json")

cat(vista_sql(vista, archivo))              # solo mira la consulta traducida
vista_ejecutar_duckdb(archivo, vista)       # ejecútala
```

La tabla que sale es **la misma** que con `vista_ejecutar()`: esa es la
promesa de SQL on FHIR, y la razón de que exista una suite de conformidad.

Tres advertencias, por orden de importancia:

- Es un motor **experimental**, y necesita el paquete `duckdb` 1.5.5 o
  posterior.
- No traduce **todo** FHIRPath. Lo que no puede traducir con certeza da un
  error que te manda a `vista_ejecutar()`; nunca un resultado distinto en
  silencio.
- Para 60 recursos es **más lento**, no más rápido: montar la consulta cuesta
  más que recorrerlos. Cambia el motor cuando los datos no te caben en
  memoria, no antes.

## Contra el servidor del taller

Todo lo anterior salió de un archivo. Para aplicar una vista a lo que hay en
el servidor que vienes usando desde el módulo 01:

```r
con <- fhir_conectar("https://hapi.fhir.org/baseR4")

fhir_vista(con,
           vista_leer("modulos/20-sql-on-fhir/vistas/20a_pacientes.json"),
           identifier = "https://f-slg.github.io/aprende-fhir/sid/cedula|9900000017")
```

`fhir_vista()` hace dos cosas seguidas: **busca** los recursos del tipo de la
vista (con paginación automática, módulo 17) y les **aplica** la vista.

Un detalle que importa: **el `where` de la vista se aplica después de
descargar**. Si tu vista filtra `vital-signs` pero no filtras también en la
búsqueda, te traes todas las observaciones del servidor para tirar la mayoría.
Filtra en los dos sitios:

```r
fhir_vista(con, vista_leer("modulos/20-sql-on-fhir/vistas/20c_signos_vitales.json"),
           subject = "Patient/<tu patientId>", category = "vital-signs")
```

En el servidor público los ids serán los tuyos, no `patient` ni `obs-fc`, y
una búsqueda por la cédula ficticia puede traer recursos de otros
participantes (módulo 17). Para resultados predecibles, filtra por
`Patient/{{patientId}}`.

## Para pensar

La unidad de epidemiología te pide **la presión sistólica media de los
pacientes con hipertensión, por provincia**.

Con lo de este módulo tienes las piezas: `20a_pacientes.json` da la
provincia, `20d_presion_arterial.json` da las cifras de presión y una vista de
`Condition` da el diagnóstico. ¿Cómo las unes? ¿En qué orden filtras para no
descargar todo el servidor? ¿Y qué pasa con los pacientes que tienen
hipertensión registrada pero **ninguna** presión tomada: los quieres en la
tabla con la celda vacía, o fuera? La respuesta a esa última pregunta cambia
una palabra en tu vista —`forEach` o `forEachOrNull`— y cambia el
denominador de tu indicador.

## Autoevaluación

<details><summary>1. ¿Por qué el validador oficial de HL7 no revisa un ViewDefinition?</summary>

Porque no es un recurso de FHIR R4. Está definido en la guía de
implementación SQL on FHIR, no en la especificación base. Quien lo valida es
el motor que lo ejecuta: en R, `vista_validar()`.
</details>

<details><summary>2. ¿Qué diferencia hay entre <code>where</code> y <code>forEach</code>?</summary>

`where` **descarta recursos enteros**: los que no cumplen la condición no
aparecen. `forEach` **multiplica filas**: por cada elemento que devuelve la
expresión sale una fila del mismo recurso.
</details>

<details><summary>3. Tu vista devuelve 6 filas pero el paciente tiene 5 observaciones. ¿Está mal?</summary>

No necesariamente. Si usaste `unionAll` para abrir los componentes de la
presión arterial, un panel se convirtió en dos filas. La fila ya no es "una
observación", es "una medición": para contar observaciones, cuenta los
valores distintos de `id`.
</details>

<details><summary>4. Una columna sale entera vacía y no hubo ningún error. ¿Qué miras primero?</summary>

La ruta. FHIRPath no da error al pedir un elemento que no existe: devuelve
vacío, igual que un elemento que existe pero no está. Revisa la ortografía
(`family`, no `familia`) y los avisos del modelo R4, y prueba la expresión
suelta con `vista_fhirpath()`.
</details>

<details><summary>5. ¿Cuándo usarías <code>forEachOrNull</code> en vez de <code>forEach</code>?</summary>

Cuando los recursos sin ese elemento **tienen que seguir apareciendo**: un
paciente sin dirección en un censo, o uno sin reacciones registradas en una
tabla de alergias. Con `forEach` desaparecen de la tabla y el denominador de
tu indicador se encoge sin avisar.
</details>

## Resumen

- Un **`ViewDefinition`** describe una tabla de forma portable. **No es un
  recurso de R4**: lo define la guía SQL on FHIR y lo valida el motor, no el
  validador de HL7.
- `resource` elige el tipo de recurso, `where` **descarta recursos** y
  `select` dice **qué filas y qué columnas** salen.
- Sin `forEach`, un recurso da una fila. `forEach` **multiplica** filas;
  `forEachOrNull` conserva las vacías; `unionAll` **apila** ramas que deben
  tener las mismas columnas en el mismo orden.
- `%rowIndex` empieza en **0**; los índices de los mensajes de error, en
  **1**.
- `getResourceKey()` y `getReferenceKey()` son las claves que permiten
  **unir las tablas** entre sí.
- Un nombre de columna inválido, un FHIRPath roto o un `unionAll`
  desalineado son **errores** y paran la vista. Un elemento mal escrito es
  solo un **aviso**: la columna sale vacía y nadie te avisa dos veces.
- La misma vista corre en memoria (`vista_ejecutar()`), sobre DuckDB
  (`vista_ejecutar_duckdb()`) o contra un servidor (`fhir_vista()`), y en
  cualquier otra implementación de SQL on FHIR.

## Ejecutar este módulo

- **Postman y curl:** no hay. Ejecutar una vista necesita un motor de
  FHIRPath; ver [por qué](#por-qué-este-módulo-solo-tiene-camino-de-r).
- **R:**

  ```r
  library(fhirviews)
  archivo <- system.file("extdata", "caso_clinico.ndjson", package = "fhirviews")
  caso <- fhir_recursos(archivo)

  # Todas las vistas del módulo, una tras otra
  for (v in list.files("modulos/20-sql-on-fhir/vistas", pattern = "\\.json$",
                       full.names = TRUE)) {
    cat("\n==", basename(v), "\n")
    print(vista_ejecutar(caso, vista_leer(v)))
  }
  ```

## Para seguir

- La **especificación**: <https://sql-on-fhir.org/>
- La **suite de conformidad** (144 pruebas), que es la mejor documentación
  por ejemplos que existe de cada elemento:
  `system.file("sof-tests", package = "fhirviews")`
- La viñeta **ViewDefinition en detalle**: `vignette("vistas", package = "fhirviews")`
