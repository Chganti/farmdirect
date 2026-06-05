package com.farmdirect.service;

import com.farmdirect.dto.*;
import com.farmdirect.entity.*;
import com.farmdirect.entity.Crop.CropCategory;
import com.farmdirect.entity.User.UserStatus;
import com.farmdirect.exception.FarmDirectException;
import com.farmdirect.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AdminService {

    private final UserRepository userRepository;
    private final CropRepository cropRepository;
    private final OrderRepository orderRepository;
    private final AuthService authService;
    private final CropService cropService;
    private final OrderService orderService;

    @Transactional(readOnly = true)
    public PageResponse<UserDto> getUsers(String roleStr, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> users;
        if (roleStr != null && !roleStr.isBlank()) {
            users = userRepository.findByRole(User.Role.valueOf(roleStr.toUpperCase()), pageable);
        } else {
            users = userRepository.findAll(pageable);
        }
        return PageResponse.<UserDto>builder()
                .content(users.getContent().stream().map(authService::mapToDto).toList())
                .page(page).size(size)
                .totalElements(users.getTotalElements())
                .totalPages(users.getTotalPages())
                .last(users.isLast()).build();
    }

    public UserDto updateUserStatus(Long userId, String status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new FarmDirectException("User not found: " + userId));
        try {
            user.setStatus(UserStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new FarmDirectException("Invalid status: " + status);
        }
        log.info("Admin updated user {} status to {}", userId, status);
        return authService.mapToDto(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public PageResponse<CropResponse> getAllCrops(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Crop> crops = cropRepository.findAll(pageable);
        return PageResponse.<CropResponse>builder()
                .content(crops.getContent().stream().map(cropService::mapToResponse).toList())
                .page(page).size(size)
                .totalElements(crops.getTotalElements())
                .totalPages(crops.getTotalPages())
                .last(crops.isLast()).build();
    }

    public void removeCrop(Long cropId) {
        if (!cropRepository.existsById(cropId))
            throw new FarmDirectException("Crop not found: " + cropId);
        cropRepository.deleteById(cropId);
        log.info("Admin removed crop {}", cropId);
    }

    public PageResponse<OrderResponse> getAllOrders(int page, int size) {
        return orderService.getAllOrders(page, size);
    }

    @Transactional(readOnly = true)
    public AdminAnalyticsDto getAnalytics() {
        long totalUsers     = userRepository.count();
        long totalFarmers   = userRepository.countByRole(User.Role.FARMER);
        long totalCustomers = userRepository.countByRole(User.Role.CUSTOMER);
        long pendingFarmers = userRepository.countByRoleAndStatus(User.Role.FARMER, UserStatus.PENDING);
        long totalCrops     = cropRepository.count();
        long totalOrders    = orderRepository.count();
        BigDecimal revenue  = orderRepository.sumDeliveredRevenue();
        long ordersThisMonth = orderRepository.findOrdersThisMonth().size();

        List<CategoryCountDto> byCategory = Arrays.stream(CropCategory.values())
                .map(cat -> new CategoryCountDto(cat.name(),
                        cropRepository.findAll().stream()
                                .filter(c -> c.getCategory() == cat).count()))
                .filter(c -> c.getCount() > 0)
                .collect(Collectors.toList());

        return AdminAnalyticsDto.builder()
                .totalUsers(totalUsers).totalFarmers(totalFarmers)
                .totalCustomers(totalCustomers).pendingFarmers(pendingFarmers)
                .totalCrops(totalCrops).totalOrders(totalOrders)
                .totalRevenue(revenue != null ? revenue : BigDecimal.ZERO)
                .ordersThisMonth(ordersThisMonth)
                .cropsByCategory(byCategory).build();
    }
}
