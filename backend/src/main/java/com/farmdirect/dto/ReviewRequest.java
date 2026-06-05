package com.farmdirect.dto;
import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ReviewRequest {
    @NotNull @Min(1) @Max(5) private Integer rating;
    @Size(max = 1000) private String comment;
}
