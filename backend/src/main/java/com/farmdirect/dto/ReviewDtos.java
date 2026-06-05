package com.farmdirect.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public class ReviewDtos {
  public record ReviewRequest(@NotNull @Min(1) @Max(5) Integer rating, String comment) {}
  public record ReviewResponse(Long id, Long cropId, Long customerId, String customerName, Integer rating, String comment, LocalDateTime createdAt) {}
}
