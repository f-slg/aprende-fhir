# Cómo colaborar

Gracias por ayudar a mejorar el taller. No hace falta saber programar para
aportar.

> **Solo datos ficticios.** No incluyas datos reales de pacientes en un issue,
> un recurso o una captura de pantalla.

## Probar un módulo y contar qué pasó

Es lo que más ayuda. Haz un módulo con Postman, R o curl y comenta en el
[issue #2](https://github.com/f-slg/aprende-fhir/issues/2) qué módulo hiciste,
con qué herramienta y servidor, y en qué paso te trabaste. «Todo funcionó»
también sirve.

## Avisar de un error

Abre un [issue](https://github.com/f-slg/aprende-fhir/issues) con el módulo y el
paso (por ejemplo, `05b`), lo que esperabas y lo que respondió el servidor. Si
es un error clínico o de codificación, añade la fuente.

## Proponer un cambio

1. Haz un *fork*, crea una rama y edita. Para un módulo nuevo o un cambio
   grande, abre antes un issue y lo conversamos.
2. Si tocas una solución, un paso o un README, regenera lo que depende de ellos
   y valida (necesitas Java):

    ```bash
    herramientas/validar.sh
    python3 herramientas/actualizar.py
    ```

3. Prueba lo que cambiaste:

    | Si cambiaste... | Ejecuta |
    |---|---|
    | Pasos o recursos | `FHIRURL=http://localhost:8080/fhir curl/taller.sh` |
    | El camino de R | `FHIRURL=http://localhost:8080/fhir Rscript r/taller.R` |
    | La colección de Postman | `python3 herramientas/probar_postman.py` |
    | Las vistas del módulo 20 | `Rscript herramientas/probar_vistas.R` |
    | El sitio o las tarjetas | `python3 herramientas/sitio/construir.py` |

    Usa un servidor HAPI local y nuevo en cada ejecución:
    [cómo levantarlo](PREPARACION.md#los-servidores).
4. Abre el *pull request*. GitHub repite todas estas pruebas.

Las tarjetas están en `herramientas/tarjetas.json`. No cambies el `id` de una
tarjeta que ya existe: con él se conserva el progreso de cada persona.

## Estructura del repositorio

```
modulos/NN-tema/README.md       explicación, ejercicios y pistas
modulos/NN-tema/soluciones/     recursos FHIR de solución (JSON)
modulos/NN-tema/pasos/          versiones intermedias de la construcción paso a paso
modulos/NN-tema/errores/        errores a propósito
modulos/20-sql-on-fhir/vistas/  ViewDefinition de SQL on FHIR (no son recursos R4: ver el módulo 20)
postman/                        colección completa y entornos de Postman (público y local)
postman/niveles/                la misma colección en tres partes (básico, intermedio, avanzado)
.vscode/                        tareas y extensiones recomendadas para VS Code
r/                              funciones y scripts para R/RStudio
curl/                           script para la terminal
herramientas/pasos.json         lista ordenada de pasos del taller (y errores esperados)
herramientas/construccion.json  qué campos agrega cada paso de la construcción
herramientas/actualizar.py      genera los pasos, las fichas y Postman
herramientas/validar.sh         validación con el validador oficial de HL7
herramientas/tarjetas.json      banco de 137 tarjetas de repaso (ver GUIA-DE-ESTUDIO.md)
herramientas/probar_postman.py  ejecuta la colección completa de Postman con newman
herramientas/probar_vistas.R    comprueba las vistas del módulo 20 con fhirviews
herramientas/sitio/             sitio web (MkDocs Material) a partir de los README
```

### Sitio web y archivos generados

El **sitio web** (<https://f-slg.github.io/aprende-fhir/>) se arma con los
mismos README y se publica solo en cada cambio. Para verlo en tu equipo:
`pip install -r herramientas/sitio/requisitos.txt` y
`python3 herramientas/sitio/construir.py --servir`.

Si cambias una solución, un paso o un README, ejecuta
`python3 herramientas/actualizar.py`: regenera las versiones intermedias,
rellena en los README las fichas (con la cardinalidad y el tipo de la
especificación oficial) y los bloques de cada paso, y actualiza la colección
de Postman. Después, valida con `herramientas/validar.sh`.

## Licencia y créditos

Al colaborar aceptas que tu aporte se publique con las licencias del taller:
CC BY 4.0 para el contenido y MIT para el código. Los aportes se reconocen en
los [agradecimientos](README.md#agradecimientos); dinos si prefieres aparecer
con otro nombre o no aparecer.
