package com.farmdirect.dto;

import com.farmdirect.entity.Crop.CropCategory;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CropResponse {
    private Long id;
    private Long farmerId;
    private String farmerName;
    private String farmerEmail;
    private String name;
    private CropCategory category;
    private BigDecimal pricePerKg;
    private BigDecimal quantityKg;
    private String imageUrl;
    private String description;
    private String location;
    private LocalDate harvestDate;
    private Boolean isAvailable;
    private BigDecimal avgRating;
    private Integer totalReviews;
    private LocalDateTime createdAt;
	public Long getId() {
		return id;
	}
	public void setId(Long id) {
		this.id = id;
	}
	public Long getFarmerId() {
		return farmerId;
	}
	public void setFarmerId(Long farmerId) {
		this.farmerId = farmerId;
	}
	public String getFarmerName() {
		return farmerName;
	}
	public void setFarmerName(String farmerName) {
		this.farmerName = farmerName;
	}
	public String getFarmerEmail() {
		return farmerEmail;
	}
	public void setFarmerEmail(String farmerEmail) {
		this.farmerEmail = farmerEmail;
	}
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
	public Boolean getIsAvailable() {
		return isAvailable;
	}
	public void setIsAvailable(Boolean isAvailable) {
		this.isAvailable = isAvailable;
	}
	public BigDecimal getAvgRating() {
		return avgRating;
	}
	public void setAvgRating(BigDecimal avgRating) {
		this.avgRating = avgRating;
	}
	public Integer getTotalReviews() {
		return totalReviews;
	}
	public void setTotalReviews(Integer totalReviews) {
		this.totalReviews = totalReviews;
	}
	public LocalDateTime getCreatedAt() {
		return createdAt;
	}
	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}
    
}
