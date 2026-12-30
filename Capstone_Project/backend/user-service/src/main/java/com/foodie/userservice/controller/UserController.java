
package com.foodie.userservice.controller;

import com.foodie.userservice.service.UserService;
import com.foodie.userservice.user.User;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user-profiles")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public User createUser(
            @Valid @RequestBody User user,
            Authentication authentication) {

        if (!authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))
                && !user.getEmail().equalsIgnoreCase(authentication.getName())) {
            throw new RuntimeException("You can create only your own profile");
        }

        return userService.createUser(user);
    }

    @GetMapping
    public List<User> getAllUsers(Authentication authentication) {
        if (!authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            throw new RuntimeException("Only admins can view all profiles");
        }

        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    public User getUserById(
            @PathVariable Long id,
            Authentication authentication) {

        User user = userService.getUserById(id);

        checkOwnership(user, authentication);

        return user;
    }

    @PutMapping("/{id}")
    public User updateUser(
            @PathVariable Long id,
            @Valid @RequestBody User updatedUser,
            Authentication authentication) {

        User existingUser = userService.getUserById(id);

        checkOwnership(existingUser, authentication);

        if (!updatedUser.getEmail().equalsIgnoreCase(authentication.getName())
                && !isAdmin(authentication)) {
            throw new RuntimeException("You cannot change the profile email");
        }

        return userService.updateUser(id, updatedUser);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(
            @PathVariable Long id,
            Authentication authentication) {

        User user = userService.getUserById(id);

        checkOwnership(user, authentication);

        userService.deleteUser(id);
    }

    private void checkOwnership(User user, Authentication authentication) {
        if (!isAdmin(authentication)
                && !user.getEmail().equalsIgnoreCase(authentication.getName())) {
            throw new RuntimeException("You can access only your own profile");
        }
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
