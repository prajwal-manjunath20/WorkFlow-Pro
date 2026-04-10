import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const palette = ["#5b7541", "#d6a84f", "#d6674f", "#4f8fd6"];

const ChartPanel = ({ title, children }) => (
  <div className="panel p-5">
    <h3 className="mb-4 font-semibold">{title}</h3>
    <div className="h-[260px]">{children}</div>
  </div>
);

const DashboardCharts = ({ statusData, trendData, priorityData }) => (
  <div className="grid gap-6 xl:grid-cols-3">
    <ChartPanel title="Tasks by status">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={statusData}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="value" radius={[12, 12, 0, 0]} fill="#5b7541" />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>

    <ChartPanel title="Task completion trend">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={trendData}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="completed" stroke="#d6674f" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </ChartPanel>

    <ChartPanel title="Task priority mix">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={priorityData} dataKey="value" nameKey="name" outerRadius={90} innerRadius={50}>
            {priorityData.map((entry, index) => (
              <Cell key={entry.name} fill={palette[index % palette.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </ChartPanel>
  </div>
);

export default DashboardCharts;
