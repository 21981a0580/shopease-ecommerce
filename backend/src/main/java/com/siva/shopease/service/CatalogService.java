package com.siva.shopease.service;

import com.siva.shopease.dto.Dtos.*;
import com.siva.shopease.entity.Category;
import com.siva.shopease.entity.Product;
import com.siva.shopease.exception.GlobalExceptionHandler.*;
import com.siva.shopease.repository.CategoryRepository;
import com.siva.shopease.repository.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CatalogService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CatalogService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    public List<CategoryResponse> listCategories() {
        return categoryRepository.findAll(Sort.by("name").ascending()).stream()
                .map(c -> new CategoryResponse(c.getId(), c.getName(), c.getSlug(), c.getDescription(),
                        productRepository.countByCategoryId(c.getId())))
                .toList();
    }

    @Transactional
    public CategoryResponse createCategory(CategoryRequest req) {
        String name = req.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BusinessException("Category already exists: " + name);
        }
        String slug = toSlug(name);
        Category saved = categoryRepository.save(new Category(name, slug, req.description() != null ? req.description().trim() : ""));
        return new CategoryResponse(saved.getId(), saved.getName(), saved.getSlug(), saved.getDescription(), 0);
    }

    @Transactional
    public CategoryResponse updateCategory(Long id, CategoryRequest req) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Category not found: " + id));
        String name = req.name().trim();
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new BusinessException("Category name already in use: " + name);
        }
        c.setName(name);
        c.setSlug(toSlug(name));
        c.setDescription(req.description() != null ? req.description().trim() : "");
        Category saved = categoryRepository.save(c);
        return new CategoryResponse(saved.getId(), saved.getName(), saved.getSlug(), saved.getDescription(),
                productRepository.countByCategoryId(saved.getId()));
    }

    @Transactional
    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new NotFoundException("Category not found: " + id);
        }
        long count = productRepository.countByCategoryId(id);
        if (count > 0) {
            throw new BusinessException("Cannot delete category with " + count + " linked product(s)");
        }
        categoryRepository.deleteById(id);
    }

    public List<ProductResponse> listProducts(Long categoryId, String search, boolean includeInactive) {
        String s = (search != null && !search.isBlank()) ? search.trim() : null;
        return productRepository.searchProducts(categoryId, s, includeInactive).stream()
                .map(this::toProductResponse)
                .toList();
    }

    public ProductResponse getProduct(Long id) {
        return toProductResponse(productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Product not found: " + id)));
    }

    @Transactional
    public ProductResponse createProduct(ProductRequest req) {
        Category cat = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new NotFoundException("Category not found: " + req.categoryId()));
        Product p = new Product(
                req.name().trim(),
                req.description() != null ? req.description().trim() : "",
                req.price(),
                req.stockQuantity(),
                req.imageUrl() != null ? req.imageUrl().trim() : "",
                cat
        );
        p.setActive(req.active() == null || req.active());
        return toProductResponse(productRepository.save(p));
    }

    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest req) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Product not found: " + id));
        Category cat = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new NotFoundException("Category not found: " + req.categoryId()));
        p.setName(req.name().trim());
        p.setDescription(req.description() != null ? req.description().trim() : "");
        p.setPrice(req.price());
        p.setStockQuantity(req.stockQuantity());
        p.setImageUrl(req.imageUrl() != null ? req.imageUrl().trim() : "");
        p.setCategory(cat);
        if (req.active() != null) p.setActive(req.active());
        return toProductResponse(productRepository.save(p));
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Product not found: " + id));
        p.setActive(false);
        productRepository.save(p);
    }

    private ProductResponse toProductResponse(Product p) {
        return new ProductResponse(
                p.getId(), p.getName(), p.getDescription(), p.getPrice(),
                p.getStockQuantity(), p.getImageUrl(), p.isActive(),
                p.getCategory().getId(), p.getCategory().getName()
        );
    }

    private String toSlug(String name) {
        return name.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
    }
}
