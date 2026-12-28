package com.openclassrooms.etudiant.service;

import com.openclassrooms.etudiant.entities.User;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

public class JwtServiceTest {

    private final JwtService jwtService = new JwtService("a-test-secret-of-at-least-32-characters");

    @Test
    public void test_token_contains_the_login() {
        User user = new User();
        user.setLogin("jdoe");

        String token = jwtService.generateToken(user);

        assertThat(jwtService.extractUsername(token)).isEqualTo("jdoe");
    }

    @Test
    public void test_token_signed_with_another_secret_is_rejected() {
        User user = new User();
        user.setLogin("jdoe");
        String forged = new JwtService("another-secret-of-at-least-32-characters").generateToken(user);

        Assertions.assertThrows(JwtException.class, () -> jwtService.extractUsername(forged));
    }
}
