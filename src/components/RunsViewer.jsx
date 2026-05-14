import { useState, useMemo, useCallback } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton,
  Table, TableHead, TableBody, TableRow, TableCell, Typography,
  Button, TextField, Stack, Alert, Autocomplete,
} from '@mui/material';

function shoeName(shoe) {
  if (!shoe) return '';
  const colon = shoe.indexOf(':');
  return colon >= 0 ? shoe.slice(colon + 1) : shoe;
}

function nextShoeNumber(existingShoes) {
  let max = 0;
  for (const s of existingShoes) {
    const colon = s.indexOf(':');
    if (colon >= 0) {
      const n = parseInt(s.slice(0, colon), 10);
      if (!isNaN(n) && n > max) max = n;
    }
  }
  return String(max + 1).padStart(3, '0');
}

function buildShoeValue(inputName, existingShoes) {
  const match = existingShoes.find(
    (s) => shoeName(s).toLowerCase() === inputName.toLowerCase()
  );
  if (match) return match;
  return `${nextShoeNumber(existingShoes)}:${inputName}`;
}

function isValidElapsed(val) {
  if (!val) return true;
  return /^\d+:[0-5]\d$/.test(val);
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export default function RunsViewer({ open, onClose, runs = [], onUpdateRun }) {
  const [editRun, setEditRun] = useState(null);
  const [editDate, setEditDate] = useState('');
  const [editDistance, setEditDistance] = useState('');
  const [editShoe, setEditShoe] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);

  const uniqueShoes = useMemo(() => {
    const seen = new Set();
    const result = [];
    for (const r of runs) {
      if (r.shoe && !seen.has(r.shoe)) { seen.add(r.shoe); result.push(r.shoe); }
    }
    return result;
  }, [runs]);

  const shoeOptions = useMemo(
    () => uniqueShoes.map((s) => ({ label: shoeName(s), value: s })),
    [uniqueShoes]
  );

  const openEdit = (run) => {
    setEditRun(run);
    setEditDate(run.date);
    setEditDistance(String(run.distance));
    setEditShoe(shoeName(run.shoe));
    setEditTime(run.time);
    setEditError('');
  };

  const closeEdit = () => { setEditRun(null); setEditError(''); };

  const handleSave = useCallback(async () => {
    const dist = parseFloat(editDistance);
    if (!editDistance || isNaN(dist) || dist <= 0) {
      setEditError('Distance must be a positive number.');
      return;
    }
    if (editDate > todayStr()) {
      setEditError('Date cannot be in the future.');
      return;
    }
    if (!isValidElapsed(editTime)) {
      setEditError('Time must be in H:MM format (e.g. 1:30).');
      return;
    }
    const shoeValue = editShoe.trim() ? buildShoeValue(editShoe.trim(), uniqueShoes) : '';
    setSaving(true);
    try {
      await onUpdateRun({
        originalDate: editRun.date,
        originalDistance: editRun.distance,
        originalShoe: editRun.shoe,
        originalTime: editRun.time,
        date: editDate,
        distance: dist,
        shoe: shoeValue || null,
        time: editTime || null,
      });
      closeEdit();
    } catch (err) {
      setEditError(String(err));
    } finally {
      setSaving(false);
    }
  }, [editDate, editDistance, editShoe, editTime, editRun, uniqueShoes, onUpdateRun]);

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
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
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {runs.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell>{r.date}</TableCell>
                    <TableCell>{r.distance} mi</TableCell>
                    <TableCell>{shoeName(r.shoe)}</TableCell>
                    <TableCell>{r.time}</TableCell>
                    <TableCell sx={{ py: 0, pr: 0 }}>
                      <IconButton size="small" onClick={() => openEdit(r)} aria-label="edit run" sx={{ opacity: 0.4, '&:hover': { opacity: 1 } }}>
                        ✎
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!editRun} onClose={closeEdit} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Futura", "Century Gothic", sans-serif', fontWeight: 700 }}>
          Edit Run
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            {editError && <Alert severity="error" sx={{ py: 0.5 }}>{editError}</Alert>}
            <TextField
              label="Distance (miles) *"
              type="number"
              inputProps={{ min: 0.01, step: 0.01 }}
              value={editDistance}
              onChange={(e) => { setEditDistance(e.target.value); setEditError(''); }}
              autoFocus
            />
            <TextField
              label="Date"
              type="date"
              value={editDate}
              onChange={(e) => { setEditDate(e.target.value); setEditError(''); }}
              InputLabelProps={{ shrink: true }}
            />
            <Autocomplete
              freeSolo
              options={shoeOptions}
              getOptionLabel={(opt) => (typeof opt === 'string' ? opt : opt.label)}
              inputValue={editShoe}
              onInputChange={(_, val) => { setEditShoe(val); setEditError(''); }}
              renderInput={(params) => (
                <TextField {...params} label="Shoe (optional)" />
              )}
            />
            <TextField
              label="Elapsed time (optional)"
              value={editTime}
              onChange={(e) => { setEditTime(e.target.value); setEditError(''); }}
              placeholder="e.g. 1:30"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeEdit} variant="outlined" color="inherit">Cancel</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={saving}
            disableElevation
            sx={{ bgcolor: '#1B2632', '&:hover': { bgcolor: '#2a3d50' } }}
          >
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
