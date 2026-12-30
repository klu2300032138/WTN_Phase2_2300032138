
package order_service.order;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private OrderService orderService;

    private Order order;

    @BeforeEach
    void setUp() {
        order = new Order();
        order.setCustomerEmail("customer@gmail.com");
        order.setFoodName("Pizza");
        order.setQuantity(2);
        order.setPrice(199);
        order.setAddress("Hyderabad");
    }

    @Test
    void testPlaceOrder() {

        when(orderRepository.save(any(Order.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Order savedOrder = orderService.placeOrder(
                order, "Bearer test-token");

        assertEquals(398, savedOrder.getTotalAmount());
        assertEquals("Order Confirmed", savedOrder.getStatus());
        assertNotNull(savedOrder.getOrderDate());

        verify(orderRepository, times(1)).save(any(Order.class));
    }

    @Test
    void testGetCustomerOrders() {

        when(orderRepository.findByCustomerEmail("customer@gmail.com"))
                .thenReturn(List.of(order));

        List<Order> orders =
                orderService.getCustomerOrders("customer@gmail.com");

        assertEquals(1, orders.size());
        assertEquals("Pizza", orders.get(0).getFoodName());
    }

    @Test
    void testGetAllOrders() {

        when(orderRepository.findAll())
                .thenReturn(List.of(order));

        List<Order> orders = orderService.getAllOrders();

        assertEquals(1, orders.size());
    }

    @Test
    void testUpdateOrderStatus() {

        when(orderRepository.findById(1L))
                .thenReturn(Optional.of(order));

        when(orderRepository.save(any(Order.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Order updatedOrder = orderService.updateOrderStatus(
                1L, "Preparing", "Bearer test-token");

        assertEquals("Preparing", updatedOrder.getStatus());
    }

    @Test
    void testInvalidOrderStatus() {

        when(orderRepository.findById(1L))
                .thenReturn(Optional.of(order));

        assertThrows(
                IllegalArgumentException.class,
                () -> orderService.updateOrderStatus(
                        1L, "Cancelled", "Bearer test-token")
        );
    }

    @Test
    void testOrderNotFound() {

        when(orderRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                RuntimeException.class,
                () -> orderService.updateOrderStatus(
                        99L, "Preparing", "Bearer test-token")
        );
    }
}
