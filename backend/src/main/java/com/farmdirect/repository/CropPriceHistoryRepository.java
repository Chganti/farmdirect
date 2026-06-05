package com.farmdirect.repository;

import com.farmdirect.entity.CropPriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CropPriceHistoryRepository extends JpaRepository<CropPriceHistory, Long> {}
