using System.Collections.Generic;
using System.Threading.Tasks;
using hacker2._0.Models;

namespace hacker2._0.Services
{
    public interface IPersonService
    {
        Task<IEnumerable<Person>> GetAllPersonsAsync(string? search = null, string? professionFilter = null);
        Task<Person?> GetPersonByIdAsync(int id);
        Task<Person> CreatePersonAsync(Person person);
        Task<Person?> UpdatePersonAsync(int id, Person updatedPerson);
        Task<bool> DeletePersonAsync(int id);
        Task<object> GetStatsAsync();
    }
}
