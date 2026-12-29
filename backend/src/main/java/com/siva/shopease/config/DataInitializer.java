package com.siva.shopease.config;

import com.siva.shopease.entity.Category;
import com.siva.shopease.entity.Product;
import com.siva.shopease.entity.User;
import com.siva.shopease.repository.CategoryRepository;
import com.siva.shopease.repository.ProductRepository;
import com.siva.shopease.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, CategoryRepository categoryRepository,
                           ProductRepository productRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            userRepository.saveAll(List.of(
                    new User("ShopEase Admin", "admin@shopease.com", passwordEncoder.encode("Admin@123"), "ADMIN"),
                    new User("Aarav Customer", "customer@shopease.com", passwordEncoder.encode("Customer@123"), "CUSTOMER")
            ));
        }

        if (categoryRepository.count() == 0) {
            Category electronics = categoryRepository.save(new Category("Electronics", "electronics", "Laptops, monitors, and high-performance hardware"));
            Category audio = categoryRepository.save(new Category("Audio", "audio", "Wireless headphones, earbuds, and studio speakers"));
            Category accessories = categoryRepository.save(new Category("Accessories", "accessories", "Keyboards, mice, hubs, and desk essentials"));
            Category wearables = categoryRepository.save(new Category("Wearables", "wearables", "Smartwatches and fitness trackers"));

            productRepository.saveAll(List.of(
                    new Product("AeroBook Pro 14 Laptop", "Ultra-thin developer laptop with 16GB RAM, 512GB NVMe SSD, and 14-inch Retina display.", new BigDecimal("74999"), 18, "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80", electronics),
                    new Product("UltraWide 27\" 4K Monitor", "IPS UHD 4K display with USB-C 65W power delivery and 99% sRGB accuracy.", new BigDecimal("29999"), 24, "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80", electronics),
                    new Product("Pulse ANC Wireless Headphones", "Active noise-cancelling over-ear headphones with 40-hour battery life and multipoint Bluetooth.", new BigDecimal("12499"), 35, "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80", audio),
                    new Product("AirBuds Studio Pro", "True wireless earbuds with spatial audio, wireless charging case, and IPX5 rating.", new BigDecimal("5499"), 50, "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80", audio),
                    new Product("KeyCraft Mechanical Keyboard", "Hot-swappable 75% tactile mechanical keyboard with aluminum frame and white backlight.", new BigDecimal("6999"), 40, "https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&q=80", accessories),
                    new Product("Precision Ergo Wireless Mouse", "Dual-mode Bluetooth/2.4GHz ergonomic mouse with silent switches and USB-C fast charge.", new BigDecimal("3299"), 60, "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80", accessories),
                    new Product("ChronoFit SmartWatch S4", "AMOLED fitness smartwatch with GPS, SpO2 monitoring, and 10-day battery.", new BigDecimal("8999"), 28, "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80", wearables),
                    new Product("USB-C 8-in-1 Aluminum Hub", "4K HDMI, Gigabit Ethernet, 100W PD pass-through, SD/TF card readers, and 3x USB 3.0.", new BigDecimal("2499"), 75, "https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?w=600&q=80", accessories)
            ));
        }
    }
}
