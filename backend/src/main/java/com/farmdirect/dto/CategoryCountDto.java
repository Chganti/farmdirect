package com.farmdirect.dto;

import lombok.*;

@Data @NoArgsConstructor @Builder
public class CategoryCountDto {
    private String category;
    private long count;
	public CategoryCountDto(String name, long count2) {
		// TODO Auto-generated constructor stub
	}
	public String getCategory() {
		return category;
	}
	public void setCategory(String category) {
		this.category = category;
	}
	public long getCount() {
		return count;
	}
	public void setCount(long count) {
		this.count = count;
	}
    
}
