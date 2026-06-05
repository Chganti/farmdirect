package com.farmdirect.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders", indexes = @Index(name="idx_orders_customer", columnList="customer_id"))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderEntity {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch=FetchType.LAZY, optional=false)
  @JoinColumn(name="customer_id")
  private User customer;

  @Column(nullable=false, precision=12, scale=2)
  private BigDecimal totalPrice;

  @Enumerated(EnumType.STRING)
  @Column(nullable=false, length=30)
  private OrderStatus status;

  private LocalDateTime createdAt;
  private LocalDateTime updatedAt;

  @OneToMany(mappedBy="order", cascade=CascadeType.ALL, orphanRemoval=true)
  private List<OrderItem> items = new ArrayList<>();

  @PrePersist
  void onCreate() {
    createdAt = LocalDateTime.now();
    updatedAt = createdAt;
    if (status == null) status = OrderStatus.PENDING;
  }

  @PreUpdate
  void onUpdate() { updatedAt = LocalDateTime.now(); }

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

  public BigDecimal getTotalPrice() {
	return totalPrice;
  }

  public void setTotalPrice(BigDecimal totalPrice) {
	this.totalPrice = totalPrice;
  }

  public OrderStatus getStatus() {
	return status;
  }

  public void setStatus(OrderStatus status) {
	this.status = status;
  }

  public LocalDateTime getCreatedAt() {
	return createdAt;
  }

  public void setCreatedAt(LocalDateTime createdAt) {
	this.createdAt = createdAt;
  }

  public LocalDateTime getUpdatedAt() {
	return updatedAt;
  }

  public void setUpdatedAt(LocalDateTime updatedAt) {
	this.updatedAt = updatedAt;
  }

  public List<OrderItem> getItems() {
	return items;
  }

  public void setItems(List<OrderItem> items) {
	this.items = items;
  }
  
}
