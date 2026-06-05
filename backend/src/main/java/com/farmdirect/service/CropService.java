package com.farmdirect.service;

import com.farmdirect.dto.*;
import com.farmdirect.entity.Crop;
import com.farmdirect.entity.User;
import com.farmdirect.exception.FarmDirectException;
import com.farmdirect.repository.CropRepository;
import com.farmdirect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CropService {

    private final CropRepository cropRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public PageResponse<CropResponse> getAvailableCrops(CropFilterRequest filter) {
        Sort sort = filter.getSortDir().equalsIgnoreCase("asc")
                ? Sort.by(filter.getSortBy()).ascending()
                : Sort.by(filter.getSortBy()).descending();

        Pageable pageable = PageRequest.of(filter.getPage(), filter.getSize(), sort);

        Page<Crop> page = cropRepository.findWithFilters(
                filter.getCategory(),
                filter.getLocation(),
                filter.getMinPrice(),
                filter.getMaxPrice(),
                filter.getSearch(),
                pageable
        );

        return toPageResponse(page);
    }

    @Transactional(readOnly = true)
    public CropResponse getCropById(Long id) {
        return mapToResponse(findOrThrow(id));
    }

    @Transactional(readOnly = true)
    public PageResponse<CropResponse> getFarmerCrops(Long farmerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return toPageResponse(cropRepository.findByFarmerId(farmerId, pageable));
    }

    public CropResponse createCrop(Long farmerId, CropRequest req) {
        User farmer = userRepository.findById(farmerId)
                .orElseThrow(() -> new FarmDirectException("Farmer not found"));

        Crop crop = Crop.builder()
                .farmer(farmer)
                .name(req.getName())
                .category(req.getCategory())
                .pricePerKg(req.getPricePerKg())
                .quantityKg(req.getQuantityKg())
                .imageUrl(req.getImageUrl())
                .description(req.getDescription())
                .location(req.getLocation())
                .harvestDate(req.getHarvestDate())
                .isAvailable(true)
                .avgRating(BigDecimal.ZERO)
                .totalReviews(0)
                .build();

        crop = cropRepository.save(crop);

        log.info("Farmer {} created crop: {}", farmerId, crop.getName());

        return mapToResponse(crop);
    }

    public CropResponse updateCrop(Long farmerId, Long cropId, CropRequest req) {
        Crop crop = findOrThrow(cropId);
        checkOwnership(crop, farmerId);

        crop.setName(req.getName());
        crop.setCategory(req.getCategory());
        crop.setPricePerKg(req.getPricePerKg());
        crop.setQuantityKg(req.getQuantityKg());
        crop.setDescription(req.getDescription());
        crop.setLocation(req.getLocation());
        crop.setHarvestDate(req.getHarvestDate());

        if (req.getImageUrl() != null && !req.getImageUrl().isBlank()) {
            crop.setImageUrl(req.getImageUrl());
        }

        crop = cropRepository.save(crop);

        return mapToResponse(crop);
    }

    public void deleteCrop(Long farmerId, Long cropId) {
        Crop crop = findOrThrow(cropId);
        checkOwnership(crop, farmerId);

        cropRepository.delete(crop);

        log.info("Farmer {} deleted crop {}", farmerId, cropId);
    }

    private Crop findOrThrow(Long id) {
        return cropRepository.findById(id)
                .orElseThrow(() -> new FarmDirectException("Crop not found: " + id));
    }

    private void checkOwnership(Crop crop, Long farmerId) {
        if (!crop.getFarmer().getId().equals(farmerId)) {
            throw new AccessDeniedException("You do not own this crop listing");
        }
    }

    public CropResponse mapToResponse(Crop c) {
        return CropResponse.builder()
                .id(c.getId())
                .farmerId(c.getFarmer().getId())
                .farmerName(c.getFarmer().getName())
                .farmerEmail(c.getFarmer().getEmail())
                .name(c.getName())
                .category(c.getCategory())
                .pricePerKg(c.getPricePerKg())
                .quantityKg(c.getQuantityKg())
                .imageUrl(c.getImageUrl())
                .description(c.getDescription())
                .location(c.getLocation())
                .harvestDate(c.getHarvestDate())
                .isAvailable(c.getIsAvailable())
                .avgRating(c.getAvgRating())
                .totalReviews(c.getTotalReviews())
                .createdAt(c.getCreatedAt())
                .build();
    }

    private PageResponse<CropResponse> toPageResponse(Page<Crop> page) {
        return PageResponse.<CropResponse>builder()
                .content(page.getContent().stream().map(this::mapToResponse).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }
}