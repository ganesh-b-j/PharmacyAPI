import { useEffect, useState } from 'react';
import { apiGet, apiPost } from './api';

const initialForm = {
  fullName: '',
  brand: '',
  notes: '',
  expiryDate: '',
  quantity: '',
  price: ''
};

const initialSaleForm = { medicineId: '', quantitySold: '' };

export default function App() {
  const [medicines, setMedicines] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(initialForm);
  const [saleForm, setSaleForm] = useState(initialSaleForm);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchMedicines = async (query = '') => {
    setError('');
    const params = query ? { search: query } : undefined;
    return apiGet('/medicines', params);
  };

  const fetchSales = async () => apiGet('/sales');

  useEffect(() => {
    Promise.all([fetchMedicines(), fetchSales()])
      .then(([medicinesData, salesData]) => {
        setMedicines(medicinesData);
        setSales(salesData);
      })
      .catch(() => setError('Unable to load data.'))
      .finally(() => setLoading(false));
  }, []);

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSaleChange = (event) => {
    const { name, value } = event.target;
    setSaleForm((current) => ({ ...current, [name]: value }));
  };

  const handleAddMedicine = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    const payload = {
      fullName: form.fullName.trim(),
      brand: form.brand.trim(),
      notes: form.notes.trim(),
      expiryDate: form.expiryDate,
      quantity: Number(form.quantity),
      price: Number(form.price)
    };

    if (!payload.fullName || !payload.brand || !payload.expiryDate || payload.quantity < 0 || payload.price <= 0) {
      setError('Please fill in all required fields with valid values.');
      return;
    }

    try {
      const created = await apiPost('/medicines', payload);
      setMedicines((current) => [...current, created]);
      setForm(initialForm);
      setMessage('Medicine added successfully.');
    } catch (err) {
      setError(err.message || 'Unable to add medicine.');
    }
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const medicinesData = await fetchMedicines(search);
      setMedicines(medicinesData);
    } catch (err) {
      setError(err.message || 'Unable to search medicines.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    const request = {
      medicineId: Number(saleForm.medicineId),
      quantitySold: Number(saleForm.quantitySold)
    };

    if (!request.medicineId || request.quantitySold <= 0) {
      setError('Please select a medicine and enter a valid sold quantity.');
      return;
    }

    try {
      const sale = await apiPost('/sales', request);
      setSales((current) => [sale, ...current]);
      setSaleForm(initialSaleForm);
      setMessage('Sale recorded successfully.');
      const medicinesData = await fetchMedicines(search);
      setMedicines(medicinesData);
    } catch (err) {
      setError(err.message || 'Unable to record sale.');
    }
  };

  const getRowClass = (medicine) => {
    const expiryDate = new Date(medicine.expiryDate);
    const remainingDays = Math.ceil((expiryDate - new Date()) / (1000 * 60 * 60 * 24));
    if (remainingDays < 30) return 'expiry-soon';
    if (medicine.quantity < 10) return 'low-stock';
    return '';
  };

  return (
    <div className="app-shell">
      <header>
        <h1>ABC Pharmacy Tracker</h1>
        <p>Track medicines, monitor expiry and stock, and record sales in one SPA.</p>
      </header>

      <main>
        <section className="toolbar">
          <form className="search-form" onSubmit={handleSearch}>
            <input
              type="search"
              placeholder="Search by medicine name"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="submit">Search</button>
          </form>
        </section>

        {error && <div className="feedback error">{error}</div>}
        {message && <div className="feedback success">{message}</div>}

        {loading ? (
          <div className="status">Loading medicines…</div>
        ) : (
          <div className="grid">
            <div className="card wide-card">
              <h2>Medicines</h2>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Full Name</th>
                    <th>Brand</th>
                    <th>Expiry Date</th>
                    <th>Quantity</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((medicine) => (
                    <tr key={medicine.id} className={getRowClass(medicine)}>
                      <td>{medicine.id}</td>
                      <td>{medicine.fullName}</td>
                      <td>{medicine.brand}</td>
                      <td>{new Date(medicine.expiryDate).toLocaleDateString()}</td>
                      <td>{medicine.quantity}</td>
                      <td>${medicine.price.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card sidebar-card">
              <div>
                <h2>Add Medicine</h2>
                <form onSubmit={handleAddMedicine}>
                  <label>
                    Full Name
                    <input name="fullName" value={form.fullName} onChange={handleFormChange} />
                  </label>
                  <label>
                    Brand
                    <input name="brand" value={form.brand} onChange={handleFormChange} />
                  </label>
                  <label>
                    Expiry Date
                    <input name="expiryDate" type="date" value={form.expiryDate} onChange={handleFormChange} />
                  </label>
                  <label>
                    Quantity
                    <input name="quantity" type="number" min="0" value={form.quantity} onChange={handleFormChange} />
                  </label>
                  <label>
                    Price
                    <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleFormChange} />
                  </label>
                  <label>
                    Notes
                    <textarea name="notes" value={form.notes} onChange={handleFormChange} rows="3" />
                  </label>
                  <button type="submit">Add Medicine</button>
                </form>
              </div>

              <div className="sale-section">
                <h2>Record Sale</h2>
                <form onSubmit={handleSaleSubmit}>
                  <label>
                    Medicine
                    <select name="medicineId" value={saleForm.medicineId} onChange={handleSaleChange}>
                      <option value="">Select medicine</option>
                      {medicines.map((medicine) => (
                        <option key={medicine.id} value={medicine.id}>
                          {medicine.fullName} ({medicine.quantity} in stock)
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Quantity Sold
                    <input name="quantitySold" type="number" min="1" value={saleForm.quantitySold} onChange={handleSaleChange} />
                  </label>
                  <button type="submit">Record Sale</button>
                </form>
              </div>
            </div>

            <div className="card wide-card">
              <h2>Sale Records</h2>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Medicine</th>
                    <th>Quantity</th>
                    <th>Price/unit</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale.id}>
                      <td>{new Date(sale.saleDate).toLocaleString()}</td>
                      <td>{sale.medicineName}</td>
                      <td>{sale.quantitySold}</td>
                      <td>${sale.pricePerUnit.toFixed(2)}</td>
                      <td>${sale.totalAmount.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
