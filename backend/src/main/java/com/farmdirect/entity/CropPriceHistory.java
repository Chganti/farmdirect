package com.farmdirect.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_price_history")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CropPriceHistory {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch=FetchType.LAZY, optional=false)
  @JoinColumn(name="crop_id")
  private Crop crop;

  @Column(nullable=false, precision=10, scale=2)
  private BigDecimal oldPrice;

  @Column(nullable=false, precision=10, scale=2)
  private BigDecimal newPrice;

  private LocalDateTime changedAt;

  @PrePersist
  void onCreate() { changedAt = LocalDateTime.now(); }

  public Long getId() {
	return id;
  }

  public void setId(Long id) {
	this.id = id;
  }

  public Crop getCrop() {
	return crop;
  }

  public void setCrop(Crop crop) {
	this.crop = crop;
  }

  public BigDecimal getOldPrice() {
	return oldPrice;
  }

  public void setOldPrice(BigDecimal oldPrice) {
	this.oldPrice = oldPrice;
  }

  public BigDecimal getNewPrice() {
	return newPrice;
  }

  public void setNewPrice(BigDecimal newPrice) {
	this.newPrice = newPrice;
  }

  public LocalDateTime getChangedAt() {
	return changedAt;
  }

  public void setChangedAt(LocalDateTime changedAt) {
	this.changedAt = changedAt;
  }
  
  
}
