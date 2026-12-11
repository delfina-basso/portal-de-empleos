ALTER TABLE usuarios RENAME TO empleadores;
ALTER TABLE empleadores RENAME CONSTRAINT usuarios_pkey TO empleadores_pkey;
ALTER TABLE empleadores RENAME CONSTRAINT usuarios_email_key TO empleadores_email_key;
ALTER TABLE empleadores RENAME CONSTRAINT usuarios_suscripcion_valida TO empleadores_suscripcion_valida;
ALTER SEQUENCE usuarios_id_seq RENAME TO empleadores_id_seq;
