using E_Commerce.DTOs;
using E_Commerce.DTOs.OrderDTOs;
using E_Commerce.Models;
using E_Commerce.Repositories;

namespace E_Commerce.Services
{
    public class OrderService
    {
        private readonly OrderRepository _orderRepository;
        private readonly CartRepository _cartRepository;
        private readonly ProductRepository _productRepository;

        public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository,
            ProductRepository productRepository)
        {
            _orderRepository = orderRepository;
            _cartRepository = cartRepository;
            _productRepository = productRepository;
        }

        public async Task<List<OrderReadDto>> GetAllAsync()
        {
            var orders = await _orderRepository.GetAllAsync();
            return orders.Select(MapToDto).ToList();
        }

        public async Task<List<OrderReadDto>> GetByUserIdAsync(string userId)
        {
            var orders = await _orderRepository.GetByUserIdAsync(userId);
            return orders.Select(MapToDto).ToList();
        }

        public async Task<OrderReadDto?> GetByIdAsync(int id)
        {
            var order = await _orderRepository.GetByIdAsync(id);
            if (order == null)
            {
                return null;
            }

            return MapToDto(order);
        }

        public async Task<OrderReadDto?> CreateOrderFromCartAsync(string userId)
        {
            var cart = await _cartRepository.GetByUserIdAsync(userId);
            if (cart == null || !cart.CartItems.Any())
            {
                return null;
            }

            var orderItems = new List<OrderItem>();
            decimal totalAmount = 0;

            foreach (var cartItem in cart.CartItems)
            {
                var product = await _productRepository.GetById(cartItem.ProductId);
                if (product == null || product.Stock < cartItem.Quantity)
                {
                    return null;
                }

                // تنقيص الكمية من المخزون
                product.Stock -= cartItem.Quantity;

                orderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    Quantity = cartItem.Quantity,
                    UnitPrice = product.Price
                });

                totalAmount += product.Price * cartItem.Quantity;
            }

            var order = new Order
            {
                UserId = userId,
                OrderDate = DateTime.UtcNow,
                TotalAmount = totalAmount,
                Status = OrderStatus.Pending,
                OrderItems = orderItems
            };

            var createdOrder = await _orderRepository.CreateAsync(order);

            // تفريغ السلة بعد إتمام الطلب
            cart.CartItems.Clear();
            await _cartRepository.SaveAsync();

            var fullOrder = await _orderRepository.GetByIdAsync(createdOrder.Id);
            return MapToDto(fullOrder!);
        }

        public async Task<OrderReadDto?> UpdateStatusAsync(int id, OrderStatus newStatus)
        {
            var order = await _orderRepository.GetByIdAsync(id);
            if (order == null)
            {
                return null;
            }

            order.Status = newStatus;
            await _orderRepository.SaveAsync();

            return MapToDto(order);
        }

        private OrderReadDto MapToDto(Order order)
        {
            return new OrderReadDto
            {
                Id = order.Id,
                UserId = order.UserId,
                CustomerName = order.User != null ? order.User.FullName : string.Empty,
                CustomerEmail = order.User != null ? order.User.Email ?? string.Empty : string.Empty,
                OrderDate = order.OrderDate,
                TotalAmount = order.TotalAmount,
                Status = order.Status.ToString(),
                OrderItems = order.OrderItems.Select(i => new OrderItemReadDto
                {
                    ProductId = i.ProductId,
                    ProductName = i.Product != null ? i.Product.Name : string.Empty,
                    UnitPrice = i.UnitPrice,
                    Quantity = i.Quantity,
                    SubTotal = i.UnitPrice * i.Quantity
                }).ToList()
            };
        }
    }
}
