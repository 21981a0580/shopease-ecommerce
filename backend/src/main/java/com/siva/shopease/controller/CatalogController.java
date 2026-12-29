package com.siva.shopease.controller;

import com.siva.shopease.dto.Dtos.*;
import com.siva.shopease.service.CatalogService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/categories")
    public List<CategoryResponse> categories() {
        return catalogService.listCategories();
    }

    @GetMapping("/products")
    public List<ProductResponse> products(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search
    ) {
        return catalogService.listProducts(categoryId, search, false);
    }

    @GetMapping("/products/{id}")
    public ProductResponse product(@PathVariable Long id) {
        return catalogService.getProduct(id);
    }
}
