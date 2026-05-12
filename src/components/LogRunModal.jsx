import { useState, useEffect, useCallback } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Stack, Alert,
} from '@mui/material';

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

const EMPTY_FORM = { distance: '', shoe: '', time: '' };

export default function LogRunModal({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [date, setDate] = useState(todayStr());
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(EMPTY_FORM);
      setDate(todayStr());
      setError('');
    }
  }, [open]);

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setError('');
  };

  const handleSubmit = useCallback(async () => {
    const distance = parseFloat(form.distance);
    if (!form.distance || isNaN(distance) || distance <= 0) {
      setError('Distance must be a positive number.');
      return;
    }
    if (date > todayStr()) {
      setError('Date cannot be in the future.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({ date, distance, shoe: form.shoe, time: form.time });
      onClose();
    } catch (err) {
      setError(String(err));
    } finally {
      setSubmitting(false);
    }
  }, [form, date, onSubmit, onClose]);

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
            value={form.distance}
            onChange={handleChange('distance')}
            autoFocus
            error={!!error && (!form.distance || isNaN(parseFloat(form.distance)))}
          />

          <TextField
            label="Date"
            type="date"
            value={date}
            onChange={(e) => { setDate(e.target.value); setError(''); }}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            label="Shoe (optional)"
            value={form.shoe}
            onChange={handleChange('shoe')}
            placeholder="e.g. Nike Pegasus"
          />

          <TextField
            label="Time (optional)"
            type="time"
            value={form.time}
            onChange={handleChange('time')}
            InputLabelProps={{ shrink: true }}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={submitting} disableElevation>
          {submitting ? 'Saving…' : 'Log Run'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
