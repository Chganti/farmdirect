package com.farmdirect.dto;
import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderItemResponse {
    private Long id;
    private Long cropId;
    private String cropName;
    private String cropImageUrl;
    private BigDecimal quantityKg;
    private BigDecimal pricePerKg;
    private BigDecimal subtotal;
	public Long getId() {
		return id;
	}
	public void setId(Long id) {
		this.id = id;
	}
	public Long getCropId() {
		return cropId;
	}
	public void setCropId(Long cropId) {
		this.cropId = cropId;
	}
	public String getCropName() {
		return cropName;
	}
	public void setCropName(String cropName) {
		this.cropName = cropName;
	}
	public String getCropImageUrl() {
		return cropImageUrl;
	}
	public void setCropImageUrl(String cropImageUrl) {
		this.cropImageUrl = cropImageUrl;
	}
	public BigDecimal getQuantityKg() {
		return quantityKg;
	}
	public void setQuantityKg(BigDecimal quantityKg) {
		this.quantityKg = quantityKg;
	}
	public BigDecimal getPricePerKg() {
		return pricePerKg;
	}
	public void setPricePerKg(BigDecimal pricePerKg) {
		this.pricePerKg = pricePerKg;
	}
	public BigDecimal getSubtotal() {
		return subtotal;
	}
	public void setSubtotal(BigDecimal subtotal) {
		this.subtotal = subtotal;
	}
    
}
