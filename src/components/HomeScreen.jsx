import { Box, Button, Typography, Snackbar, Alert, Link, Table, TableBody, TableRow, TableCell, Stack } from '@mui/material';
import TrackVisualization from './TrackVisualization';

const MARATHON_MI = 26.2;

function shoeName(shoe) {
  if (!shoe) return '';
  const colon = shoe.indexOf(':');
  return colon >= 0 ? shoe.slice(colon + 1) : shoe;
}

export default function HomeScreen({ metrics, runs = [], onLogRun, onViewAll, onOpenDataFile, toast, onToastClose }) {
  const { total_miles = 0, marathon_count = 0, track_progress = 0 } = metrics;
  const pct = (track_progress * 100).toFixed(1);
  const recentRuns = runs.slice(0, 3);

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
        minHeight: '100vh',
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
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: 'center', mt: 0.5, fontSize: 12, fontStyle: 'italic' }}
        >
          {pct}% of current marathon · {(MARATHON_MI - (total_miles % MARATHON_MI)).toFixed(2)} mi to next
        </Typography>
      </Box>

      {/* Log Run button + recent runs */}
      <Box sx={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
        <Button
          variant="contained"
          size="large"
          onClick={onLogRun}
          disableElevation
          sx={{
            bgcolor: '#1B2632',
            color: '#EEE9DF',
            px: 6,
            py: 1.5,
            borderRadius: 3,
            fontSize: 15,
            fontWeight: 600,
            '&:hover': { bgcolor: '#2a3d50' },
          }}
        >
          Log Run
        </Button>

        {recentRuns.length > 0 && (
          <Box sx={{ width: '100%' }}>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block', textAlign: 'center', letterSpacing: 1, textTransform: 'uppercase', fontSize: 11 }}>
              Recent Runs
            </Typography>
            <Table size="small">
              <TableBody>
                {recentRuns.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell sx={{ fontSize: 13, color: 'text.primary', border: 'none', py: 0.75 }}>{r.date}</TableCell>
                    <TableCell sx={{ fontSize: 13, color: 'text.primary', border: 'none', py: 0.75, textAlign: 'right' }}>{r.distance} mi</TableCell>
                    <TableCell sx={{ fontSize: 13, color: 'text.secondary', border: 'none', py: 0.75, textAlign: 'right' }}>{r.time}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </Box>

      {/* Footer */}
      <Stack spacing={1} alignItems="center" sx={{ mt: 4 }}>
        <Button
          variant="outlined"
          onClick={onViewAll}
          disableElevation
          sx={{
            borderColor: '#1B2632',
            color: '#1B2632',
            px: 6,
            py: 1.5,
            borderRadius: 3,
            fontSize: 15,
            fontWeight: 600,
            '&:hover': { borderColor: '#2a3d50', color: '#2a3d50', bgcolor: 'transparent' },
          }}
        >
          View All Runs
        </Button>
        <Link
          component="button"
          variant="caption"
          underline="hover"
          onClick={onOpenDataFile}
          sx={{ color: 'text.secondary', fontSize: 12 }}
        >
          Open data file
        </Link>
      </Stack>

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
