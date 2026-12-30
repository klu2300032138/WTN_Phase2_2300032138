
package order_service.order;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public Order placeOrder(
             @Valid @RequestBody Order order,
            Authentication authentication,
            HttpServletRequest request) {

        order.setCustomerEmail(authentication.getName());

        String token = request.getHeader("Authorization");

        return orderService.placeOrder(order, token);
    }

    @GetMapping("/{email}")
    public List<Order> getCustomerOrders(
            @PathVariable String email,
            Authentication authentication) {

        String loggedInEmail = authentication.getName();

        if (!loggedInEmail.equalsIgnoreCase(email)) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "You can only view your own orders."
            );
        }

        return orderService.getCustomerOrders(loggedInEmail);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Order> getAllOrders() {
        return orderService.getAllOrders();
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public Order updateOrderStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request,
            HttpServletRequest httpRequest) {

        String status = request.get("status");
        String token = httpRequest.getHeader("Authorization");

        return orderService.updateOrderStatus(id, status, token);
    }
}
