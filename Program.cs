using Microsoft.EntityFrameworkCore;
using hacker2._0.Data;
using hacker2._0.Services;

var builder = WebApplication.CreateBuilder(args);

// Configuración del puerto y servicios ASP.NET Core MVC
builder.Services.AddControllersWithViews();

// Configuración de SQLite para la base de datos de personas
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") ?? "Data Source=persons.db";
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(connectionString));

// Inyección de dependencias para el servicio de personas
builder.Services.AddScoped<IPersonService, PersonService>();

// Soporte para CORS si fuera necesario
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Asegurar que la base de datos SQLite exista e inicialice datos semillas automáticamente
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    dbContext.Database.EnsureCreated();
}

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseCors("AllowAll");

app.UseAuthorization();

// Rutas de Controladores MVC y API REST
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.Run();
