package com.farmdirect.repository;

import com.farmdirect.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    @Query("""
           SELECT oi
           FROM OrderItem oi
           WHERE oi.crop.farmer.id = :farmerId
           ORDER BY oi.order.createdAt DESC
           """)
    List<OrderItem> findByFarmerIdOrderByOrderCreatedAtDesc(@Param("farmerId") Long farmerId);
}