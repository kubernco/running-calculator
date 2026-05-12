import { useEffect, useState } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import HomeScreen from './components/HomeScreen';
import LogRunModal from './components/LogRunModal';
import { useRuns } from './hooks/useRuns';

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const { metrics, error, refresh, addRun } = useRuns();

  useEffect(() => { refresh(); }, [refresh]);

  const handleSubmit = async (params) => {
    await addRun(params);
    setToast(`Logged ${params.distance} miles!`);
    setModalOpen(false);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <HomeScreen
        metrics={metrics}
        onLogRun={() => setModalOpen(true)}
        toast={toast}
        onToastClose={() => setToast('')}
      />
      <LogRunModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />
    </ThemeProvider>
  );
}
