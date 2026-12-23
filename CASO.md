# El caso de Luis

[Inicio](README.md) · [Preparar tu entorno](PREPARACION.md) · [Módulos](README.md#módulos)

> **Solo datos ficticios.** Las personas, las cédulas y los establecimientos son
> inventados.

**Luis Alberto Paredes Cevallos**, 46 años, nacido en Riobamba y residente en
Quito, consulta en el *Hospital General Docente Ejemplo* por dolor abdominal,
náuseas y diarrea. La Dra. Andrea Salazar diagnostica una intoxicación
alimentaria y, en la anamnesis, registra su **alergia a la penicilina**, el
**losartán** que toma por hipertensión y un dato importante: **su madre tuvo
cáncer de mama**. Como Luis tiene fiebre, las vacunas se difieren; dos
semanas después recibe la de la influenza y el refuerzo de dT.

En abril, Luis se palpa un nódulo en la mama izquierda. La ecografía es
sospechosa y una biopsia confirma un **carcinoma ductal infiltrante** con
receptor de estrógeno positivo. El comité de tumores define el plan: cirugía,
quimioterapia con doxorrubicina y hormonoterapia con tamoxifeno. Los
cuestionarios de seguimiento muestran que el tamoxifeno le provoca sofocos y
dolor articular, y se suspende. En febrero de 2026, antes de viajar, Luis
recibe su **resumen internacional del paciente (IPS)**.

| Fecha | Qué pasa | Módulos |
|---|---|---|
| 20-mar-2025 | Consulta: diagnóstico, signos vitales, antecedentes, vacunas diferidas | 02 a 08 |
| 03-abr-2025 | Vacunatorio: influenza y dT | 08 |
| 22 a 28-abr-2025 | Nódulo en la mama: ecografía BI-RADS 4, orden de biopsia e interconsulta a oncología | 10 |
| 06 a 13-may-2025 | Biopsia, informe de patología y diagnóstico de cáncer | 11 |
| 20 y 27-may-2025 | Comité de tumores: plan, metas y consentimiento informado | 12 |
| 10-jun-2025 | Mastectomía parcial | 13 |
| jul-2025 | Citas de quimioterapia; el ciclo 2 se cancela por neutropenia | 14 |
| 02-jul-2025 | Primer ciclo de doxorrubicina | 15 |
| 15-oct-2025 → feb-2026 | Tamoxifeno, suspendido por intolerancia | 15 |
| oct-2025 y ene-2026 | Cuestionarios de seguimiento: aparecen los sofocos y el dolor articular | 16 |
| 15-feb-2026 | Resumen internacional del paciente (IPS) para su viaje | 19 |

Así se enlazan los recursos que crearás:

```mermaid
flowchart LR
  P([Patient<br/>Luis Paredes])
  Dr([Practitioner<br/>Dra. Salazar])
  H([Organization<br/>Hospital]) -->|partOf| Red([Organization<br/>Red de servicios])
  E[Encounter<br/>consulta] --> P
  E --> Dr
  E --> H
  E -->|diagnosis| C1[Condition<br/>intoxicación]
  Al[AllergyIntolerance<br/>penicilina] --> P
  MS[MedicationStatement<br/>losartán] --> P
  FH[FamilyMemberHistory<br/>madre y padre] --> P
  Im[Immunization<br/>influenza y dT] --> P
  Im --> En([Practitioner<br/>enfermera])
  SV[Observation<br/>signos vitales] --> E
  Doc[Composition<br/>nota de signos vitales] --> SV
  BS[BodyStructure<br/>tumor] --> P
  S[Specimen<br/>biopsia] --> P
  OT[Observation<br/>tamaño del tumor] -->|focus| BS
  OT -->|specimen| S
  RE[Observation<br/>receptor de estrógeno] -->|specimen| S
  DR[DiagnosticReport<br/>patología] -->|result| OT
  DR -->|result| RE
  C2[Condition<br/>cáncer de mama] -->|evidence| DR
  Pr[Procedure<br/>mastectomía] -->|reason| C2
  MR[MedicationRequest<br/>doxorrubicina y tamoxifeno] -->|reason| C2
  MA[MedicationAdministration] -->|request| MR
  SR[ServiceRequest<br/>ecografía y biopsia] --> P
  DR -->|basedOn| SR
  S -->|request| SR
  CP[CarePlan<br/>plan del comité] -->|addresses| C2
  CP --> G[Goal<br/>metas]
  CP --> CT[CareTeam<br/>comité]
  Pr -->|basedOn| CP
  Ap[Appointment<br/>ciclos de quimioterapia] -->|slot| Sl[Slot] -->|schedule| Sc[Schedule]
  QR[QuestionnaireResponse<br/>seguimiento] --> P
```
