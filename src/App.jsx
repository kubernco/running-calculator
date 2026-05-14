import { useEffect, useState, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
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
  const { runs, metrics, error, refresh, addRun, updateRun } = useRuns();
  const openDataFile = useCallback(() => invoke('open_data_file'), []);

  useEffect(() => { refresh(); }, [refresh]);

  const handleSubmit = async (params) => {
    await addRun(params);
    setToast(`Logged ${params.distance} miles!`);
    setModalOpen(false);
  };

  const handleUpdate = async (params) => {
    await updateRun(params);
    setToast('Run updated!');
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <HomeScreen
        metrics={metrics}
        runs={runs}
        onLogRun={() => setModalOpen(true)}
        onViewAll={() => setViewerOpen(true)}
        onOpenDataFile={openDataFile}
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
        onUpdateRun={handleUpdate}
      />
    </ThemeProvider>
  );
}
