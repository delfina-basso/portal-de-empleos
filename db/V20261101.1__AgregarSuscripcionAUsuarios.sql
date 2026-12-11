ALTER TABLE usuarios
    ADD COLUMN suscripcion VARCHAR(20) NOT NULL DEFAULT 'GRATUITA',
    ADD CONSTRAINT usuarios_suscripcion_valida
        CHECK (suscripcion IN ('GRATUITA', 'EMPRESARIAL', 'ONG'));