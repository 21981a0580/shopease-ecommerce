package com.siva.shopease.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class Dtos {

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 100) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 64) String password
    ) {}

    public record AuthResponse(String token, Long userId, String fullName, String email, String role) {}

    public record CategoryRequest(
            @NotBlank @Size(max = 80) String name,
            @Size(max = 300) String description
    ) {}

    public record CategoryResponse(Long id, String name, String slug, String description, long productCount) {}

    public record ProductRequest(
            @NotBlank @Size(max = 140) String name,
            @Size(max = 600) String description,
            @NotNull @DecimalMin(value = "0.01") BigDecimal price,
            @NotNull @Min(0) Integer stockQuantity,
            @Size(max = 500) String imageUrl,
            @NotNull Long categoryId,
            Boolean active
    ) {}

    public record ProductResponse(
            Long id, String name, String description, BigDecimal price,
            Integer stockQuantity, String imageUrl, boolean active,
            Long categoryId, String categoryName
    ) {}

    public record CartAddRequest(@NotNull Long productId, @NotNull @Min(1) Integer quantity) {}
    public record CartUpdateRequest(@NotNull @Min(1) Integer quantity) {}

    public record CartItemResponse(
            Long id, Long productId, String productName, String imageUrl,
            BigDecimal unitPrice, Integer quantity, Integer availableStock, BigDecimal lineTotal
    ) {}

    public record CartResponse(List<CartItemResponse> items, int totalItems, BigDecimal subtotal) {}

    public record CheckoutRequest(@NotBlank(message = "Shipping address is required") @Size(min = 8, max = 300) String shippingAddress) {}

    public record OrderItemResponse(Long productId, String productName, BigDecimal unitPrice, Integer quantity, BigDecimal lineTotal) {}

    public record OrderResponse(
            Long id, String orderNumber, String customerName, String customerEmail,
            BigDecimal totalAmount, String status, String shippingAddress,
            LocalDateTime createdAt, List<OrderItemResponse> items
    ) {}

    public record OrderStatusRequest(@NotBlank String status) {}

    public record AdminStatsResponse(long totalProducts, long totalCategories, long totalOrders, BigDecimal totalRevenue) {}
}
