package com.farmdirect.repository;

import com.farmdirect.entity.*;
import com.farmdirect.entity.Crop.CropCategory;
import com.farmdirect.entity.User.Role;
import com.farmdirect.entity.User.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    Page<User> findByRole(Role role, Pageable pageable);
    List<User> findByRole(Role role);
    long countByRole(Role role);
    long countByRoleAndStatus(Role role, UserStatus status);
}
