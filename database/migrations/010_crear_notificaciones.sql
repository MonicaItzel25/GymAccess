-- 010_crear_notificaciones.sql
-- Sprint 4: notificaciones internas de membresías y alertas de accesos
-- rechazados. Diseño: specs/004-sprint-4-notificaciones-reportes/data-model.md.
--
-- Sin `USE`: el destino lo decide la base seleccionada por el migrador.
-- Es aditiva: no altera ni borra tablas o filas existentes.
--
-- Las claves únicas impiden duplicar avisos: uno por tipo, membresía y
-- vencimiento, y uno por acceso rechazado.

CREATE TABLE IF NOT EXISTS notificaciones (
  id_notificacion      INT AUTO_INCREMENT PRIMARY KEY,
  tipo                 ENUM('membresia_por_vencer','membresia_vencida','acceso_rechazado') NOT NULL,
  descripcion          VARCHAR(255) NOT NULL,
  fecha_generacion     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado               ENUM('pendiente','atendida','no_aplicable') NOT NULL DEFAULT 'pendiente',
  id_membresia         INT NULL,
  fecha_vencimiento    DATE NULL,
  id_acceso            INT NULL,
  id_usuario_atencion  INT NULL,
  fecha_atencion       DATETIME NULL,
  UNIQUE KEY uq_notificaciones_membresia (tipo, id_membresia, fecha_vencimiento),
  UNIQUE KEY uq_notificaciones_acceso (id_acceso),
  KEY idx_notificaciones_estado (estado, fecha_generacion),
  CONSTRAINT fk_notificaciones_membresia
    FOREIGN KEY (id_membresia) REFERENCES membresias (id_membresia)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_notificaciones_acceso
    FOREIGN KEY (id_acceso) REFERENCES accesos (id_acceso)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_notificaciones_usuario
    FOREIGN KEY (id_usuario_atencion) REFERENCES usuarios (id_usuario)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
