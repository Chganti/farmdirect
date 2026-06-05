package com.farmdirect.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "crops")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Crop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Farmer who created this crop listing
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "farmer_id", nullable = false)
    private User farmer;

    @Column(nullable = false, length = 140)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CropCategory category;

    @Column(name = "price_per_kg", nullable = false, precision = 10, scale = 2)
    private BigDecimal pricePerKg;

    // Java name can stay quantityKg, but DB column is quantity_available
    @Column(name = "quantity_available", nullable = false, precision = 10, scale = 2)
    private BigDecimal quantityKg;

    @Column(name = "image_url", length = 700)
    private String imageUrl;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 160)
    private String location;

    @Column(name = "harvest_date", nullable = false)
    private LocalDate harvestDate;

    // DB column is active, not is_available
    @Column(name = "active", nullable = false)
    @Builder.Default
    private Boolean isAvailable = true;

    // DB column is rating_average, not avg_rating
    @Column(name = "rating_average")
    @Builder.Default
    private BigDecimal avgRating = BigDecimal.ZERO;

    // DB column is rating_count, not total_reviews
    @Column(name = "rating_count")
    @Builder.Default
    private Integer totalReviews = 0;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "crop", fetch = FetchType.LAZY)
    private List<Review> reviews;
    
    
    public enum CropCategory {
        VEGETABLES,
        FRUITS,
        GRAINS,
        PULSES,
        SPICES,
        OILSEEDS,
        OTHER
    }
}