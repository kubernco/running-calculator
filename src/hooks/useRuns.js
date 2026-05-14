import { useState, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';

export function useRuns() {
  const [runs, setRuns] = useState([]);
  const [metrics, setMetrics] = useState({ total_miles: 0, marathon_count: 0, track_progress: 0 });
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const [runsData, metricsData] = await Promise.all([
        invoke('get_runs'),
        invoke('get_metrics'),
      ]);
      setRuns(runsData);
      setMetrics(metricsData);
    } catch (err) {
      setError(String(err));
    }
  }, []);

  const addRun = useCallback(async ({ date, distance, shoe, time }) => {
    await invoke('add_run', {
      date,
      distance: parseFloat(distance),
      shoe: shoe || null,
      time: time || null,
    });
    await refresh();
  }, [refresh]);

  const updateRun = useCallback(async ({ originalDate, originalDistance, originalShoe, originalTime, date, distance, shoe, time }) => {
    await invoke('update_run', {
      originalDate,
      originalDistance: parseFloat(originalDistance),
      originalShoe,
      originalTime,
      date,
      distance: parseFloat(distance),
      shoe: shoe || null,
      time: time || null,
    });
    await refresh();
  }, [refresh]);

  return { runs, metrics, error, refresh, addRun, updateRun };
}
