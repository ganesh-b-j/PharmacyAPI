using Microsoft.AspNetCore.Mvc;
using PharmacyApi.Data;
using PharmacyApi.Models;

namespace PharmacyApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MedicinesController : ControllerBase
{
    private readonly IPharmacyRepository _repository;

    public MedicinesController(IPharmacyRepository repository)
    {
        _repository = repository;
    }

    [HttpGet]
    public ActionResult<IEnumerable<Medicine>> GetAll([FromQuery] string? search)
    {
        return Ok(_repository.GetAll(search));
    }

    [HttpGet("{id}")]
    public ActionResult<Medicine> GetById(int id)
    {
        var medicine = _repository.GetById(id);
        if (medicine is null) return NotFound();
        return Ok(medicine);
    }

    [HttpPost]
    public ActionResult<Medicine> Create(Medicine medicine)
    {
        var created = _repository.Add(medicine);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id}")]
    public IActionResult Update(int id, Medicine medicine)
    {
        var updated = _repository.Update(id, medicine);
        if (!updated) return NotFound();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(int id)
    {
        var removed = _repository.Remove(id);
        if (!removed) return NotFound();
        return NoContent();
    }
}
