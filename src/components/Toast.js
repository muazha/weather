import { Snackbar, Alert } from '@mui/material';
// import { useState } from 'react';

export default function Toast({ message, open, onClose }) {
  return (
    <Snackbar
      open={open}
      autoHideDuration={4000} // يختفي بعد 4 ثواني
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }} // ← هنا تثبتها على اليسار أسفل
    >
      <Alert onClose={onClose} severity="error" sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
}