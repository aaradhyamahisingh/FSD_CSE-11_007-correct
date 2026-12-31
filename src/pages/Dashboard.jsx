import { useEffect, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errorText } from '../services/api';
import config from '../config';

export default function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/stats').then(r => setData(r.data)).catch(e => setError(errorText(e))); }, []);
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return <div className="spinner-border" />;
  return (
    <>
      <h2>Hello, {user.name}</h2>
      <div className="stats">{data.cards.map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
      <div className="panel">
        <h3>{config.chartTitle}</h3>
        {data.chart.length === 0 ? <p>Nothing to chart yet. Add a record to get started.</p> : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.chart}><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="value" fill={config.color} radius={[6, 6, 0, 0]} /></BarChart>
          </ResponsiveContainer>)}
      </div>
    </>);
}
