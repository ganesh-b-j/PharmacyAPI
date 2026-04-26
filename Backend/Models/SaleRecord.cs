namespace PharmacyApi.Models;

public class SaleRecord
{
    public int Id { get; set; }
    public int MedicineId { get; set; }
    public string MedicineName { get; set; } = string.Empty;
    public DateTime SaleDate { get; set; }
    public int QuantitySold { get; set; }
    public decimal PricePerUnit { get; set; }
    public decimal TotalAmount => PricePerUnit * QuantitySold;
}
