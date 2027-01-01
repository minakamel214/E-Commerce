using E_Commerce.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace E_Commerce.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(IServiceProvider services, IConfiguration configuration)
        {
            using var scope = services.CreateScope();
            var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            // 1. Roles
            string[] roles = { "Admin", "User" };
            foreach (var role in roles)
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    await roleManager.CreateAsync(new IdentityRole(role));
                }
            }

            // 2. Default Admin account (existing credentials preserved)
            string adminEmail = configuration["SeedAdmin:Email"] ?? "admin@ecommerce.com";
            string adminPassword = configuration["SeedAdmin:Password"] ?? "Admin@123";
            var adminUser = await userManager.FindByEmailAsync(adminEmail);

            if (adminUser == null)
            {
                adminUser = new ApplicationUser
                {
                    FullName = "Admin",
                    UserName = "admin",
                    Email = adminEmail,
                    Address = "Main Office",
                    EmailConfirmed = true
                };

                var result = await userManager.CreateAsync(adminUser, adminPassword);
                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(adminUser, "Admin");
                }
            }

            // 3. Demo catalog data (only when the catalog is empty)
            if (await context.Categories.AnyAsync() || await context.Products.AnyAsync())
            {
                return;
            }

            var electronics = new Category { Name = "Electronics" };
            var fashion = new Category { Name = "Fashion" };
            var home = new Category { Name = "Home & Living" };
            var accessories = new Category { Name = "Accessories" };

            context.Categories.AddRange(electronics, fashion, home, accessories);
            await context.SaveChangesAsync();

            context.Products.AddRange(
                new Product
                {
                    Name = "Aurora Wireless Headphones",
                    Price = 2499m,
                    Stock = 24,
                    ImageUrl = "/images/products/headphones.svg",
                    CategoryId = electronics.Id
                },
                new Product
                {
                    Name = "Pulse Smartwatch Series 5",
                    Price = 1899m,
                    Stock = 18,
                    ImageUrl = "/images/products/smartwatch.svg",
                    CategoryId = electronics.Id
                },
                new Product
                {
                    Name = "Sonic Mini Bluetooth Speaker",
                    Price = 899m,
                    Stock = 35,
                    ImageUrl = "/images/products/speaker.svg",
                    CategoryId = electronics.Id
                },
                new Product
                {
                    Name = "CloudStep Running Sneakers",
                    Price = 1450m,
                    Stock = 30,
                    ImageUrl = "/images/products/sneaker.svg",
                    CategoryId = fashion.Id
                },
                new Product
                {
                    Name = "Urban Canvas Backpack",
                    Price = 750m,
                    Stock = 40,
                    ImageUrl = "/images/products/backpack.svg",
                    CategoryId = fashion.Id
                },
                new Product
                {
                    Name = "Halo Desk Lamp",
                    Price = 620m,
                    Stock = 22,
                    ImageUrl = "/images/products/lamp.svg",
                    CategoryId = home.Id
                },
                new Product
                {
                    Name = "Brewhaven French Press",
                    Price = 480m,
                    Stock = 16,
                    ImageUrl = "/images/products/frenchpress.svg",
                    CategoryId = home.Id
                },
                new Product
                {
                    Name = "Noir Polarized Sunglasses",
                    Price = 540m,
                    Stock = 27,
                    ImageUrl = "/images/products/sunglasses.svg",
                    CategoryId = accessories.Id
                }
            );

            await context.SaveChangesAsync();
        }
    }
}
