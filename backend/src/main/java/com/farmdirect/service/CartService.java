package com.farmdirect.service;

import com.farmdirect.dto.*;
import com.farmdirect.entity.*;
import com.farmdirect.exception.FarmDirectException;
import com.farmdirect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final CropRepository cropRepository;
    private final UserRepository userRepository;
    private final CropService cropService;

    @Transactional(readOnly = true)
    public List<CartResponse> getCart(Long customerId) {
        return cartItemRepository.findByCustomerId(customerId).stream()
                .map(this::mapToResponse).toList();
    }

    public CartResponse addToCart(Long customerId, CartItemRequest req) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new FarmDirectException("Customer not found"));
        Crop crop = cropRepository.findById(req.getCropId())
                .orElseThrow(() -> new FarmDirectException("Crop not found: " + req.getCropId()));

        if (!crop.getIsAvailable()) {
            throw new FarmDirectException("Crop is currently unavailable: " + crop.getName());
        }

        // Upsert: update quantity if already in cart
        CartItem item = cartItemRepository
                .findByCustomerIdAndCropId(customerId, req.getCropId())
                .orElse(CartItem.builder().customer(customer).crop(crop).build());
        item.setQuantityKg(req.getQuantityKg());
        return mapToResponse(cartItemRepository.save(item));
    }

    public CartResponse updateCartItem(Long customerId, Long cartItemId, CartItemRequest req) {
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new FarmDirectException("Cart item not found: " + cartItemId));
        if (!item.getCustomer().getId().equals(customerId)) {
            throw new AccessDeniedException("Not your cart item");
        }
        item.setQuantityKg(req.getQuantityKg());
        return mapToResponse(cartItemRepository.save(item));
    }

    public void removeFromCart(Long customerId, Long cartItemId) {
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new FarmDirectException("Cart item not found: " + cartItemId));
        if (!item.getCustomer().getId().equals(customerId)) {
            throw new AccessDeniedException("Not your cart item");
        }
        cartItemRepository.delete(item);
    }

    private CartResponse mapToResponse(CartItem ci) {
        BigDecimal subtotal = ci.getCrop().getPricePerKg().multiply(ci.getQuantityKg());
        return CartResponse.builder()
                .id(ci.getId())
                .crop(cropService.mapToResponse(ci.getCrop()))
                .quantityKg(ci.getQuantityKg())
                .subtotal(subtotal).build();
    }
}
