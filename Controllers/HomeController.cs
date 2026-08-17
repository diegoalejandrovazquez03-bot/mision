using Microsoft.AspNetCore.Mvc;

namespace hacker2._0.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index()
        {
            return File("~/index.html", "text/html");
        }
    }
}
