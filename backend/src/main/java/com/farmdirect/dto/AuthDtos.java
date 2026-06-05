package com.farmdirect.dto;

import com.farmdirect.entity.*;
import jakarta.validation.constraints.*;

public class AuthDtos {
  public record RegisterRequest(@NotBlank String name, @Email @NotBlank String email, @Size(min=8) String password, @NotNull Role role, String location) {}
  public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}
  public record UserResponse(Long id, String name, String email, Role role, UserStatus status, String location) {}
  public record AuthResponse(String token, UserResponse user) {}
  
}
