package net.smartbus.smt.coordenadas;

import java.util.List;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import net.smartbus.smt.enums.Sentido;
import net.smartbus.smt.paradero.Paradero;
import net.smartbus.smt.routes.Routes;

@Service
public class CoordenadasService {

    private final JdbcTemplate geoJdbcTemplate;

    public CoordenadasService(
            @Qualifier("geoJdbcTemplate") JdbcTemplate geoJdbcTemplate) {
        this.geoJdbcTemplate = geoJdbcTemplate;
    }

    public List<Coordenadas> buscarPorRuta(Routes ruta) {
        String sql = """
                SELECT id_coordenada,
                       latitud,
                       longitud,
                       id_ruta,
                       sentido,
                       id_paradero,
                       orden
                FROM coordenadas
                WHERE id_ruta = ?
                ORDER BY orden
                """;

        return geoJdbcTemplate.query(
                sql,
                (rs, rowNum) -> {
                    Coordenadas coordenada = new Coordenadas();

                    coordenada.setIdCoordenada(rs.getLong("id_coordenada"));
                    coordenada.setLatitud(rs.getBigDecimal("latitud"));
                    coordenada.setLongitud(rs.getBigDecimal("longitud"));
                    coordenada.setOrden(rs.getLong("orden"));

                    String sentido = rs.getString("sentido");
                    if (sentido != null) {
                        coordenada.setSentido(Sentido.valueOf(sentido));
                    }

                    /*
                     * La ruta ya viene de MariaDB. Se reutiliza el mismo objeto para
                     * relacionar las coordenadas recuperadas desde PostgreSQL con la
                     * ruta que EmpresaService esta procesando.
                     */
                    coordenada.setRuta(ruta);

                    Long idParadero = rs.getObject("id_paradero", Long.class);
                    if (idParadero != null) {
                        Paradero paradero = new Paradero();
                        paradero.setIdParadero(idParadero);
                        coordenada.setParadero(paradero);
                    }

                    return coordenada;
                },
                ruta.getIdRuta());
    }
}
