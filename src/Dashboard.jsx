import { useEffect, useState } from "react";
import { api } from "./api";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const TENANT_ID = 1;

export default function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [ordersByDate, setOrdersByDate] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  async function fetchMetrics() {
    const res = await api.get(`/api/${TENANT_ID}/metrics`);
    setMetrics(res.data);
  }

  async function fetchOrders() {
    const res = await api.get(`/api/${TENANT_ID}/orders-by-date`, {
      params: { startDate, endDate }
    });
    setOrdersByDate(res.data);
  }

  useEffect(() => {
    fetchMetrics();
    fetchOrders();
  }, []);

  const chartData = {
    labels: ordersByDate.map((o) => o.date),
    datasets: [
      {
        label: "Revenue",
        data: ordersByDate.map((o) => o.revenue),
      }
    ]
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Shopify Insights Dashboard</h2>

      <div style={{ display: "flex", gap: 20, marginTop: 20 }}>
        <div>
          <h3>Total Customers</h3>
          <p>{metrics?.totalCustomers ?? "-"}</p>
        </div>
        <div>
          <h3>Total Orders</h3>
          <p>{metrics?.totalOrders ?? "-"}</p>
        </div>
        <div>
          <h3>Total Revenue</h3>
          <p>{metrics ? metrics.totalRevenue.toFixed(2) : "-"}</p>
        </div>
      </div>

      <div style={{ marginTop: 30 }}>
        <h3>Orders by date</h3>
        <div style={{ marginBottom: 10 }}>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />{" "}
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />{" "}
          <button onClick={fetchOrders}>Filter</button>
        </div>
        <Line data={chartData} />
      </div>

      <div style={{ marginTop: 30 }}>
        <h3>Top 5 Customers by Spend</h3>
        <ul>
          {metrics?.topCustomers?.map((c) => (
            <li key={c.id}>
              {c.firstName} {c.lastName} ({c.email}) - {c.totalSpent}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
