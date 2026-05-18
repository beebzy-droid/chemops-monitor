import { PlantDataProvider, usePlantData } from './context/PlantDataContext';
import Header from './components/Header';
import KPICard from './components/KPICard';
import ProcessGauge from './components/ProcessGauge';
import TrendChart from './components/TrendChart';
import EquipmentStatus from './components/EquipmentStatus';
import AlarmPanel from './components/AlarmPanel';

function Dashboard() {
  const { snapshot, tagDefs } = usePlantData();
  const kpis = snapshot?.kpis;
  const tags = snapshot?.tags;
  const trendTags = tagDefs.slice(0, 2);

  return (
    <div className="min-h-screen bg-plant-bg flex flex-col">
      <Header />
      <main className="flex-1 p-4 grid gap-4"
        style={{ gridTemplateRows: 'auto 1fr auto' }}>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard label="Product Yield"  value={kpis?.yield}        unit="%" target={90} color="safe" />
          <KPICard label="Throughput"     value={kpis?.throughput}   unit="kg/h"          color="info" />
          <KPICard label="Energy / Ton"   value={kpis?.energyPerTon} unit="GJ/t"          color="accent" />
          <KPICard label="OEE"            value={kpis?.oee}          unit="%" target={85} color="safe" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3 content-start">
            {tagDefs.map(tag => (
              <ProcessGauge key={tag.id} tag={tag} value={tags?.[tag.id]} />
            ))}
          </div>
          <div className="flex flex-col gap-4">
            <EquipmentStatus />
            <AlarmPanel />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trendTags.map(tag => (
            <TrendChart key={tag.id} tagId={tag.id} tagDef={tag} />
          ))}
        </div>

      </main>
    </div>
  );
}

export default function App() {
  return (
    <PlantDataProvider>
      <Dashboard />
    </PlantDataProvider>
  );
}