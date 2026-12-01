import { useState, useEffect } from 'react';
import type { Transaction } from './types';
import { FileUpload } from './components/FileUpload';
import { DashboardLayout } from './components/DashboardLayout';

function App() {
  const [data, setData] = useState<Transaction[] | null>(null);

  // Persist data if needed, or just keep in memory. 
  // For now simple state.

  useEffect(() => {
    // Optional: Check if we have data in localStorage to restore session?
    // Skipping for simplicity as per requirements.
  }, []);

  return (
    <>
      {!data ? (
        <FileUpload onDataLoaded={setData} />
      ) : (
        <DashboardLayout data={data} onReset={() => setData(null)} />
      )}
    </>
  );
}

export default App;
