import { useEffect, useState } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import HomeScreen from './components/HomeScreen';
import LogRunModal from './components/LogRunModal';
import RunsViewer from './components/RunsViewer';
import { useRuns } from './hooks/useRuns';

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [toast, setToast] = useState('');
  const { runs, metrics, error, refresh, addRun } = useRuns();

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
        runs={runs}
        onLogRun={() => setModalOpen(true)}
        onViewAll={() => setViewerOpen(true)}
        toast={toast}
        onToastClose={() => setToast('')}
      />
      <LogRunModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        runs={runs}
      />
      <RunsViewer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        runs={runs}
      />
    </ThemeProvider>
  );
}
