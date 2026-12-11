ALTER TABLE postulaciones
    ADD CONSTRAINT postulaciones_id_oferta_fkey FOREIGN KEY (id_oferta) REFERENCES ofertas (id);
