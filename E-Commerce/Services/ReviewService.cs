using E_Commerce.DTOs.ReviewDTOs;
using E_Commerce.Models;
using E_Commerce.Repositories;

namespace E_Commerce.Services
{
    public class ReviewService
    {
        private readonly ReviewRepository _reviewRepository;
        private readonly ProductRepository _productRepository;

        public ReviewService(ReviewRepository reviewRepository, ProductRepository productRepository)
        {
            _reviewRepository = reviewRepository;
            _productRepository = productRepository;
        }

        public async Task<List<ReviewReadDto>> GetByProductIdAsync(int productId)
        {
            var reviews = await _reviewRepository.GetByProductIdAsync(productId);
            return reviews.Select(MapToDto).ToList();
        }

        public async Task<(ReviewReadDto? Review, string? Error)> CreateAsync(string userId, ReviewCreateDto dto)
        {
            if (dto.Rating < 1 || dto.Rating > 5)
            {
                return (null, "التقييم يجب أن يكون بين 1 و 5");
            }

            var product = await _productRepository.GetById(dto.ProductId);
            if (product == null)
            {
                return (null, "المنتج غير موجود");
            }

            if (await _reviewRepository.ExistsForUserAsync(dto.ProductId, userId))
            {
                return (null, "لقد قمت بتقييم هذا المنتج بالفعل");
            }

            var review = new Review
            {
                ProductId = dto.ProductId,
                UserId = userId,
                Rating = dto.Rating,
                Comment = dto.Comment
            };

            await _reviewRepository.CreateAsync(review);

            var created = await _reviewRepository.GetByIdAsync(review.Id);
            return (MapToDto(created!), null);
        }

        public async Task<bool> DeleteAsync(int id, string requesterId, bool isAdmin)
        {
            var review = await _reviewRepository.GetByIdAsync(id);
            if (review == null)
            {
                return false;
            }

            if (review.UserId != requesterId && !isAdmin)
            {
                return false;
            }

            return await _reviewRepository.DeleteAsync(review);
        }

        private static ReviewReadDto MapToDto(Review review)
        {
            return new ReviewReadDto
            {
                Id = review.Id,
                ProductId = review.ProductId,
                UserId = review.UserId,
                UserName = review.User != null ? review.User.FullName : string.Empty,
                Rating = review.Rating,
                Comment = review.Comment,
                CreatedAt = review.CreatedAt
            };
        }
    }
}
