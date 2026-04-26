using PharmacyApi.Models;

namespace PharmacyApi.Data;

public interface IPharmacyRepository
{
    IEnumerable<Medicine> GetAll(string? search = null);
    Medicine? GetById(int id);
    Medicine Add(Medicine medicine);
    bool Update(int id, Medicine medicine);
    bool Remove(int id);
    IEnumerable<SaleRecord> GetSales();
    SaleRecord? AddSale(int medicineId, int quantitySold);
}
