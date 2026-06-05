package com.farmdirect.controller;

import com.farmdirect.dto.ApiResponse;
import com.farmdirect.dto.ReviewRequest;
import com.farmdirect.dto.ReviewResponse;
import com.farmdirect.entity.User;
import com.farmdirect.exception.FarmDirectException;
import com.farmdirect.repository.UserRepository;
import com.farmdirect.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/crops/{cropId}/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final UserRepository userRepository;

    @GetMapping
    public ApiResponse<List<ReviewResponse>> getCropReviews(@PathVariable Long cropId) {
        return ApiResponse.success(
                "Reviews fetched successfully",
                reviewService.getCropReviews(cropId)
        );
    }

    @PostMapping
    public ApiResponse<ReviewResponse> addReview(
            @PathVariable Long cropId,
            @AuthenticationPrincipal UserDetails principal,
            @RequestBody ReviewRequest request
    ) {
        if (principal == null) {
            throw new FarmDirectException("Please login to add a review");
        }

        User customer = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new FarmDirectException("Logged-in user not found"));

        return ApiResponse.success(
                "Review added successfully",
                reviewService.addReview(cropId, customer.getId(), request)
        );
    }
}