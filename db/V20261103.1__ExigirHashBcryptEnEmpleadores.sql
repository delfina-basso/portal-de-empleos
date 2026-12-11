ALTER TABLE empleadores
    ADD CONSTRAINT hash_contrasena_bcrypt
    CHECK (hash_contrasena ~ '^\$2[aby]\$[0-9]{2}\$[./A-Za-z0-9]{53}$');
