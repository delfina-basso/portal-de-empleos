ALTER TABLE postulaciones
    ADD CONSTRAINT postulaciones_id_oferta_mail_key UNIQUE (id_oferta, mail);
