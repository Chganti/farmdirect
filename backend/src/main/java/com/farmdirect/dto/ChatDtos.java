package com.farmdirect.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public class ChatDtos {
  public record ChatMessageRequest(@NotNull Long receiverId, Long cropId, @NotBlank String message) {}
  public record ChatMessageResponse(Long id, Long senderId, String senderName, Long receiverId, String receiverName, Long cropId, String cropName, String message, boolean readStatus, LocalDateTime createdAt) {}
}
