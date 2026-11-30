package com.bookstore.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Khi build chung (frontend/dist copy vào resources/static), F5 ở các route của React
 * như /staff/orders sẽ được chuyển về index.html để React Router xử lý.
 */
@Controller
public class SpaForwardController {

    @GetMapping({"/", "/{path:^(?!api|swagger-ui|v3)[^.]*}", "/{path:^(?!api|swagger-ui|v3)[^.]*}/**"})
    public String forward() {
        return "forward:/index.html";
    }
}
