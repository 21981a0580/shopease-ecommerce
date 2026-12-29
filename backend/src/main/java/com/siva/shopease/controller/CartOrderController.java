package com.siva.shopease.controller;

import com.siva.shopease.dto.Dtos.*;
import com.siva.shopease.service.CartOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CartOrderController {

    private final CartOrderService cartOrderService;

    public CartOrderController(CartOrderService cartOrderService) {
        this.cartOrderService = cartOrderService;
    }

    @GetMapping("/cart")
    public CartResponse getCart(Authentication auth) {
        return cartOrderService.getCart(auth.getName());
    }

    @PostMapping("/cart")
    public CartResponse addToCart(Authentication auth, @Valid @RequestBody CartAddRequest req) {
        return cartOrderService.addToCart(auth.getName(), req);
    }

    @PutMapping("/cart/{itemId}")
    public CartResponse updateCartItem(Authentication auth, @PathVariable Long itemId, @Valid @RequestBody CartUpdateRequest req) {
        return cartOrderService.updateCartItem(auth.getName(), itemId, req);
    }

    @DeleteMapping("/cart/{itemId}")
    public CartResponse removeCartItem(Authentication auth, @PathVariable Long itemId) {
        return cartOrderService.removeCartItem(auth.getName(), itemId);
    }

    @DeleteMapping("/cart")
    public ResponseEntity<Void> clearCart(Authentication auth) {
        cartOrderService.clearCart(auth.getName());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/orders/checkout")
    public ResponseEntity<OrderResponse> checkout(Authentication auth, @Valid @RequestBody CheckoutRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cartOrderService.checkout(auth.getName(), req));
    }

    @GetMapping("/orders/my")
    public List<OrderResponse> myOrders(Authentication auth) {
        return cartOrderService.getMyOrders(auth.getName());
    }
}
