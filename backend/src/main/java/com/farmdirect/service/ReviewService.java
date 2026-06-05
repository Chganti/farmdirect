package com.farmdirect.service;

import com.farmdirect.dto.*;
import com.farmdirect.entity.*;
import com.farmdirect.exception.FarmDirectException;
import com.farmdirect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final CropRepository cropRepository;
    private final UserRepository userRepository;

    public ReviewResponse addReview(Long customerId, Long cropId, ReviewRequest req) {
        Crop crop = cropRepository.findById(cropId)
                .orElseThrow(() -> new FarmDirectException("Crop not found: " + cropId));
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new FarmDirectException("Customer not found"));

        if (reviewRepository.existsByCropIdAndCustomerId(cropId, customerId)) {
            throw new FarmDirectException("You have already reviewed this crop");
        }

        Review review = Review.builder()
                .crop(crop).customer(customer)
                .rating(req.getRating()).comment(req.getComment())
                .build();
        review = reviewRepository.save(review);

        // Recalculate average rating
        List<Review> reviews = reviewRepository.findByCropId(cropId);
        double avg = reviews.stream().mapToInt(Review::getRating).average().orElse(0);
        crop.setAvgRating(BigDecimal.valueOf(avg));
        crop.setTotalReviews(reviews.size());
        cropRepository.save(crop);

        return mapToResponse(review, customer.getName());
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getCropReviews(Long cropId) {
        return reviewRepository.findByCropId(cropId).stream()
                .map(r -> mapToResponse(r, r.getCustomer().getName()))
                .toList();
    }

    private ReviewResponse mapToResponse(Review r, String customerName) {
        return ReviewResponse.builder()
                .id(r.getId())
                .customerId(r.getCustomer().getId())
                .customerName(customerName)
                .rating(r.getRating())
                .comment(r.getComment())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
