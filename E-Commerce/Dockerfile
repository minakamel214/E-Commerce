FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src
COPY E-Commerce.csproj ./
RUN dotnet restore E-Commerce.csproj
COPY . .
RUN dotnet publish E-Commerce.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_HTTP_PORTS=8080
ENV ASPNETCORE_ENVIRONMENT=Production
# SQLite keeps the free deployment self-contained; mount a volume and point
# ConnectionStrings__DefaultConnection at it (e.g. Data Source=/data/ecommerce.db)
# to persist data across redeploys.
ENV ConnectionStrings__DefaultConnection="Data Source=/tmp/ecommerce.db"
EXPOSE 8080
ENTRYPOINT ["dotnet", "E-Commerce.dll"]
