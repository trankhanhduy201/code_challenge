import { useState } from 'react';

export const useSubmit = () => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const setError_ = (message) => {
    setError(message);
  };

  const setSuccess = (message) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  const setSubmitting_ = (value) => {
    setSubmitting(value);
  };

  const clearMessages = () => {
    setError('');
    setSuccessMessage('');
  };

  const clearError = () => {
    setError('');
  };

  const clearSuccess = () => {
    setSuccessMessage('');
  };

  return {
    // State
    submitting,
    error,
    successMessage,
    // Setters
    setSubmitting: setSubmitting_,
    setError: setError_,
    setSuccess,
    // Utilities
    clearMessages,
    clearError,
    clearSuccess,
  };
};
