using Microsoft.AspNetCore.Mvc;
using PharmacyApi.Data;
using PharmacyApi.Models;

namespace PharmacyApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SalesController : ControllerBase
{
    private readonly IPharmacyRepository _repository;

    public SalesController(IPharmacyRepository repository)
    {
        _repository = repository;
    }

    [HttpGet]
    public ActionResult<IEnumerable<SaleRecord>> GetAll()
    {
        return Ok(_repository.GetSales());
    }

    [HttpPost]
    public ActionResult<SaleRecord> Create(SaleRequest request)
    {
        if (request.QuantitySold <= 0)
            return BadRequest("Quantity sold must be greater than zero.");

        var sale = _repository.AddSale(request.MedicineId, request.QuantitySold);
        if (sale is null)
            return BadRequest("Medicine not found or insufficient stock.");

        return CreatedAtAction(nameof(GetAll), new { id = sale.Id }, sale);
    }

    public sealed record SaleRequest(int MedicineId, int QuantitySold);
}
