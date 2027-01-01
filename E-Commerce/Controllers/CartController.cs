using E_Commerce.DTOs;
using E_Commerce.DTOs.CartDTOs;
using E_Commerce.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CartController : ControllerBase
    {
        private readonly CartService _cartService;

        public CartController(CartService cartService)
        {
            _cartService = cartService;
        }

        private string GetUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        }

        [HttpGet]
        public async Task<IActionResult> GetCart()
        {
            var cart = await _cartService.GetCartAsync(GetUserId());
            return Ok(cart);
        }

        [HttpPost]
        public async Task<IActionResult> AddToCart(AddToCartDto dto)
        {
            var cart = await _cartService.AddToCartAsync(GetUserId(), dto);
            if (cart == null)
            {
                return BadRequest("الكمية غير صحيحة أو المنتج غير متوفر بالمخزون");
            }

            return Ok(cart);
        }

        [HttpDelete("{productId}")]
        public async Task<IActionResult> RemoveItem(int productId)
        {
            var removed = await _cartService.RemoveItemAsync(GetUserId(), productId);
            if (!removed)
            {
                return NotFound("المنتج غير موجود في السلة");
            }

            return Ok("تم حذف المنتج من السلة");
        }
    }
}
