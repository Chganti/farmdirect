package com.farmdirect.dto;

import com.farmdirect.entity.OrderStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class OrderDtos {
  public record OrderLineRequest(@NotNull Long cropId, @NotNull @Min(1) Integer quantity) {}
  public record PlaceOrderRequest(@NotEmpty List<@Valid OrderLineRequest> items) {}
  public record OrderStatusUpdateRequest(@NotNull OrderStatus status) {}
  public record OrderItemResponse(Long id, Long cropId, String cropName, Long farmerId, String farmerName, Integer quantity, BigDecimal price, OrderStatus status) {}
  public record OrderResponse(Long id, Long customerId, String customerName, BigDecimal totalPrice, OrderStatus status, LocalDateTime createdAt, List<OrderItemResponse> items) {}
}
