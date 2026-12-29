package com.siva.shopease.service;

import com.siva.shopease.dto.Dtos.*;
import com.siva.shopease.entity.*;
import com.siva.shopease.exception.GlobalExceptionHandler.*;
import com.siva.shopease.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class CartOrderService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final CategoryRepository categoryRepository;

    public CartOrderService(UserRepository userRepository, ProductRepository productRepository,
                            CartItemRepository cartItemRepository, OrderRepository orderRepository,
                            CategoryRepository categoryRepository) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.cartItemRepository = cartItemRepository;
        this.orderRepository = orderRepository;
        this.categoryRepository = categoryRepository;
    }

    public CartResponse getCart(String userEmail) {
        User user = getUser(userEmail);
        return buildCartResponse(cartItemRepository.findByUserIdOrderByIdAsc(user.getId()));
    }

    @Transactional
    public CartResponse addToCart(String userEmail, CartAddRequest req) {
        User user = getUser(userEmail);
        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> new NotFoundException("Product not found"));
        if (!product.isActive()) {
            throw new BusinessException("Product is no longer available");
        }

        CartItem item = cartItemRepository.findByUserIdAndProductId(user.getId(), product.getId())
                .orElse(new CartItem(user, product, 0));
        int newQty = item.getQuantity() + req.quantity();
        if (newQty > product.getStockQuantity()) {
            throw new BusinessException("Only " + product.getStockQuantity() + " unit(s) available in stock");
        }
        item.setQuantity(newQty);
        cartItemRepository.save(item);
        return buildCartResponse(cartItemRepository.findByUserIdOrderByIdAsc(user.getId()));
    }

    @Transactional
    public CartResponse updateCartItem(String userEmail, Long itemId, CartUpdateRequest req) {
        User user = getUser(userEmail);
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new NotFoundException("Cart item not found"));
        if (!item.getUser().getId().equals(user.getId())) {
            throw new BusinessException("Cannot modify another user's cart item");
        }
        if (req.quantity() > item.getProduct().getStockQuantity()) {
            throw new BusinessException("Only " + item.getProduct().getStockQuantity() + " unit(s) available");
        }
        item.setQuantity(req.quantity());
        cartItemRepository.save(item);
        return buildCartResponse(cartItemRepository.findByUserIdOrderByIdAsc(user.getId()));
    }

    @Transactional
    public CartResponse removeCartItem(String userEmail, Long itemId) {
        User user = getUser(userEmail);
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new NotFoundException("Cart item not found"));
        if (!item.getUser().getId().equals(user.getId())) {
            throw new BusinessException("Cannot delete another user's cart item");
        }
        cartItemRepository.delete(item);
        return buildCartResponse(cartItemRepository.findByUserIdOrderByIdAsc(user.getId()));
    }

    @Transactional
    public void clearCart(String userEmail) {
        User user = getUser(userEmail);
        cartItemRepository.deleteByUserId(user.getId());
    }

    /**
     * Transactional checkout: validates stock, decrements product inventory,
     * persists Order + OrderItems, and clears CartItem rows atomically.
     */
    @Transactional(rollbackFor = Exception.class)
    public OrderResponse checkout(String userEmail, CheckoutRequest req) {
        User user = getUser(userEmail);
        List<CartItem> cartItems = cartItemRepository.findByUserIdOrderByIdAsc(user.getId());
        if (cartItems.isEmpty()) {
            throw new BusinessException("Your cart is empty");
        }

        Order order = new Order();
        order.setOrderNumber("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setUser(user);
        order.setStatus("CONFIRMED");
        order.setShippingAddress(req.shippingAddress().trim());

        BigDecimal total = BigDecimal.ZERO;
        for (CartItem ci : cartItems) {
            Product product = productRepository.findById(ci.getProduct().getId())
                    .orElseThrow(() -> new NotFoundException("Product not found"));
            if (!product.isActive() || product.getStockQuantity() < ci.getQuantity()) {
                throw new BusinessException("Insufficient stock for product: " + product.getName());
            }
            product.setStockQuantity(product.getStockQuantity() - ci.getQuantity());
            productRepository.save(product);

            OrderItem oi = new OrderItem(order, product, product.getName(), product.getPrice(), ci.getQuantity());
            order.getItems().add(oi);
            total = total.add(oi.getLineTotal());
        }

        order.setTotalAmount(total);
        Order savedOrder = orderRepository.save(order);
        cartItemRepository.deleteByUserId(user.getId());
        return toOrderResponse(savedOrder);
    }

    public List<OrderResponse> getMyOrders(String userEmail) {
        User user = getUser(userEmail);
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::toOrderResponse).toList();
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toOrderResponse).toList();
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Order not found: " + orderId));
        order.setStatus(status.trim().toUpperCase());
        return toOrderResponse(orderRepository.save(order));
    }

    public AdminStatsResponse getAdminStats() {
        List<Order> orders = orderRepository.findAll();
        BigDecimal revenue = orders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new AdminStatsResponse(
                productRepository.count(),
                categoryRepository.count(),
                orders.size(),
                revenue
        );
    }

    private User getUser(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }

    private CartResponse buildCartResponse(List<CartItem> items) {
        List<CartItemResponse> list = items.stream().map(ci -> {
            BigDecimal lineTotal = ci.getProduct().getPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
            return new CartItemResponse(
                    ci.getId(),
                    ci.getProduct().getId(),
                    ci.getProduct().getName(),
                    ci.getProduct().getImageUrl(),
                    ci.getProduct().getPrice(),
                    ci.getQuantity(),
                    ci.getProduct().getStockQuantity(),
                    lineTotal
            );
        }).toList();
        int totalItems = list.stream().mapToInt(CartItemResponse::quantity).sum();
        BigDecimal subtotal = list.stream().map(CartItemResponse::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new CartResponse(list, totalItems, subtotal);
    }

    private OrderResponse toOrderResponse(Order o) {
        List<OrderItemResponse> itemDtos = o.getItems().stream()
                .map(i -> new OrderItemResponse(i.getProduct().getId(), i.getProductName(), i.getUnitPrice(), i.getQuantity(), i.getLineTotal()))
                .toList();
        return new OrderResponse(
                o.getId(), o.getOrderNumber(), o.getUser().getFullName(), o.getUser().getEmail(),
                o.getTotalAmount(), o.getStatus(), o.getShippingAddress(), o.getCreatedAt(), itemDtos
        );
    }
}
