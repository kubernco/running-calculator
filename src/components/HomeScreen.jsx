import { Box, Button, Typography, Snackbar, Alert } from '@mui/material';
import TrackVisualization from './TrackVisualization';

const MARATHON_MI = 26.2;

export default function HomeScreen({ metrics, onLogRun, toast, onToastClose }) {
  const { total_miles = 0, marathon_count = 0, track_progress = 0 } = metrics;
  const pct = (track_progress * 100).toFixed(1);

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 3,
        py: 4,
        bgcolor: 'background.default',
      }}
    >
      {/* Header */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography
          variant="h5"
          sx={{
            fontFamily: '"Futura", "Century Gothic", sans-serif',
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: 'text.primary',
          }}
        >
          Running Log
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {new Date().getFullYear()}
        </Typography>
      </Box>

      {/* Track visualization */}
      <Box sx={{ width: '100%', maxWidth: 400, px: 1 }}>
        <TrackVisualization
          progress={track_progress}
          marathonCount={marathon_count}
          totalMiles={total_miles}
        />

        {/* Progress label below track */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: 'center', mt: 1.5, fontSize: 12 }}
        >
          {pct}% of current marathon · {(MARATHON_MI - (total_miles % MARATHON_MI)).toFixed(2)} mi to next
        </Typography>
      </Box>

      {/* Log Run button */}
      <Button
        variant="contained"
        size="large"
        onClick={onLogRun}
        disableElevation
        sx={{
          bgcolor: '#1A1A1A',
          color: '#fff',
          px: 6,
          py: 1.5,
          borderRadius: 3,
          fontSize: 15,
          fontWeight: 600,
          '&:hover': { bgcolor: '#333' },
        }}
      >
        Log Run
      </Button>

      {/* Success toast */}
      <Snackbar
        open={!!toast}
        autoHideDuration={3000}
        onClose={onToastClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={onToastClose} severity="success" variant="filled" sx={{ width: '100%' }}>
          {toast}
        </Alert>
      </Snackbar>
    </Box>
  );
}
