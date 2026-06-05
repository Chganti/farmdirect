package com.farmdirect.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Persisted shopping-cart item (one row per customer–crop pair).
 */
@Entity
@Table(name = "cart_items",
       uniqueConstraints = @UniqueConstraint(
           name = "uq_cart_customer_crop",
           columnNames = {"customer_id", "crop_id"}))
@EntityListeners(AuditingEntityListener.class)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private User customer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "crop_id", nullable = false)
    private Crop crop;

    @Column(name = "quantity_kg", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal quantityKg = BigDecimal.ONE;

    @CreatedDate
    @Column(name = "added_at", updatable = false)
    private LocalDateTime addedAt;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public User getCustomer() {
		return customer;
	}

	public void setCustomer(User customer) {
		this.customer = customer;
	}

	public Crop getCrop() {
		return crop;
	}

	public void setCrop(Crop crop) {
		this.crop = crop;
	}

	public BigDecimal getQuantityKg() {
		return quantityKg;
	}

	public void setQuantityKg(BigDecimal quantityKg) {
		this.quantityKg = quantityKg;
	}

	public LocalDateTime getAddedAt() {
		return addedAt;
	}

	public void setAddedAt(LocalDateTime addedAt) {
		this.addedAt = addedAt;
	}
    
}
