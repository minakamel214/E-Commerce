using E_Commerce.Models;
using E_Commerce.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly OrderService _orderService;

        public OrdersController(OrderService orderService)
        {
            _orderService = orderService;
        }

        private string GetUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        }

        [HttpGet]
       [Authorize(Roles = "Admin")] 
        public async Task<IActionResult> GetAll()
        {
            var orders = await _orderService.GetAllAsync();
            return Ok(orders);
        }

        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            var orders = await _orderService.GetByUserIdAsync(GetUserId());
            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var order = await _orderService.GetByIdAsync(id);
            if (order == null)
            {
                return NotFound("الطلب غير موجود");
            }

            // Only the order owner or an Admin can view the order
            if (order.UserId != GetUserId() && !User.IsInRole("Admin"))
            {
                return Forbid();
            }

            return Ok(order);
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrderFromCart()
        {
            var order = await _orderService.CreateOrderFromCartAsync(GetUserId());
            if (order == null)
            {
                return BadRequest("السلة فارغة أو الكمية المطلوبة غير متوفرة بالمخزون");
            }

            return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
        }


        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] OrderStatus newStatus)
        {
            var order = await _orderService.UpdateStatusAsync(id, newStatus);
            if (order == null)
            {
                return NotFound("الطلب غير موجود");
            }

            return Ok(order);
        }

    }
}
