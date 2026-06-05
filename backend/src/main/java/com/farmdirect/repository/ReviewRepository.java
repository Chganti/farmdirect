package com.farmdirect.repository;

import com.farmdirect.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByCropId(Long cropId);
    boolean existsByCropIdAndCustomerId(Long cropId, Long customerId);
    Optional<Review> findByCropIdAndCustomerId(Long cropId, Long customerId);
}
