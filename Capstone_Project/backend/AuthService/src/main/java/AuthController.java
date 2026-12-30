package auth_service;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AuthController {

    @GetMapping("/api/auth/hello")
    public String hello() {
        return "Welcome to Foodie Express AuthService!";
    }
}