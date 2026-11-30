-- 009_crear_consentimientos.sql
-- Sprint 5, privacidad: consentimientos de clientes (datos y biométrico) y
-- aceptación del aviso por el personal. Plan: specs/005-sprint-5-privacidad.
--
-- Sin `USE`: el destino lo decide la base seleccionada por el migrador.
-- Es aditiva: no altera ni borra tablas o filas existentes. No crea
-- consentimientos para registros anteriores: nadie se da por autorizado.
--
-- Revocar no borra la fila. `clave_vigente` impide dos aceptaciones vigentes
-- iguales; por esa columna generada las llaves usan ON UPDATE RESTRICT.

CREATE TABLE IF NOT EXISTS consentimientos (
  id_consentimiento      INT AUTO_INCREMENT PRIMARY KEY,
  tipo                   ENUM('datos_cliente','biometrico','personal') NOT NULL,
  id_cliente             INT NULL,
  id_usuario_titular     INT NULL,
  version_aviso          VARCHAR(20) NOT NULL,
  fecha_aceptacion       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_usuario_registro    INT NULL,
  fecha_revocacion       DATETIME NULL,
  id_usuario_revocacion  INT NULL,
  clave_vigente          VARCHAR(80) AS (CASE WHEN fecha_revocacion IS NULL
                           THEN CONCAT(tipo, ':', COALESCE(id_cliente, 0), ':',
                                       COALESCE(id_usuario_titular, 0), ':', version_aviso)
                           ELSE NULL END) STORED,
  UNIQUE KEY uq_consentimientos_vigente (clave_vigente),
  KEY idx_consentimientos_cliente (id_cliente, tipo),
  KEY idx_consentimientos_titular (id_usuario_titular),
  CONSTRAINT fk_consentimientos_cliente
    FOREIGN KEY (id_cliente) REFERENCES clientes (id_cliente)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_consentimientos_titular
    FOREIGN KEY (id_usuario_titular) REFERENCES usuarios (id_usuario)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_consentimientos_registro
    FOREIGN KEY (id_usuario_registro) REFERENCES usuarios (id_usuario)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_consentimientos_revocacion
    FOREIGN KEY (id_usuario_revocacion) REFERENCES usuarios (id_usuario)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
