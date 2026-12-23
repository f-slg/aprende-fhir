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
    [cómo levantarlo](README.md#los-servidores).
4. Abre el *pull request*. GitHub repite todas estas pruebas.

Las tarjetas están en `herramientas/tarjetas.json`. No cambies el `id` de una
tarjeta que ya existe: con él se conserva el progreso de cada persona.

## Licencia y créditos

Al colaborar aceptas que tu aporte se publique con las licencias del taller:
CC BY 4.0 para el contenido y MIT para el código. Los aportes se reconocen en
los [agradecimientos](README.md#agradecimientos); dinos si prefieres aparecer
con otro nombre o no aparecer.
