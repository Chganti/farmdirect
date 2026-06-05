package com.farmdirect.repository;

import com.farmdirect.entity.Crop;
import com.farmdirect.entity.Crop.CropCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;

@Repository
public interface CropRepository extends JpaRepository<Crop, Long> {

    Page<Crop> findByFarmerId(Long farmerId, Pageable pageable);

    @Query("""
        SELECT c FROM Crop c
        WHERE c.isAvailable = true
          AND (:category IS NULL OR c.category = :category)
          AND (:location IS NULL OR LOWER(c.location) LIKE LOWER(CONCAT('%', :location, '%')))
          AND (:minPrice IS NULL OR c.pricePerKg >= :minPrice)
          AND (:maxPrice IS NULL OR c.pricePerKg <= :maxPrice)
          AND (:search IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(c.description) LIKE LOWER(CONCAT('%', :search, '%')))
    """)
    Page<Crop> findWithFilters(
            @Param("category") CropCategory category,
            @Param("location") String location,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("search") String search,
            Pageable pageable
    );

    long countByFarmer_Id(Long farmerId);
}
