import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Stack, Alert, Autocomplete,
} from '@mui/material';

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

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
  // If this name already exists (ignoring case), return the original stored value.
  const match = existingShoes.find(
    (s) => shoeName(s).toLowerCase() === inputName.toLowerCase()
  );
  if (match) return match;
  // New shoe: assign the next sequential number.
  return `${nextShoeNumber(existingShoes)}:${inputName}`;
}

function isValidElapsed(val) {
  if (!val) return true; // optional
  return /^\d+:[0-5]\d$/.test(val);
}

export default function LogRunModal({ open, onClose, onSubmit, runs = [] }) {
  const [distance, setDistance] = useState('');
  const [date, setDate] = useState(todayStr());
  const [shoeInput, setShoeInput] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const uniqueShoes = useMemo(() => {
    const seen = new Set();
    const result = [];
    for (const r of runs) {
      if (r.shoe && !seen.has(r.shoe)) {
        seen.add(r.shoe);
        result.push(r.shoe);
      }
    }
    return result;
  }, [runs]);

  const shoeOptions = useMemo(
    () => uniqueShoes.map((s) => ({ label: shoeName(s), value: s })),
    [uniqueShoes]
  );

  useEffect(() => {
    if (open) {
      setDistance('');
      setDate(todayStr());
      setTime('');
      setError('');
      // Default to most recent run's shoe name.
      const recent = runs[0]?.shoe;
      setShoeInput(recent ? shoeName(recent) : '');
    }
  }, [open, runs]);

  const handleSubmit = useCallback(async () => {
    const dist = parseFloat(distance);
    if (!distance || isNaN(dist) || dist <= 0) {
      setError('Distance must be a positive number.');
      return;
    }
    if (date > todayStr()) {
      setError('Date cannot be in the future.');
      return;
    }
    if (!isValidElapsed(time)) {
      setError('Time must be in H:MM format (e.g. 1:30).');
      return;
    }

    const shoeValue = shoeInput.trim()
      ? buildShoeValue(shoeInput.trim(), uniqueShoes)
      : '';

    setSubmitting(true);
    try {
      await onSubmit({ date, distance: dist, shoe: shoeValue, time: time || null });
      onClose();
    } catch (err) {
      setError(String(err));
    } finally {
      setSubmitting(false);
    }
  }, [distance, date, time, shoeInput, uniqueShoes, onSubmit, onClose]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSubmit();
    if (e.key === 'Escape') onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth onKeyDown={handleKeyDown}>
      <DialogTitle sx={{ fontFamily: '"Futura", "Century Gothic", sans-serif', fontWeight: 700 }}>
        Log Run
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          {error && <Alert severity="error" sx={{ py: 0.5 }}>{error}</Alert>}

          <TextField
            label="Distance (miles) *"
            type="number"
            inputProps={{ min: 0.01, step: 0.01 }}
            value={distance}
            onChange={(e) => { setDistance(e.target.value); setError(''); }}
            autoFocus
            error={!!error && (!distance || isNaN(parseFloat(distance)))}
          />

          <TextField
            label="Date"
            type="date"
            value={date}
            onChange={(e) => { setDate(e.target.value); setError(''); }}
            InputLabelProps={{ shrink: true }}
          />

          <Autocomplete
            freeSolo
            options={shoeOptions}
            getOptionLabel={(opt) => (typeof opt === 'string' ? opt : opt.label)}
            inputValue={shoeInput}
            onInputChange={(_, val) => { setShoeInput(val); setError(''); }}
            renderInput={(params) => (
              <TextField {...params} label="Shoe (optional)" placeholder="e.g. Nike Pegasus" />
            )}
          />

          <TextField
            label="Elapsed time (optional)"
            value={time}
            onChange={(e) => { setTime(e.target.value); setError(''); }}
            placeholder="e.g. 1:30"
            inputProps={{ pattern: '\\d+:[0-5]\\d' }}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={submitting}
          disableElevation
          sx={{ bgcolor: '#1B2632', '&:hover': { bgcolor: '#2a3d50' } }}
        >
          {submitting ? 'Saving…' : 'Log Run'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
