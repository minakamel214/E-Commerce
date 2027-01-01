using E_Commerce.DTOs.CategoryDTOs;
using E_Commerce.Models;
using E_Commerce.Repositories;

namespace E_Commerce.Services
{

    public class CategoryService
    {
        private readonly CategoryRepository _repository;

        public CategoryService(CategoryRepository repository)
        {
            _repository = repository;
        }

        public async Task<List<CategoryReadDto>> GetAllAsync()
        {
            var categories = await _repository.GetAllAsync();

            return categories.Select(c => new CategoryReadDto
            {
                Id = c.Id,
                Name = c.Name
            }).ToList();
        }

        public async Task<CategoryReadDto?> GetByIdAsync(int id)
        {
            var category = await _repository.GetByIdAsync(id);
            if (category == null)
            {
                return null;
            }

            return new CategoryReadDto
            {
                Id = category.Id,
                Name = category.Name
            };
        }

        public async Task<CategoryReadDto?> CreateAsync(CategoryCreateDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
            {
                return null;
            }

            var category = new Category
            {
                Name = dto.Name
            };

            var createdCategory = await _repository.CreateAsync(category);

            return new CategoryReadDto
            {
                Id = createdCategory.Id,
                Name = createdCategory.Name
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }
    }
}
