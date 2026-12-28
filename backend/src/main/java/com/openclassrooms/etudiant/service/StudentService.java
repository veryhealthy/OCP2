package com.openclassrooms.etudiant.service;

import com.openclassrooms.etudiant.dto.StudentRequestDTO;
import com.openclassrooms.etudiant.dto.StudentResponseDTO;
import com.openclassrooms.etudiant.entities.Student;
import com.openclassrooms.etudiant.handler.ResourceNotFoundException;
import com.openclassrooms.etudiant.mapper.StudentDtoMapper;
import com.openclassrooms.etudiant.repository.StudentRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class StudentService {
    private final StudentRepository studentRepository;
    private final StudentDtoMapper studentDtoMapper;

    public List<StudentResponseDTO> findAll() {
        return studentRepository.findAll().stream()
                .map(studentDtoMapper::toDto)
                .toList();
    }

    public StudentResponseDTO findById(Long id) {
        return studentDtoMapper.toDto(getStudent(id));
    }

    public StudentResponseDTO create(StudentRequestDTO request) {
        if (studentRepository.existsByEmail(request.getEmail())) {
            throw emailAlreadyUsed(request.getEmail());
        }
        Student student = studentDtoMapper.toEntity(request);
        return studentDtoMapper.toDto(studentRepository.save(student));
    }

    public StudentResponseDTO update(Long id, StudentRequestDTO request) {
        Student student = getStudent(id);
        // "AndIdNot": keeping your own email is not a duplicate
        if (studentRepository.existsByEmailAndIdNot(request.getEmail(), id)) {
            throw emailAlreadyUsed(request.getEmail());
        }
        studentDtoMapper.updateEntity(request, student);
        // flush now so that updatedAt is already refreshed in the response
        return studentDtoMapper.toDto(studentRepository.saveAndFlush(student));
    }

    public void delete(Long id) {
        studentRepository.delete(getStudent(id));
    }

    private Student getStudent(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id " + id));
    }

    private IllegalArgumentException emailAlreadyUsed(String email) {
        return new IllegalArgumentException("A student with email " + email + " already exists");
    }
}
