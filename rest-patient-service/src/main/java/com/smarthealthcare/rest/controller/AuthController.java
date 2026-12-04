package com.smarthealthcare.rest.controller;

import com.smarthealthcare.rest.entity.User;
import com.smarthealthcare.rest.repository.UserRepository;
import com.smarthealthcare.rest.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepo, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Email ou mot de passe invalide"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Email ou mot de passe invalide");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole(), user.getLinkedIdentifier());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "user", Map.of(
                        "id", user.getId(),
                        "email", user.getEmail(),
                        "fullName", user.getFullName(),
                        "role", user.getRole(),
                        "linkedIdentifier", user.getLinkedIdentifier() != null ? user.getLinkedIdentifier() : ""
                )
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User req) {
        if (userRepo.findByEmail(req.getEmail()).isPresent()) {
            throw new IllegalStateException("Cet email est déjà utilisé");
        }
        req.setPassword(passwordEncoder.encode(req.getPassword()));
        if (req.getRole() == null || req.getRole().isBlank()) {
            req.setRole("PATIENT");
        }
        User saved = userRepo.save(req);
        String token = jwtUtil.generateToken(saved.getId(), saved.getEmail(), saved.getRole(), saved.getLinkedIdentifier());
        return ResponseEntity.status(201).body(Map.of(
                "token", token,
                "user", Map.of(
                        "id", saved.getId(),
                        "email", saved.getEmail(),
                        "fullName", saved.getFullName(),
                        "role", saved.getRole()
                )
        ));
    }
}
