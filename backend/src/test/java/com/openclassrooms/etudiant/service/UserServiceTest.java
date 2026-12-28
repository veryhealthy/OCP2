package com.openclassrooms.etudiant.service;

import com.openclassrooms.etudiant.dto.RegisterDTO;
import com.openclassrooms.etudiant.entities.User;
import com.openclassrooms.etudiant.mapper.UserDtoMapper;
import com.openclassrooms.etudiant.repository.UserRepository;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(SpringExtension.class)
public class UserServiceTest {
    private static final String FIRST_NAME = "John";
    private static final String LAST_NAME = "Doe";
    private static final String LOGIN = "LOGIN";
    private static final String PASSWORD = "PASSWORD";
    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private UserDtoMapper userDtoMapper;
    @InjectMocks
    private UserService userService;

    @Mock
    private JwtService jwtService;

    @Test
    public void test_create_null_user_throws_IllegalArgumentException() {
        // GIVEN

        // THEN
        Assertions.assertThrows(IllegalArgumentException.class,
                () -> userService.register(null));
    }

    @Test
    public void test_create_already_exist_user_throws_IllegalArgumentException() {
        // GIVEN
        RegisterDTO registerDTO = new RegisterDTO();
        User user = new User();
        user.setLogin(LOGIN);
        when(userDtoMapper.toEntity(registerDTO)).thenReturn(user);
        when(userRepository.findByLogin(LOGIN)).thenReturn(Optional.of(user));

        // THEN
        Assertions.assertThrows(IllegalArgumentException.class,
                () -> userService.register(registerDTO));
    }

    @Test
    public void test_create_user() {
        // GIVEN
        RegisterDTO registerDTO = new RegisterDTO();
        User user = new User();
        user.setFirstName(FIRST_NAME);
        user.setLastName(LAST_NAME);
        user.setLogin(LOGIN);
        user.setPassword(PASSWORD);
        when(userDtoMapper.toEntity(registerDTO)).thenReturn(user);
        when(passwordEncoder.encode(PASSWORD)).thenReturn("HASH");
        when(userRepository.findByLogin(LOGIN)).thenReturn(Optional.empty());

        // WHEN
        userService.register(registerDTO);

        // THEN
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertThat(userCaptor.getValue().getPassword()).isEqualTo("HASH");
    }

    @Test
    public void test_login_returns_with_correct_password() {
        User user = new User();
        user.setLogin(LOGIN);
        user.setPassword("HASH");
        when(userRepository.findByLogin(LOGIN)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches(PASSWORD, user.getPassword())).thenReturn(true);
        when(jwtService.generateToken(any())).thenReturn("TOKEN");

        // WHEN: call the real method
        String result = userService.login(LOGIN, PASSWORD);

        // THEN: check the result
        assertThat(result).isEqualTo("TOKEN");
    }

    @Test
    public void test_login_with_unknown_user_throws_BadCredentialsException() {
        // GIVEN
        when(userRepository.findByLogin(LOGIN)).thenReturn(Optional.empty());

        // THEN
        Assertions.assertThrows(BadCredentialsException.class,
                () -> userService.login(LOGIN, PASSWORD));
    }

    @Test
    public void test_login_with_wrong_password_throws_BadCredentialsException() {
        // GIVEN
        User user = new User();
        user.setLogin(LOGIN);
        user.setPassword("HASH");
        when(userRepository.findByLogin(LOGIN)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches(PASSWORD, "HASH")).thenReturn(false);

        // THEN
        Assertions.assertThrows(BadCredentialsException.class,
                () -> userService.login(LOGIN, PASSWORD));
    }
}
