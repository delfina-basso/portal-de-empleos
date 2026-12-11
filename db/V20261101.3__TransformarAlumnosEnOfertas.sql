ALTER TABLE alumnos RENAME TO ofertas;
ALTER SEQUENCE alumnos_id_seq RENAME TO ofertas_id_seq;
ALTER INDEX alumnos_pkey RENAME TO ofertas_pkey;

-- Los alumnos cargados no se pueden convertir en ofertas
DELETE FROM ofertas;

ALTER TABLE ofertas
    DROP COLUMN nombre,
    DROP COLUMN apellido,
    DROP COLUMN padron;

ALTER TABLE ofertas
    ADD COLUMN titulo VARCHAR(100) NOT NULL,
    ADD COLUMN descripcion TEXT NOT NULL,
    ADD COLUMN ubicacion VARCHAR(100) NOT NULL;
