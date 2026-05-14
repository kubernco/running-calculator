import {
  Dialog, DialogTitle, DialogContent, IconButton,
  Table, TableHead, TableBody, TableRow, TableCell, Typography,
} from '@mui/material';

function shoeName(shoe) {
  if (!shoe) return '';
  const colon = shoe.indexOf(':');
  return colon >= 0 ? shoe.slice(colon + 1) : shoe;
}

export default function RunsViewer({ open, onClose, runs = [] }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          fontFamily: '"Futura", "Century Gothic", sans-serif',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        All Runs — {new Date().getFullYear()}
        <IconButton size="small" onClick={onClose} aria-label="close" sx={{ fontSize: 18, lineHeight: 1 }}>
          ✕
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 2, pb: 3 }}>
        {runs.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            No runs logged yet.
          </Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Distance</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Shoe</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Time</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {runs.map((r, i) => (
                <TableRow key={i}>
                  <TableCell>{r.date}</TableCell>
                  <TableCell>{r.distance} mi</TableCell>
                  <TableCell>{shoeName(r.shoe)}</TableCell>
                  <TableCell>{r.time}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  );
}
