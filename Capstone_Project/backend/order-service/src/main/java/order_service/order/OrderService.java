
package order_service.order;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public Order placeOrder(Order order, String token) {

        order.setTotalAmount(order.getPrice() * order.getQuantity());
        order.setStatus("Order Confirmed");
        order.setOrderDate(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);

        sendNotification(
                savedOrder,
                "Your order for " + savedOrder.getFoodName()
                        + " has been confirmed!",
                token
        );

        return savedOrder;
    }

    public List<Order> getCustomerOrders(String customerEmail) {
        return orderRepository.findByCustomerEmail(customerEmail);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order updateOrderStatus(Long id, String status, String token) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));

        if (!List.of("Order Confirmed", "Preparing",
                "Out for Delivery", "Delivered").contains(status)) {
            throw new IllegalArgumentException("Invalid order status");
        }

        order.setStatus(status);
        Order updatedOrder = orderRepository.save(order);

        sendNotification(
                updatedOrder,
                "Your order for " + updatedOrder.getFoodName()
                        + " is now: " + updatedOrder.getStatus(),
                token
        );

        return updatedOrder;
    }

    private void sendNotification(
            Order order, String message, String token) {

        try {
            Map<String, String> notification = Map.of(
                    "customerEmail", order.getCustomerEmail(),
                    "message", message
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", token);

            HttpEntity<Map<String, String>> entity =
                    new HttpEntity<>(notification, headers);

            restTemplate.postForObject(
                    "http://localhost:8083/api/notifications",
                    entity,
                    String.class
            );

            System.out.println("Notification sent successfully!");

        } catch (Exception e) {
            System.out.println("Notification could not be sent: "
                    + e.getMessage());
        }
    }
}
