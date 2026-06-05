package com.farmdirect.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AdminAnalyticsDto {
    private long totalUsers;
    private long totalFarmers;
    private long totalCustomers;
    private long pendingFarmers;
    private long totalCrops;
    private long totalOrders;
    private BigDecimal totalRevenue;
    private long ordersThisMonth;
    private List<CategoryCountDto> cropsByCategory;
	public long getTotalUsers() {
		return totalUsers;
	}
	public void setTotalUsers(long totalUsers) {
		this.totalUsers = totalUsers;
	}
	public long getTotalFarmers() {
		return totalFarmers;
	}
	public void setTotalFarmers(long totalFarmers) {
		this.totalFarmers = totalFarmers;
	}
	public long getTotalCustomers() {
		return totalCustomers;
	}
	public void setTotalCustomers(long totalCustomers) {
		this.totalCustomers = totalCustomers;
	}
	public long getPendingFarmers() {
		return pendingFarmers;
	}
	public void setPendingFarmers(long pendingFarmers) {
		this.pendingFarmers = pendingFarmers;
	}
	public long getTotalCrops() {
		return totalCrops;
	}
	public void setTotalCrops(long totalCrops) {
		this.totalCrops = totalCrops;
	}
	public long getTotalOrders() {
		return totalOrders;
	}
	public void setTotalOrders(long totalOrders) {
		this.totalOrders = totalOrders;
	}
	public BigDecimal getTotalRevenue() {
		return totalRevenue;
	}
	public void setTotalRevenue(BigDecimal totalRevenue) {
		this.totalRevenue = totalRevenue;
	}
	public long getOrdersThisMonth() {
		return ordersThisMonth;
	}
	public void setOrdersThisMonth(long ordersThisMonth) {
		this.ordersThisMonth = ordersThisMonth;
	}
	public List<CategoryCountDto> getCropsByCategory() {
		return cropsByCategory;
	}
	public void setCropsByCategory(List<CategoryCountDto> cropsByCategory) {
		this.cropsByCategory = cropsByCategory;
	}
    
}
