package net.smartbus.smt.config;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

@Configuration
public class GeoDataSourceConfig {

    @Bean(name = "geoDataSource")
    public DataSource geoDataSource(
            @Value("${geo.datasource.url}") String url,
            @Value("${geo.datasource.username}") String username,
            @Value("${geo.datasource.password}") String password) {

        DriverManagerDataSource dataSource = new DriverManagerDataSource();
        dataSource.setDriverClassName("org.postgresql.Driver");
        dataSource.setUrl(url);
        dataSource.setUsername(username);
        dataSource.setPassword(password);
        return dataSource;
    }

    @Bean(name = "geoJdbcTemplate")
    public JdbcTemplate geoJdbcTemplate(
            @Qualifier("geoDataSource") DataSource geoDataSource) {
        return new JdbcTemplate(geoDataSource);
    }
}
