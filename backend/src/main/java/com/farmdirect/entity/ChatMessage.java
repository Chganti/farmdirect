package com.farmdirect.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "chat_messages", indexes = {@Index(name="idx_chat_sender", columnList="sender_id"), @Index(name="idx_chat_receiver", columnList="receiver_id")})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ChatMessage {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch=FetchType.LAZY, optional=false)
  @JoinColumn(name="sender_id")
  private User sender;

  @ManyToOne(fetch=FetchType.LAZY, optional=false)
  @JoinColumn(name="receiver_id")
  private User receiver;

  @ManyToOne(fetch=FetchType.LAZY)
  @JoinColumn(name="crop_id")
  private Crop crop;

  @Column(nullable=false, length=1500)
  private String message;

  @Column(nullable=false)
  private boolean readStatus = false;

  private LocalDateTime createdAt;

  @PrePersist
  void onCreate() { createdAt = LocalDateTime.now(); }

  public Long getId() {
	return id;
  }

  public void setId(Long id) {
	this.id = id;
  }

  public User getSender() {
	return sender;
  }

  public void setSender(User sender) {
	this.sender = sender;
  }

  public User getReceiver() {
	return receiver;
  }

  public void setReceiver(User receiver) {
	this.receiver = receiver;
  }

  public Crop getCrop() {
	return crop;
  }

  public void setCrop(Crop crop) {
	this.crop = crop;
  }

  public String getMessage() {
	return message;
  }

  public void setMessage(String message) {
	this.message = message;
  }

  public boolean isReadStatus() {
	return readStatus;
  }

  public void setReadStatus(boolean readStatus) {
	this.readStatus = readStatus;
  }

  public LocalDateTime getCreatedAt() {
	return createdAt;
  }

  public void setCreatedAt(LocalDateTime createdAt) {
	this.createdAt = createdAt;
  }
  
  
}
