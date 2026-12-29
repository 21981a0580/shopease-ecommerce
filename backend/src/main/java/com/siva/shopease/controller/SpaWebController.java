package com.siva.shopease.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaWebController {

    @GetMapping(value = {"/login", "/register", "/cart", "/orders", "/admin"})
    public String forwardSpa() {
        return "forward:/index.html";
    }
}
