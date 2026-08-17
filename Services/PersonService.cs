using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using hacker2._0.Data;
using hacker2._0.Models;

namespace hacker2._0.Services
{
    public class PersonService : IPersonService
    {
        private readonly AppDbContext _context;

        public PersonService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Person>> GetAllPersonsAsync(string? search = null, string? professionFilter = null)
        {
            var query = _context.Persons.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(p => 
                    p.FirstName.ToLower().Contains(term) || 
                    p.LastName.ToLower().Contains(term) || 
                    p.DreamProfession.ToLower().Contains(term));
            }

            if (!string.IsNullOrWhiteSpace(professionFilter))
            {
                var prof = professionFilter.Trim().ToLower();
                query = query.Where(p => p.DreamProfession.ToLower() == prof);
            }

            return await query.OrderByDescending(p => p.CreatedAt).ToListAsync();
        }

        public async Task<Person?> GetPersonByIdAsync(int id)
        {
            return await _context.Persons.FindAsync(id);
        }

        public async Task<Person> CreatePersonAsync(Person person)
        {
            person.CreatedAt = DateTime.Now;
            _context.Persons.Add(person);
            await _context.SaveChangesAsync();
            return person;
        }

        public async Task<Person?> UpdatePersonAsync(int id, Person updatedPerson)
        {
            var existing = await _context.Persons.FindAsync(id);
            if (existing == null) return null;

            existing.FirstName = updatedPerson.FirstName;
            existing.LastName = updatedPerson.LastName;
            existing.DreamProfession = updatedPerson.DreamProfession;

            await _context.SaveChangesAsync();
            return existing;
        }

        public async Task<bool> DeletePersonAsync(int id)
        {
            var existing = await _context.Persons.FindAsync(id);
            if (existing == null) return false;

            _context.Persons.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<object> GetStatsAsync()
        {
            var totalCount = await _context.Persons.CountAsync();
            var uniqueProfessions = await _context.Persons
                .Select(p => p.DreamProfession.ToLower().Trim())
                .Distinct()
                .CountAsync();

            var latestPerson = await _context.Persons
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new { p.FirstName, p.LastName, p.DreamProfession, p.CreatedAt })
                .FirstOrDefaultAsync();

            var topProfessions = await _context.Persons
                .GroupBy(p => p.DreamProfession)
                .Select(g => new { Profession = g.Key, Count = g.Count() })
                .OrderByDescending(x => x.Count)
                .Take(5)
                .ToListAsync();

            return new
            {
                TotalPersons = totalCount,
                UniqueProfessions = uniqueProfessions,
                LatestPerson = latestPerson,
                TopProfessions = topProfessions
            };
        }
    }
}
