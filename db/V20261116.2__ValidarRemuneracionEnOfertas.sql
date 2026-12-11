ALTER TABLE ofertas
    ADD CONSTRAINT ofertas_remuneracion_valida
        CHECK (
            remuneracion IS NULL
            OR (
                remuneracion >= 0
                AND remuneracion = TRUNC(remuneracion)
            )
        );