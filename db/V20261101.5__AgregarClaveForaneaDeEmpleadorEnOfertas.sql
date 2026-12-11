ALTER TABLE ofertas
    ADD CONSTRAINT ofertas_id_empleador_fkey FOREIGN KEY (id_empleador) REFERENCES empleadores (id);
