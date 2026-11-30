-- 008_versionar_rutinas.sql
-- Sprint 3, FR-015: historial de versiones de las rutinas.
-- Diseño: specs/003-sprint-3-entrenadores-rutinas-dashboard/diseno-versionado-rutinas.md
--
-- Sin `USE`: el destino lo decide la base seleccionada por `migrate.mjs`
-- (patrón de 004–007).
--
-- Es aditiva: crea dos tablas y copia en ellas el estado actual. No altera ni
-- borra tablas, columnas o filas existentes. Puede volver a ejecutarse sin
-- duplicar datos.

-- ---------------------------------------------------------------------------
-- Tabla: rutina_versiones
-- Una fila inmutable por versión. La versión actual es la de número mayor.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rutina_versiones (
  id_rutina       INT NOT NULL,
  numero_version  INT NOT NULL,
  nombre          VARCHAR(100) NOT NULL,
  id_entrenador   INT NOT NULL,
  origen          ENUM('creacion','modificacion','migracion') NOT NULL,
  fecha_version   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_rutina, numero_version),
  KEY idx_rutina_versiones_entrenador (id_entrenador),
  CONSTRAINT fk_rutina_versiones_rutina
    FOREIGN KEY (id_rutina) REFERENCES rutinas (id_rutina)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_rutina_versiones_entrenador
    FOREIGN KEY (id_entrenador) REFERENCES entrenadores (id_entrenador)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Tabla: rutina_version_ejercicios
-- Composición completa de cada versión. Copia los datos del catálogo para que
-- sus cambios posteriores no alteren el historial.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rutina_version_ejercicios (
  id_version_ejercicio   INT AUTO_INCREMENT PRIMARY KEY,
  id_rutina              INT NOT NULL,
  numero_version         INT NOT NULL,
  id_ejercicio           INT NOT NULL,
  orden                  SMALLINT NOT NULL,
  nombre_ejercicio       VARCHAR(100) NOT NULL,
  descripcion_ejercicio  VARCHAR(255) NOT NULL,
  grupo_muscular         VARCHAR(50) NULL,
  series                 INT NOT NULL,
  repeticiones           INT NOT NULL,
  peso_recomendado       DECIMAL(6,2) NULL,
  descanso_segundos      INT NULL,
  instrucciones          TEXT NULL,
  KEY idx_version_ejercicios_version (id_rutina, numero_version, orden),
  KEY idx_version_ejercicios_ejercicio (id_ejercicio),
  CONSTRAINT fk_version_ejercicios_version
    FOREIGN KEY (id_rutina, numero_version)
    REFERENCES rutina_versiones (id_rutina, numero_version)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_version_ejercicios_ejercicio
    FOREIGN KEY (id_ejercicio) REFERENCES ejercicios (id_ejercicio)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Conservación de los datos existentes: el estado actual pasa a ser la versión 1.
-- Ambas copias se confirman juntas o ninguna.
-- ---------------------------------------------------------------------------
START TRANSACTION;

INSERT INTO rutina_versiones
  (id_rutina, numero_version, nombre, id_entrenador, origen, fecha_version)
SELECT r.id_rutina, 1, r.nombre, r.id_entrenador, 'migracion',
       COALESCE(r.fecha_actualizacion, r.fecha_creacion)
FROM rutinas r
LEFT JOIN rutina_versiones v ON v.id_rutina = r.id_rutina
WHERE v.id_rutina IS NULL;

INSERT INTO rutina_version_ejercicios
  (id_rutina, numero_version, id_ejercicio, orden, nombre_ejercicio,
   descripcion_ejercicio, grupo_muscular, series, repeticiones,
   peso_recomendado, descanso_segundos, instrucciones)
SELECT er.id_rutina, 1, er.id_ejercicio, er.orden, e.nombre,
       e.descripcion, e.grupo_muscular, er.series, er.repeticiones,
       er.peso_recomendado, er.descanso_segundos, er.instrucciones
FROM ejercicio_rutina er
JOIN rutina_versiones v
  ON v.id_rutina = er.id_rutina AND v.numero_version = 1 AND v.origen = 'migracion'
JOIN ejercicios e ON e.id_ejercicio = er.id_ejercicio
LEFT JOIN rutina_version_ejercicios copia
  ON copia.id_rutina = er.id_rutina AND copia.numero_version = 1
WHERE copia.id_version_ejercicio IS NULL
ORDER BY er.id_rutina, er.orden, er.id_rutina_ejercicio;

COMMIT;
