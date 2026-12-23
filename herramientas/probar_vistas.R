# Comprueba el módulo 20: cada vista da la tabla que muestra el README y cada
# error a propósito se detecta. Uso: Rscript herramientas/probar_vistas.R
library(fhirviews)

carpeta <- "modulos/20-sql-on-fhir/vistas"
caso <- fhir_recursos(system.file("extdata", "caso_clinico.ndjson", package = "fhirviews"))
ejecutar <- function(archivo) vista_ejecutar(caso, vista_leer(file.path(carpeta, archivo)))

# Filas y columnas de cada vista válida
esperado <- list(
  "20a_pacientes.json" = c(1, 8), "20b_nombres.json" = c(2, 6),
  "20c_signos_vitales.json" = c(5, 7), "20d_presion_arterial.json" = c(6, 7),
  "20e_diagnosticos.json" = c(2, 8), "20f_vacunas.json" = c(3, 7),
  "pasos/20a_paso1.json" = c(1, 1), "pasos/20a_paso2.json" = c(1, 3),
  "pasos/20a_paso3.json" = c(1, 4), "pasos/20a_paso4.json" = c(1, 8))
tablas <- list()
for (archivo in names(esperado)) {
  tabla <- ejecutar(archivo)
  if (!identical(as.numeric(dim(tabla)), esperado[[archivo]])) {
    stop(archivo, ": se esperaban ", paste(esperado[[archivo]], collapse = " x "),
         " y salieron ", paste(dim(tabla), collapse = " x "), call. = FALSE)
  }
  tablas[[archivo]] <- tabla
  cat("OK ", archivo, "\n")
}

# Valores que cita el README
stopifnot(
  length(caso) == 60,
  tablas[["20a_pacientes.json"]]$cedula == "9900000017",
  tablas[["20a_pacientes.json"]]$provincia == "Pichincha",
  as.numeric(tablas[["20d_presion_arterial.json"]]$valor) == c(128, 84, 38.4, 20, 102, 1.77),
  tablas[["20e_diagnosticos.json"]]$codigo_cie10 == c("A05.9", "C50.4"),
  is.na(tablas[["20e_diagnosticos.json"]]$codigo_sct[1]),
  tablas[["20f_vacunas.json"]]$estado == c("not-done", "completed", "completed"))

# Errores a propósito: el mensaje debe ser el que explica el README
errores <- c("errores/20g_columna_invalida.json" = "nombre de columna",
             "errores/20h_fhirpath_roto.json" = "no es válida",
             "errores/20i_unionall_desalineado.json" = "mismas columnas")
for (archivo in names(errores)) {
  mensaje <- tryCatch({ ejecutar(archivo); "" }, error = conditionMessage)
  if (!grepl(errores[[archivo]], mensaje, fixed = TRUE)) {
    stop(archivo, ": no dio el error esperado. Mensaje: ", mensaje, call. = FALSE)
  }
  cat("OK ", archivo, "(error detectado)\n")
}

# 20j solo avisa y devuelve la columna vacía
avisos <- character()
tabla <- withCallingHandlers(ejecutar("errores/20j_elemento_inexistente.json"),
  warning = function(w) {
    avisos <<- c(avisos, conditionMessage(w))
    invokeRestart("muffleWarning")
  })
stopifnot(any(grepl("familia", avisos, fixed = TRUE)), nrow(tabla) == 1, is.na(tabla$apellidos))
cat("OK  errores/20j_elemento_inexistente.json (aviso detectado)\n")

# Que ninguna vista nueva quede sin prueba
probadas <- c(names(esperado), names(errores), "errores/20j_elemento_inexistente.json")
faltan <- setdiff(list.files(carpeta, "\\.json$", recursive = TRUE), probadas)
if (length(faltan)) stop("Vistas sin prueba: ", paste(faltan, collapse = ", "), call. = FALSE)
