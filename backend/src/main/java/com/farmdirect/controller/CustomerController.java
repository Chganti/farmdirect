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

import java.util.List;

@RestController
@RequestMapping("/customer")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Customer Dashboard")
public class CustomerController {

    private final OrderService   orderService;
    private final CartService    cartService;
    private final UserRepository userRepository;

    private Long customerId(UserDetails p) {
        return userRepository.findByEmail(p.getUsername())
                .orElseThrow(() -> new FarmDirectException("Customer not found"))
                .getId();
    }

    // ─── Orders ────────────────────────────────────────────────

    @PostMapping("/orders")
    @Operation(summary = "Place a new order")
    public ResponseEntity<ApiResponse<OrderResponse>> placeOrder(
            @AuthenticationPrincipal UserDetails p,
            @Valid @RequestBody PlaceOrderRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(orderService.placeOrder(customerId(p), req), "Order placed successfully!"));
    }

    @GetMapping("/orders")
    @Operation(summary = "Get my order history")
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> myOrders(
            @AuthenticationPrincipal UserDetails p,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(
                ApiResponse.ok(orderService.getCustomerOrders(customerId(p), page, size), "OK"));
    }

    // ─── Cart ──────────────────────────────────────────────────

    @GetMapping("/cart")
    @Operation(summary = "Get my cart items")
    public ResponseEntity<ApiResponse<List<CartResponse>>> getCart(
            @AuthenticationPrincipal UserDetails p) {
        return ResponseEntity.ok(
                ApiResponse.ok(cartService.getCart(customerId(p)), "OK"));
    }

    @PostMapping("/cart")
    @Operation(summary = "Add a crop to cart (or update quantity if already present)")
    public ResponseEntity<ApiResponse<CartResponse>> addToCart(
            @AuthenticationPrincipal UserDetails p,
            @Valid @RequestBody CartItemRequest req) {
        return ResponseEntity.ok(
                ApiResponse.ok(cartService.addToCart(customerId(p), req), "Added to cart"));
    }

    @PutMapping("/cart/{itemId}")
    @Operation(summary = "Update cart item quantity")
    public ResponseEntity<ApiResponse<CartResponse>> updateCartItem(
            @AuthenticationPrincipal UserDetails p,
            @PathVariable Long itemId,
            @Valid @RequestBody CartItemRequest req) {
        return ResponseEntity.ok(
                ApiResponse.ok(cartService.updateCartItem(customerId(p), itemId, req), "Cart updated"));
    }

    @DeleteMapping("/cart/{itemId}")
    @Operation(summary = "Remove an item from cart")
    public ResponseEntity<ApiResponse<Void>> removeCartItem(
            @AuthenticationPrincipal UserDetails p,
            @PathVariable Long itemId) {
        cartService.removeFromCart(customerId(p), itemId);
        return ResponseEntity.ok(ApiResponse.ok(null, "Item removed from cart"));
    }
}
