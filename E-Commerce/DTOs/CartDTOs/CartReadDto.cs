namespace E_Commerce.DTOs.CartDTOs
{
    public class CartReadDto
    {
        public int Id { get; set; }
        public string UserId { get; set; } = string.Empty;
        public List<CartItemReadDto> Items { get; set; } = new List<CartItemReadDto>();
        public decimal TotalPrice { get; set; }
    }
}
