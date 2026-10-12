-- Integra la tabla coordenadas con el Index Access Method ISAM del proyecto bd2.
-- Debe ejecutarse en la base PostgreSQL "geodatos" una vez que la extension
-- ISAM ya este instalada en el servidor PostgreSQL.

CREATE EXTENSION IF NOT EXISTS isam;

-- Busquedas puntuales por coordenada.
CREATE INDEX IF NOT EXISTS coordenadas_id_isam
    ON coordenadas USING isam (id_coordenada);

-- EmpresaService obtiene las coordenadas de cada ruta con:
--     WHERE id_ruta = ?
-- Por eso este indice permite que PostgreSQL pueda usar ISAM para esa consulta.
-- ISAM admite claves repetidas, por lo que varias coordenadas pueden compartir
-- el mismo id_ruta.
CREATE INDEX IF NOT EXISTS coordenadas_ruta_isam
    ON coordenadas USING isam (id_ruta);

ANALYZE coordenadas;
