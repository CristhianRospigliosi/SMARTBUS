package net.smartbus.smt.coordenadas;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository 
public  interface CoordenadasRepository extends JpaRepository<Coordenadas,Long>{


}
