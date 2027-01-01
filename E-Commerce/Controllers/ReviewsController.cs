using E_Commerce.DTOs.ReviewDTOs;
using E_Commerce.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReviewsController : ControllerBase
    {
        private readonly ReviewService _reviewService;

        public ReviewsController(ReviewService reviewService)
        {
            _reviewService = reviewService;
        }

        private string GetUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        }

        [HttpGet("product/{productId}")]
        public async Task<IActionResult> GetByProduct(int productId)
        {
            var reviews = await _reviewService.GetByProductIdAsync(productId);
            return Ok(reviews);
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Create(ReviewCreateDto dto)
        {
            var (review, error) = await _reviewService.CreateAsync(GetUserId(), dto);
            if (review == null)
            {
                return BadRequest(error ?? "تعذر إضافة التقييم");
            }

            return CreatedAtAction(nameof(GetByProduct), new { productId = review.ProductId }, review);
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var isAdmin = User.IsInRole("Admin");
            var deleted = await _reviewService.DeleteAsync(id, GetUserId(), isAdmin);
            if (!deleted)
            {
                return NotFound("التقييم غير موجود");
            }

            return Ok("تم حذف التقييم بنجاح");
        }
    }
}
