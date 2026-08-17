using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using hacker2._0.Models;
using hacker2._0.Services;

namespace hacker2._0.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PersonsController : ControllerBase
    {
        private readonly IPersonService _personService;

        public PersonsController(IPersonService personService)
        {
            _personService = personService;
        }

        // GET: api/persons
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? profession)
        {
            var persons = await _personService.GetAllPersonsAsync(search, profession);
            return Ok(persons);
        }

        // GET: api/persons/5
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var person = await _personService.GetPersonByIdAsync(id);
            if (person == null) return NotFound(new { message = $"No se encontró la persona con ID {id}" });
            return Ok(person);
        }

        // POST: api/persons
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Person person)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var created = await _personService.CreatePersonAsync(person);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // PUT: api/persons/5
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] Person person)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var updated = await _personService.UpdatePersonAsync(id, person);
            if (updated == null) return NotFound(new { message = $"No se encontró la persona con ID {id}" });
            return Ok(updated);
        }

        // DELETE: api/persons/5
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _personService.DeletePersonAsync(id);
            if (!result) return NotFound(new { message = $"No se encontró la persona con ID {id}" });
            return Ok(new { success = true, message = "Registro eliminado con éxito" });
        }

        // GET: api/persons/stats
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var stats = await _personService.GetStatsAsync();
            return Ok(stats);
        }
    }
}
