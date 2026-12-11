UPDATE postulaciones
SET fecha_nacimiento = DATE '1996-01-01'
WHERE fecha_nacimiento IS NULL;

ALTER TABLE postulaciones
    ALTER COLUMN fecha_nacimiento SET NOT NULL;