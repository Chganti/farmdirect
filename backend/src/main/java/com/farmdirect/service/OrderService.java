package com.farmdirect.service;

import com.farmdirect.dto.*;
import com.farmdirect.entity.*;
import com.farmdirect.entity.Order.OrderStatus;
import com.farmdirect.exception.FarmDirectException;
import com.farmdirect.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class OrderService {

    private final OrderRepository    orderRepository;
    private final CropRepository     cropRepository;
    private final UserRepository     userRepository;
    private final CartItemRepository cartItemRepository;

    /** Customer places a new order */
    public OrderResponse placeOrder(Long customerId, PlaceOrderRequest req) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new FarmDirectException("Customer not found"));

        List<OrderItem> items = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (OrderItemRequest ir : req.getItems()) {
            Crop crop = cropRepository.findById(ir.getCropId())
                    .orElseThrow(() -> new FarmDirectException("Crop not found: " + ir.getCropId()));

            if (!crop.getIsAvailable())
                throw new FarmDirectException("Crop is unavailable: " + crop.getName());
            if (crop.getQuantityKg().compareTo(ir.getQuantityKg()) < 0)
                throw new FarmDirectException("Insufficient stock for: " + crop.getName()
                        + " (available: " + crop.getQuantityKg() + " kg)");

            BigDecimal subtotal = crop.getPricePerKg().multiply(ir.getQuantityKg());
            items.add(OrderItem.builder()
                    .crop(crop).quantityKg(ir.getQuantityKg())
                    .pricePerKg(crop.getPricePerKg()).subtotal(subtotal).build());
            total = total.add(subtotal);

            // Deduct stock
            crop.setQuantityKg(crop.getQuantityKg().subtract(ir.getQuantityKg()));
            if (crop.getQuantityKg().compareTo(BigDecimal.ZERO) == 0)
                crop.setIsAvailable(false);
            cropRepository.save(crop);
        }

        Order order = Order.builder()
                .customer(customer).totalPrice(total)
                .status(OrderStatus.PENDING)
                .deliveryAddress(req.getDeliveryAddress())
                .notes(req.getNotes()).items(items).build();
        items.forEach(i -> i.setOrder(order));

        Order saved = orderRepository.save(order);
        cartItemRepository.deleteByCustomerId(customerId); // clear cart
        log.info("Order #{} placed by customer {}", saved.getId(), customerId);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> getCustomerOrders(Long customerId, int page, int size) {
        Page<Order> p = orderRepository.findByCustomerId(customerId,
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return toPageResponse(p);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> getFarmerOrders(Long farmerId, int page, int size) {
        Page<Order> p = orderRepository.findByItems_Crop_FarmerId(farmerId,
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return toPageResponse(p);
    }

    public OrderResponse updateOrderStatus(Long orderId, String newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new FarmDirectException("Order not found: " + orderId));
        try {
            order.setStatus(OrderStatus.valueOf(newStatus.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new FarmDirectException("Invalid order status: " + newStatus);
        }
        return mapToResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> getAllOrders(int page, int size) {
        return toPageResponse(orderRepository.findAll(
                PageRequest.of(page, size, Sort.by("createdAt").descending())));
    }

    // ─── Helpers ────────────────────────────────────────────────

    private OrderResponse mapToResponse(Order o) {
        List<OrderItemResponse> itemResponses = o.getItems().stream()
                .map(i -> OrderItemResponse.builder()
                        .id(i.getId()).cropId(i.getCrop().getId())
                        .cropName(i.getCrop().getName())
                        .cropImageUrl(i.getCrop().getImageUrl())
                        .quantityKg(i.getQuantityKg()).pricePerKg(i.getPricePerKg())
                        .subtotal(i.getSubtotal()).build())
                .toList();

        return OrderResponse.builder()
                .id(o.getId()).customerId(o.getCustomer().getId())
                .customerName(o.getCustomer().getName())
                .totalPrice(o.getTotalPrice()).status(o.getStatus().name())
                .deliveryAddress(o.getDeliveryAddress()).notes(o.getNotes())
                .items(itemResponses).createdAt(o.getCreatedAt())
                .updatedAt(o.getUpdatedAt()).build();
    }

    private PageResponse<OrderResponse> toPageResponse(Page<Order> page) {
        return PageResponse.<OrderResponse>builder()
                .content(page.getContent().stream().map(this::mapToResponse).toList())
                .page(page.getNumber()).size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages()).last(page.isLast()).build();
    }
}
