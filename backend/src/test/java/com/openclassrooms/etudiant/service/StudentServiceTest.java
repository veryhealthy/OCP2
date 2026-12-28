package com.openclassrooms.etudiant.service;

import com.openclassrooms.etudiant.dto.StudentRequestDTO;
import com.openclassrooms.etudiant.handler.ResourceNotFoundException;
import com.openclassrooms.etudiant.mapper.StudentDtoMapper;
import com.openclassrooms.etudiant.repository.StudentRepository;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class StudentServiceTest {
    @Mock
    private StudentRepository studentRepository;
    @Mock
    private StudentDtoMapper studentDtoMapper;
    @InjectMocks
    private StudentService studentService;

    @Test
    public void test_unknown_id_throws_ResourceNotFoundException() {
        when(studentRepository.findById(42L)).thenReturn(Optional.empty());

        Assertions.assertThrows(ResourceNotFoundException.class, () -> studentService.findById(42L));
        Assertions.assertThrows(ResourceNotFoundException.class, () -> studentService.delete(42L));
    }

    @Test
    public void test_create_with_used_email_is_rejected() {
        StudentRequestDTO request = new StudentRequestDTO();
        request.setEmail("jane@example.com");
        when(studentRepository.existsByEmail("jane@example.com")).thenReturn(true);

        Assertions.assertThrows(IllegalArgumentException.class, () -> studentService.create(request));
        verify(studentRepository, never()).save(any());
    }
}
