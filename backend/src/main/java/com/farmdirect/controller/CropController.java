package com.farmdirect.controller;

import com.farmdirect.dto.*;
import com.farmdirect.entity.Crop.CropCategory;
import com.farmdirect.service.CropService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/crops")
@RequiredArgsConstructor
@Tag(name = "Crops - Public Browsing")
public class CropController {

    private final CropService cropService;

    @GetMapping
    @Operation(summary = "Browse all available crops with optional filters + pagination")
    public ResponseEntity<ApiResponse<PageResponse<CropResponse>>> getCrops(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0")    int page,
            @RequestParam(defaultValue = "12")   int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        CropFilterRequest filter = CropFilterRequest.builder()
                .category(category != null ? CropCategory.valueOf(category.toUpperCase()) : null)
                .location(location)
                .minPrice(minPrice)
                .maxPrice(maxPrice)
                .search(search)
                .page(page).size(size).sortBy(sortBy).sortDir(sortDir)
                .build();

        return ResponseEntity.ok(
                ApiResponse.ok(cropService.getAvailableCrops(filter), "OK"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get full crop detail by ID")
    public ResponseEntity<ApiResponse<CropResponse>> getCropById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(cropService.getCropById(id), "OK"));
    }
}
