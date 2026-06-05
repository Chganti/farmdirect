package com.farmdirect.dto;

import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CartResponse {
    private Long id;
    private CropResponse crop;
    private BigDecimal quantityKg;
    private BigDecimal subtotal;
	public Long getId() {
		return id;
	}
	public void setId(Long id) {
		this.id = id;
	}
	public CropResponse getCrop() {
		return crop;
	}
	public void setCrop(CropResponse crop) {
		this.crop = crop;
	}
	public BigDecimal getQuantityKg() {
		return quantityKg;
	}
	public void setQuantityKg(BigDecimal quantityKg) {
		this.quantityKg = quantityKg;
	}
	public BigDecimal getSubtotal() {
		return subtotal;
	}
	public void setSubtotal(BigDecimal subtotal) {
		this.subtotal = subtotal;
	}
    
}
