package com.farmdirect.dto;

import com.farmdirect.entity.CropCategory;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class CropDtos {
  public record CropRequest(@NotBlank String name, @NotNull CropCategory category, @NotNull @DecimalMin("0.01") BigDecimal pricePerKg, @NotNull @Min(1) Integer quantityAvailable, String imageUrl, String description, @NotBlank String location, @NotNull LocalDate harvestDate) {}
  public record PriceUpdateRequest(@NotNull @DecimalMin("0.01") BigDecimal pricePerKg) {}
  public record CropResponse(Long id, Long farmerId, String farmerName, String farmerLocation, String name, CropCategory category, BigDecimal pricePerKg, Integer quantityAvailable, String imageUrl, String description, String location, LocalDate harvestDate, Double ratingAverage, Integer ratingCount) {}
  public record PriceUpdateEvent(Long cropId, BigDecimal pricePerKg) {}
}
