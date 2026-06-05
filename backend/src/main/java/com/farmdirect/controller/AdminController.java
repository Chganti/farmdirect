package com.farmdirect.controller;

import com.farmdirect.dto.*;
import com.farmdirect.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin Panel")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/users")
    @Operation(summary = "List all users, optionally filtered by role")
    public ResponseEntity<ApiResponse<PageResponse<UserDto>>> getUsers(
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getUsers(role, page, size), "OK"));
    }

    @PatchMapping("/users/{userId}/status")
    @Operation(summary = "Approve, suspend or reactivate a user account")
    public ResponseEntity<ApiResponse<UserDto>> updateUserStatus(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserStatusRequest req) {
        return ResponseEntity.ok(
                ApiResponse.ok(adminService.updateUserStatus(userId, req.getStatus()), "Status updated"));
    }

    @GetMapping("/crops")
    @Operation(summary = "List all crop listings (admin view)")
    public ResponseEntity<ApiResponse<PageResponse<CropResponse>>> getAllCrops(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllCrops(page, size), "OK"));
    }

    @DeleteMapping("/crops/{cropId}")
    @Operation(summary = "Remove a crop listing from the platform")
    public ResponseEntity<ApiResponse<Void>> removeCrop(@PathVariable Long cropId) {
        adminService.removeCrop(cropId);
        return ResponseEntity.ok(ApiResponse.ok(null, "Crop removed successfully"));
    }

    @GetMapping("/orders")
    @Operation(summary = "View all platform orders")
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> getAllOrders(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllOrders(page, size), "OK"));
    }

    @GetMapping("/analytics")
    @Operation(summary = "Platform analytics dashboard data")
    public ResponseEntity<ApiResponse<AdminAnalyticsDto>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAnalytics(), "OK"));
    }
}
