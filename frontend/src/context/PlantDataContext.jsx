import { createContext, useContext } from 'react';
import { useRealTimeData } from '../hooks/useRealTimeData';

const PlantDataContext = createContext(null);

export function PlantDataProvider({ children }) {
  const plantData = useRealTimeData();
  return (
    <PlantDataContext.Provider value={plantData}>
      {children}
    </PlantDataContext.Provider>
  );
}

export const usePlantData = () => {
  const ctx = useContext(PlantDataContext);
  if (!ctx) throw new Error('usePlantData must be inside PlantDataProvider');
  return ctx;
};