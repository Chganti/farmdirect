package com.farmdirect.service;

import com.farmdirect.dto.AuthResponse;
import com.farmdirect.dto.LoginRequest;
import com.farmdirect.dto.RegisterRequest;
import com.farmdirect.dto.UserDto;
import com.farmdirect.entity.User;
import com.farmdirect.entity.User.UserStatus;
import com.farmdirect.exception.FarmDirectException;
import com.farmdirect.repository.UserRepository;
import com.farmdirect.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AuthService {

	private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;


    public UserDto register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new FarmDirectException("Email already registered: " + req.getEmail());
        }

        UserStatus initialStatus = (req.getRole() == User.Role.FARMER)
                ? UserStatus.PENDING
                : UserStatus.ACTIVE;

        User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .role(req.getRole())
                .status(initialStatus)
                .phone(req.getPhone())
                .address(req.getAddress())
                .build();

        user = userRepository.save(user);

        log.info("New {} registered: {}", req.getRole(), req.getEmail());

        return mapToDto(user);
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new FarmDirectException("Invalid email or password"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new FarmDirectException("Invalid email or password");
        }

        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw new FarmDirectException("Account suspended. Contact support.");
        }

        if (user.getStatus() == UserStatus.PENDING) {
            throw new FarmDirectException("Account pending admin approval.");
        }

        return AuthResponse.builder()
                .accessToken(jwtUtils.generateAccessToken(user))
                .refreshToken(jwtUtils.generateRefreshToken(user.getEmail()))
                .user(mapToDto(user))
                .build();
    }

    public UserDto mapToDto(User u) {
        return UserDto.builder()
                .id(u.getId())
                .name(u.getName())
                .email(u.getEmail())
                .role(u.getRole())
                .status(u.getStatus().name())
                .phone(u.getPhone())
                .address(u.getAddress())
                .avatarUrl(u.getAvatarUrl())
                .createdAt(u.getCreatedAt())
                .build();
    }
}