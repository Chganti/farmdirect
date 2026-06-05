package com.farmdirect.dto;

import com.farmdirect.entity.Crop.CropCategory;
import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CropFilterRequest {
    private CropCategory category;
    private String location;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private String search;
    @Builder.Default private int page = 0;
    @Builder.Default private int size = 12;
    @Builder.Default private String sortBy = "createdAt";
    @Builder.Default private String sortDir = "desc";
    
    
	
	public CropCategory getCategory() {
		return category;
	}
	public void setCategory(CropCategory category) {
		this.category = category;
	}
	public String getLocation() {
		return location;
	}
	public void setLocation(String location) {
		this.location = location;
	}
	public BigDecimal getMinPrice() {
		return minPrice;
	}
	public void setMinPrice(BigDecimal minPrice) {
		this.minPrice = minPrice;
	}
	public BigDecimal getMaxPrice() {
		return maxPrice;
	}
	public void setMaxPrice(BigDecimal maxPrice) {
		this.maxPrice = maxPrice;
	}
	public String getSearch() {
		return search;
	}
	public void setSearch(String search) {
		this.search = search;
	}
	public int getPage() {
		return page;
	}
	public void setPage(int page) {
		this.page = page;
	}
	public int getSize() {
		return size;
	}
	public void setSize(int size) {
		this.size = size;
	}
	public String getSortBy() {
		return sortBy;
	}
	public void setSortBy(String sortBy) {
		this.sortBy = sortBy;
	}
	public String getSortDir() {
		return sortDir;
	}
	public void setSortDir(String sortDir) {
		this.sortDir = sortDir;
	}
    
    
}
