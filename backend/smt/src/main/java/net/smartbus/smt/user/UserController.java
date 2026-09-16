package net.smartbus.smt.user;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController 
@RequestMapping("/api/v1")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {
    @Autowired 
    private UserRepository userRepository;

    @PostMapping("/users")
    public Users saveUser(@RequestBody Users user) {

        System.out.println("CHECKPOINT 3: Controller recibió la petición");
        System.out.println("Usuario recibido: " + user);

        Users savedUser = userRepository.save(user);

        System.out.println("CHECKPOINT 4: Usuario guardado");
        System.out.println("Usuario guardado: " + savedUser);

        return savedUser;
    }

}
