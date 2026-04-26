using System.Text.Json;
using PharmacyApi.Models;

namespace PharmacyApi.Data;

public class PharmacyRepository : IPharmacyRepository
{
    private readonly object _lock = new();
    private readonly string _medicineFilePath;
    private readonly string _salesFilePath;
    private readonly List<Medicine> _medicines;
    private readonly List<SaleRecord> _sales;
    private static readonly JsonSerializerOptions _jsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true
    };

    public PharmacyRepository()
    {
        var dataDirectory = Path.Combine(AppContext.BaseDirectory, "Data");
        Directory.CreateDirectory(dataDirectory);
        _medicineFilePath = Path.Combine(dataDirectory, "medicines.json");
        _salesFilePath = Path.Combine(dataDirectory, "sales.json");
        _medicines = LoadData(_medicineFilePath, GetSeedMedicines()).ToList();
        _sales = LoadData(_salesFilePath, Array.Empty<SaleRecord>()).ToList();
    }

    public IEnumerable<Medicine> GetAll(string? search = null)
    {
        if (string.IsNullOrWhiteSpace(search))
            return _medicines.OrderBy(x => x.FullName);

        var normalized = search.Trim().ToLowerInvariant();
        return _medicines
            .Where(x => x.FullName.ToLowerInvariant().Contains(normalized))
            .OrderBy(x => x.FullName);
    }

    public Medicine? GetById(int id) => _medicines.FirstOrDefault(x => x.Id == id);

    public Medicine Add(Medicine medicine)
    {
        lock (_lock)
        {
            var nextId = _medicines.Count == 0 ? 1 : _medicines.Max(x => x.Id) + 1;
            medicine.Id = nextId;
            _medicines.Add(medicine);
            SaveMedicines();
            return medicine;
        }
    }

    public bool Update(int id, Medicine medicine)
    {
        lock (_lock)
        {
            var existing = GetById(id);
            if (existing is null) return false;

            existing.FullName = medicine.FullName;
            existing.Brand = medicine.Brand;
            existing.Notes = medicine.Notes;
            existing.ExpiryDate = medicine.ExpiryDate;
            existing.Quantity = medicine.Quantity;
            existing.Price = medicine.Price;
            SaveMedicines();
            return true;
        }
    }

    public bool Remove(int id)
    {
        lock (_lock)
        {
            var medicine = GetById(id);
            if (medicine is null) return false;
            var removed = _medicines.Remove(medicine);
            if (removed) SaveMedicines();
            return removed;
        }
    }

    public IEnumerable<SaleRecord> GetSales() => _sales.OrderByDescending(x => x.SaleDate);

    public SaleRecord? AddSale(int medicineId, int quantitySold)
    {
        lock (_lock)
        {
            var medicine = GetById(medicineId);
            if (medicine is null) return null;
            if (quantitySold <= 0 || quantitySold > medicine.Quantity) return null;

            medicine.Quantity -= quantitySold;
            var nextSaleId = _sales.Count == 0 ? 1 : _sales.Max(x => x.Id) + 1;
            var sale = new SaleRecord
            {
                Id = nextSaleId,
                MedicineId = medicine.Id,
                MedicineName = medicine.FullName,
                SaleDate = DateTime.UtcNow,
                QuantitySold = quantitySold,
                PricePerUnit = medicine.Price
            };
            _sales.Add(sale);
            SaveMedicines();
            SaveSales();
            return sale;
        }
    }

    private static IEnumerable<T> LoadData<T>(string path, IEnumerable<T> defaultSeed)
    {
        if (File.Exists(path))
        {
            var json = File.ReadAllText(path);
            if (!string.IsNullOrWhiteSpace(json))
            {
                var items = JsonSerializer.Deserialize<List<T>>(json, _jsonOptions);
                if (items is not null)
                    return items;
            }
        }

        File.WriteAllText(path, JsonSerializer.Serialize(defaultSeed, _jsonOptions));
        return defaultSeed.ToList();
    }

    private void SaveMedicines()
    {
        File.WriteAllText(_medicineFilePath, JsonSerializer.Serialize(_medicines, _jsonOptions));
    }

    private void SaveSales()
    {
        File.WriteAllText(_salesFilePath, JsonSerializer.Serialize(_sales, _jsonOptions));
    }

    private static IEnumerable<Medicine> GetSeedMedicines() => new[]
    {
        new Medicine { Id = 1, FullName = "Aspirin", Brand = "HealthMax", Notes = "Pain relief tablet", ExpiryDate = DateTime.UtcNow.AddDays(90), Quantity = 120, Price = 4.99m },
        new Medicine { Id = 2, FullName = "Cough Syrup", Brand = "WellCare", Notes = "Fast-acting cough suppressant", ExpiryDate = DateTime.UtcNow.AddDays(25), Quantity = 8, Price = 8.50m },
        new Medicine { Id = 3, FullName = "Vitamin D", Brand = "SunLife", Notes = "Daily immune support", ExpiryDate = DateTime.UtcNow.AddDays(180), Quantity = 200, Price = 12.00m }
    };
}
