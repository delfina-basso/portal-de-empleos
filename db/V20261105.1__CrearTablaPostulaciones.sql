CREATE TABLE postulaciones (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    apellido TEXT NOT NULL,
    mail TEXT NOT NULL,
    cv TEXT NOT NULL,
    id_oferta INTEGER NOT NULL
);
