package com.farmdirect.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CartItemRequest {
    @NotNull private Long cropId;
    @NotNull @DecimalMin("0.1") private BigDecimal quantityKg;
	public Long getCropId() {
		return cropId;
	}
	public void setCropId(Long cropId) {
		this.cropId = cropId;
	}
	public BigDecimal getQuantityKg() {
		return quantityKg;
	}
	public void setQuantityKg(BigDecimal quantityKg) {
		this.quantityKg = quantityKg;
	}
    
    
}
