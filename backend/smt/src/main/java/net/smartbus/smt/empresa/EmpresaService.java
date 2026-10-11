package net.smartbus.smt.empresa;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import net.smartbus.smt.emp_rut_dto.EmpresaResponse;
import net.smartbus.smt.emp_rut_dto.EmpresaResponse1;
import net.smartbus.smt.routes.RoutesRepository;
import net.smartbus.smt.routes.Routes;

@Service 
public class EmpresaService {
    private final EmpresaRepository empresaRepository;
    private final RoutesRepository routesRepository;

    public EmpresaService(
            EmpresaRepository empresaRepository,
            RoutesRepository routesRepository){
        this.empresaRepository = empresaRepository;
        this.routesRepository = routesRepository;
    }
    
    public EmpresaResponse EmpresaSearch(){
        List<Empresa> lista = empresaRepository.findAll();
        
        return new EmpresaResponse(1,lista);
    }

    public EmpresaResponse1 searchRoutes(Long data){

        var bussines = empresaRepository.findById(data);
        if(bussines.isEmpty()){ return new EmpresaResponse1(0,null,null, "no se encontro empresa");}
        Empresa empresa = bussines.get();

        var rutas = routesRepository.findByEmpresa(empresa,
                                                    Sort.by("idRuta").ascending());
        if(rutas.isEmpty()){return new EmpresaResponse1(1,empresa,null, "no se encontraron rutas");}
        List<Routes> routes = rutas;

        return new EmpresaResponse1(1,empresa,null, "todo bien");
    }
}
