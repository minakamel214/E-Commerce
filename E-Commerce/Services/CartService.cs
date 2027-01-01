using E_Commerce.DTOs.CartDTOs;
using E_Commerce.Models;
using E_Commerce.Repositories;

namespace E_Commerce.Services
{
    public class CartService
    {
        private readonly CartRepository _cartRepository;
        private readonly ProductRepository _productRepository;

        public CartService(CartRepository cartRepository, ProductRepository productRepository)
        {
            _cartRepository = cartRepository;
            _productRepository = productRepository;
        }


        public async Task<CartReadDto> GetCartAsync(string userId)
        {
            var cart = await _cartRepository.GetByUserIdAsync(userId);
            if (cart == null)
            {
                return new CartReadDto { UserId = userId };
            }

            return MapToDto(cart);
        }

        public async Task<CartReadDto?> AddToCartAsync(string userId, AddToCartDto dto)
        {
            if (dto.Quantity <= 0)
            {
                return null;
            }

            var product = await _productRepository.GetById(dto.ProductId);
            if (product == null)
            {
                return null;
            }

            var cart = await _cartRepository.GetByUserIdAsync(userId);
            var existingItem = cart?.CartItems.FirstOrDefault(i => i.ProductId == dto.ProductId);
            var newQuantity = (existingItem?.Quantity ?? 0) + dto.Quantity;

            // Stock must cover the total quantity in the cart, not just the new addition
            if (product.Stock < newQuantity)
            {
                return null;
            }

            if (cart == null)
            {
                cart = await _cartRepository.CreateAsync(new Cart { UserId = userId });
            }

            if (existingItem != null)
            {
                existingItem.Quantity = newQuantity;
            }
            else
            {
                cart.CartItems.Add(new CartItem
                {
                    ProductId = dto.ProductId,
                    Quantity = dto.Quantity
                });
            }

            await _cartRepository.SaveAsync();

            var updatedCart = await _cartRepository.GetByUserIdAsync(userId);
            return MapToDto(updatedCart!);
        }

        public async Task<bool> RemoveItemAsync(string userId, int productId)
        {
            var cart = await _cartRepository.GetByUserIdAsync(userId);
            if (cart == null)
            {
                return false;
            }

            var item = cart.CartItems.FirstOrDefault(i => i.ProductId == productId);
            if (item == null)
            {
                return false;
            }

            cart.CartItems.Remove(item);
            await _cartRepository.SaveAsync();
            return true;
        }

        private CartReadDto MapToDto(Cart cart)
        {
            var items = cart.CartItems.Select(i => new CartItemReadDto
            {
                Id = i.Id,
                ProductId = i.ProductId,
                ProductName = i.Product != null ? i.Product.Name : string.Empty,
                ImageUrl = i.Product?.ImageUrl,
                Price = i.Product != null ? i.Product.Price : 0,
                Quantity = i.Quantity,
                SubTotal = (i.Product != null ? i.Product.Price : 0) * i.Quantity
            }).ToList();

            return new CartReadDto
            {
                Id = cart.Id,
                UserId = cart.UserId,
                Items = items,
                TotalPrice = items.Sum(i => i.SubTotal)
            };
        }


    }
}
