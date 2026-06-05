package com.farmdirect.dto;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderItemRequest {
    @NotNull public Long cropId;
    @NotNull @DecimalMin("0.1") public BigDecimal quantityKg;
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
