# Foodie Express – Online Food Delivery System

## Project Overview
Foodie Express is a full-stack online food ordering and delivery application. Customers can register, log in, browse food items, place orders, view their order history, and receive notifications about order updates. Administrators can manage orders and update their status.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML
- CSS
- Vite

### Backend
- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- REST APIs
- JWT Authentication
- Microservices Architecture

### Database
- MySQL

### Tools
- Visual Studio Code
- MySQL Workbench
- Maven
- Git and GitHub
- Swagger / OpenAPI
- JUnit and Mockito
- Netflix Eureka
- Spring Cloud API Gateway

## Microservices Architecture

| Service | Port | Responsibility |
|---|---:|---|
| AuthService | 8081 | Registration, login and JWT generation |
| OrderService | 8082 | Order creation and management |
| NotificationService | 8083 | Customer notifications |
| UserService | 8084 | Customer profile management |
| API Gateway | 8090 | Routes client requests |
| Eureka Server | 8761 | Service discovery |

## Main Features

1. Customer registration and login.
2. JWT-based authentication.
3. Role-based access control for customers and administrators.
4. Food ordering and order history.
5. Order status management.
6. Customer notifications.
7. User profile CRUD operations.
8. MySQL database integration.
9. API documentation using Swagger.
10. Input validation and exception handling.
11. Automated backend tests using JUnit and Mockito.
12. Microservice registration and discovery using Eureka.

## Database Configuration

Create a MySQL database:

```sql
CREATE DATABASE food_ordering;
```

Configure your database username and password in each backend service's `application.properties` file.

Do not upload database passwords or JWT secrets to GitHub.

## How to Run the Project

Start the backend services in separate terminals:

1. Eureka Server
2. AuthService
3. UserService
4. OrderService
5. NotificationService
6. API Gateway

Run each service using its Maven Wrapper:

```cmd
mvnw.cmd spring-boot:run
```

Start the frontend:

```cmd
cd /d "D:\Online Food Delivery\frontend"
npm install
npm run dev
```

Open the application:

http://localhost:5173

## API Documentation

- OrderService: http://localhost:8082/swagger-ui/index.html
- UserService: http://localhost:8084/swagger-ui/index.html

## Testing

Backend tests are implemented using JUnit and Mockito.

Run tests from a service's backend folder:

```cmd
mvnw.cmd clean test
```

## Future Enhancements

- Apache Kafka-based asynchronous communication.
- Online payment gateway integration.
- Live delivery tracking.
- Restaurant management.
- Deployment to a cloud platform.

## Author

Bevara Kavya

B.Tech – Computer Science and Engineering  
Specialization: Data Engineering for AI
