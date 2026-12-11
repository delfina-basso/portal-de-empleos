ALTER TABLE ofertas
    ADD COLUMN edad_maxima INTEGER,
    ADD CONSTRAINT ofertas_edad_maxima_valida
        CHECK (edad_maxima IS NULL OR edad_maxima >= 18);