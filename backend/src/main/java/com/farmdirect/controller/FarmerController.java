package com.farmdirect.controller;

import com.farmdirect.dto.*;
import com.farmdirect.exception.FarmDirectException;
import com.farmdirect.repository.UserRepository;
import com.farmdirect.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/farmer")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Farmer Dashboard")
public class FarmerController {

	private final FirebaseStorageService storageService;
	private final CropService cropService;
	private final OrderService orderService;
	private final UserRepository userRepository;

    private Long farmerId(UserDetails p) {
        return userRepository.findByEmail(p.getUsername())
                .orElseThrow(() -> new FarmDirectException("Farmer not found"))
                .getId();
    }

    // ─── Crops ─────────────────────────────────────────────────

    @GetMapping("/crops")
    @Operation(summary = "List my crop listings (paginated)")
    public ResponseEntity<ApiResponse<PageResponse<CropResponse>>> myCrops(
            @AuthenticationPrincipal UserDetails p,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(
                ApiResponse.ok(cropService.getFarmerCrops(farmerId(p), page, size), "OK"));
    }

    @PostMapping("/crops")
    @Operation(summary = "Create a new crop listing")
    public ResponseEntity<ApiResponse<CropResponse>> createCrop(
            @AuthenticationPrincipal UserDetails p,
            @Valid @RequestBody CropRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(cropService.createCrop(farmerId(p), req), "Crop listed successfully"));
    }

    @PutMapping("/crops/{id}")
    @Operation(summary = "Update an existing crop listing")
    public ResponseEntity<ApiResponse<CropResponse>> updateCrop(
            @AuthenticationPrincipal UserDetails p,
            @PathVariable Long id,
            @Valid @RequestBody CropRequest req) {
        return ResponseEntity.ok(
                ApiResponse.ok(cropService.updateCrop(farmerId(p), id, req), "Crop updated"));
    }

    @DeleteMapping("/crops/{id}")
    @Operation(summary = "Delete a crop listing")
    public ResponseEntity<ApiResponse<Void>> deleteCrop(
            @AuthenticationPrincipal UserDetails p,
            @PathVariable Long id) {
        cropService.deleteCrop(farmerId(p), id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Crop deleted successfully"));
    }

    @PostMapping("/crops/upload-image")
    @Operation(summary = "Upload crop image to Firebase Storage, returns URL")
    public ResponseEntity<ApiResponse<String>> uploadImage(
            @RequestParam("file") MultipartFile file) throws Exception {
        String url = storageService.uploadCropImage(file);
        return ResponseEntity.ok(ApiResponse.ok(url, "Image uploaded successfully"));
    }

    // ─── Orders ────────────────────────────────────────────────

    @GetMapping("/orders")
    @Operation(summary = "View all orders for my crops")
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> myOrders(
            @AuthenticationPrincipal UserDetails p,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
                ApiResponse.ok(orderService.getFarmerOrders(farmerId(p), page, size), "OK"));
    }

    @PatchMapping("/orders/{orderId}/status")
    @Operation(summary = "Update order status (e.g. Pending → Shipped)")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest req) {
        return ResponseEntity.ok(
                ApiResponse.ok(orderService.updateOrderStatus(orderId, req.getStatus()), "Status updated"));
    }
}
