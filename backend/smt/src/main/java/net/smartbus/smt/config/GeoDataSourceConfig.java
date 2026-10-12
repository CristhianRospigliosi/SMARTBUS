package net.smartbus.smt.config;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

@Configuration
public class GeoDataSourceConfig {

    /*
     * No se registra un segundo DataSource como bean porque Spring Boot ya usa
     * spring.datasource.* para la conexion principal de MariaDB/JPA.
     * Este JdbcTemplate es exclusivo para PostgreSQL (geodatos).
     */
    @Bean(name = "geoJdbcTemplate")
    public JdbcTemplate geoJdbcTemplate(
            @Value("${geo.datasource.url}") String url,
            @Value("${geo.datasource.username}") String username,
            @Value("${geo.datasource.password}") String password) {

        DriverManagerDataSource dataSource = new DriverManagerDataSource();
        dataSource.setDriverClassName("org.postgresql.Driver");
        dataSource.setUrl(url);
        dataSource.setUsername(username);
        dataSource.setPassword(password);

        return new JdbcTemplate(dataSource);
    }
}
