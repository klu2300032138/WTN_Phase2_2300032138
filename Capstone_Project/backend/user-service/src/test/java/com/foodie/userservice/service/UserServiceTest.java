package com.foodie.userservice.service;

import com.foodie.userservice.repository.UserRepository;
import com.foodie.userservice.user.User;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    @Test
    void testCreateUser() {
        User user = new User(
                "Test User",
                "test@gmail.com",
                "9876543210",
                "Hyderabad"
        );

        when(userRepository.existsByEmail(user.getEmail()))
                .thenReturn(false);

        when(userRepository.save(user)).thenReturn(user);

        User result = userService.createUser(user);

        assertNotNull(result);
        assertEquals("test@gmail.com", result.getEmail());

        verify(userRepository).save(user);
    }

    @Test
    void testGetAllUsers() {
        when(userRepository.findAll())
                .thenReturn(List.of(
                        new User("Kavya", "kavya@gmail.com",
                                "9876543210", "Hyderabad")
                ));

        List<User> users = userService.getAllUsers();

        assertEquals(1, users.size());
    }

    @Test
    void testGetUserById() {
        User user = new User(
                "Kavya", "kavya@gmail.com",
                "9876543210", "Hyderabad"
        );

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        User result = userService.getUserById(1L);

        assertEquals("Kavya", result.getName());
    }
    @Test
void testUpdateUser() {
    User existingUser = new User(
            "Kavya", "kavya@gmail.com",
            "9876543210", "Hyderabad"
    );

    User updatedUser = new User(
            "Kavya Updated", "kavya@gmail.com",
            "9999999999", "Vijayawada"
    );

    when(userRepository.findById(1L))
            .thenReturn(Optional.of(existingUser));

    when(userRepository.save(existingUser))
            .thenReturn(existingUser);

    User result = userService.updateUser(1L, updatedUser);

    assertEquals("Kavya Updated", result.getName());
    assertEquals("Vijayawada", result.getAddress());
}

@Test
void testDeleteUser() {
    User user = new User(
            "Kavya", "kavya@gmail.com",
            "9876543210", "Hyderabad"
    );

    when(userRepository.findById(1L))
            .thenReturn(Optional.of(user));

    userService.deleteUser(1L);

    verify(userRepository).delete(user);
}
}