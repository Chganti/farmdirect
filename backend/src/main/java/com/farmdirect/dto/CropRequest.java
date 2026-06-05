package com.farmdirect.dto;

import com.farmdirect.entity.Crop.CropCategory;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CropRequest {
    @NotBlank(message = "Crop name is required")
    @Size(max = 150)
    private String name;

    @NotNull(message = "Category is required")
    private CropCategory category;

    @NotNull @DecimalMin(value = "0.01", message = "Price must be positive")
    private BigDecimal pricePerKg;

    @NotNull @DecimalMin(value = "0.01", message = "Quantity must be positive")
    private BigDecimal quantityKg;

    private String imageUrl;

    @Size(max = 2000)
    private String description;

    @NotBlank(message = "Location is required")
    private String location;

    @NotNull(message = "Harvest date is required")
    private LocalDate harvestDate;

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public CropCategory getCategory() {
		return category;
	}

	public void setCategory(CropCategory category) {
		this.category = category;
	}

	public BigDecimal getPricePerKg() {
		return pricePerKg;
	}

	public void setPricePerKg(BigDecimal pricePerKg) {
		this.pricePerKg = pricePerKg;
	}

	public BigDecimal getQuantityKg() {
		return quantityKg;
	}

	public void setQuantityKg(BigDecimal quantityKg) {
		this.quantityKg = quantityKg;
	}

	public String getImageUrl() {
		return imageUrl;
	}

	public void setImageUrl(String imageUrl) {
		this.imageUrl = imageUrl;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public String getLocation() {
		return location;
	}

	public void setLocation(String location) {
		this.location = location;
	}

	public LocalDate getHarvestDate() {
		return harvestDate;
	}

	public void setHarvestDate(LocalDate harvestDate) {
		this.harvestDate = harvestDate;
	}
    
}
