# Lista de revisión de privacidad: Sprint 5

**Propósito**: revisar la calidad de los **requisitos** de privacidad (`/speckit.checklist`)
**Creada**: 30 de noviembre de 2026 · **Especificación**: [../spec.md](../spec.md)

La marca quien revisa. Marcar un punto no significa que una función esté terminada.

## Información a la persona

- [ ] CHK001 ¿Está identificado el responsable con domicilio y medio de contacto? [Falta, D-03]
- [ ] CHK002 ¿Se enumeran todos los datos recabados y sus finalidades? [Completitud, aviso v1]
- [ ] CHK003 ¿Se distingue el dato sensible y su carácter voluntario? [Claridad, FR-004]

## Consentimiento

- [ ] CHK004 ¿Queda definido quién muestra el aviso y cómo se acredita la aceptación? [Claridad, D-01]
- [ ] CHK005 ¿Se exige un consentimiento separado para el rostro? [FR-004]
- [ ] CHK006 ¿Se define qué ocurre con registros anteriores sin consentimiento? [Casos límite, D-02, D-06]
- [ ] CHK007 ¿Se contempla el consentimiento de personas menores de edad? [Falta]

## Revocación y derechos

- [ ] CHK008 ¿Se define qué se elimina y qué se conserva al revocar? [FR-009, FR-010]
- [ ] CHK009 ¿Se define el plazo y el procedimiento para las solicitudes de derechos? [Falta, D-05]
- [ ] CHK010 ¿Se define el plazo de conservación de los datos? [Falta]

## Seguridad y trazabilidad

- [ ] CHK011 ¿Cada operación exige auditoría y se define qué pasa si falla? [FR-012, casos límite]
- [ ] CHK012 ¿Se prohíbe exponer descriptores en respuestas y registros? [FR-015, SC-004]
- [ ] CHK013 ¿Se define el comportamiento ante revocación y registro simultáneos? [SC-003, casos límite]
- [ ] CHK014 ¿Los permisos por rol están completos y sin contradicciones? [Matriz de permisos]
