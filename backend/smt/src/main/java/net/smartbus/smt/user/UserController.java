package net.smartbus.smt.user;

import net.smartbus.smt.dto.NuevoUsuario;
import net.smartbus.smt.dto.RequestLogin;
import net.smartbus.smt.dto.UserResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.security.autoconfigure.SecurityProperties.User;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import net.smartbus.smt.dto.UserResponse;
import jakarta.validation.Valid;

@RestController 
@RequestMapping("/api/v1")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {
    @Autowired 
    private UserRepository userRepository;

    @Autowired
    private UserService userService;

    @PostMapping("/users")
    public Users saveUsers(@Valid @RequestBody NuevoUsuario data) {
        return userService.SaveUserNew(data);
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> searchUsers(@RequestBody RequestLogin data){
        System.out.println("username: " + data.getEmail());
        UserResponse response = userService.SearchUsers(data);
        return ResponseEntity.ok(response);
    }
}
