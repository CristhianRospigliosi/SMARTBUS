package net.smartbus.smt.empresa;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import net.smartbus.smt.coordenadas.Coordenadas;
import net.smartbus.smt.coordenadas.CoordenadasService;
import net.smartbus.smt.emp_rut_dto.EmpresaResponse;
import net.smartbus.smt.emp_rut_dto.EmpresaResponse1;
import net.smartbus.smt.emp_rut_dto.RoutesDTO;
import net.smartbus.smt.routes.Routes;
import net.smartbus.smt.routes.RoutesRepository;

@Service
public class EmpresaService {
    private final EmpresaRepository empresaRepository;
    private final RoutesRepository routesRepository;
    private final CoordenadasService coordenadasService;

    public EmpresaService(
            EmpresaRepository empresaRepository,
            RoutesRepository routesRepository,
            CoordenadasService coordenadasService) {
        this.empresaRepository = empresaRepository;
        this.routesRepository = routesRepository;
        this.coordenadasService = coordenadasService;
    }

    public EmpresaResponse EmpresaSearch() {
        List<Empresa> lista = empresaRepository.findAll();
        return new EmpresaResponse(1, lista);
    }

    public EmpresaResponse1 searchRoutes(Long data) {

        var bussines = empresaRepository.findById(data);
        if (bussines.isEmpty()) {
            return new EmpresaResponse1(0, null, null, "no se encontro empresa");
        }

        Empresa empresa = bussines.get();

        List<Routes> routes = routesRepository.findByEmpresa(
                empresa,
                Sort.by("idRuta").ascending());

        if (routes.isEmpty()) {
            return new EmpresaResponse1(
                    1,
                    empresa,
                    new ArrayList<>(),
                    "no se encontraron rutas");
        }

        /*
         * Empresa y rutas siguen saliendo de MariaDB.
         * Las coordenadas de cada ruta se consultan en PostgreSQL mediante
         * CoordenadasService. Cada elemento RoutesDTO representa una ruta y
         * contiene la lista de coordenadas asociadas a ella.
         */
        List<RoutesDTO> rutasDTO = new ArrayList<>();

        for (Routes ruta : routes) {
            List<Coordenadas> coordenadas = coordenadasService.buscarPorRuta(ruta);
            rutasDTO.add(new RoutesDTO(coordenadas));
        }

        return new EmpresaResponse1(1, empresa, rutasDTO, "todo bien");
    }
}
