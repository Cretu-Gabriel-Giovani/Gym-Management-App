import { useState, useEffect } from 'react';
import ApiService from '../services/ApiService';

export const useTrainers = () => {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadTrainers = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await ApiService.trainers.getAll();
        setTrainers(data);
      } catch (err) {
        setError(err.message);
        console.error('Error loading trainers:', err);
      } finally {
        setLoading(false);
      }
    };
    loadTrainers();
  }, []);

  return { trainers, loading, error };
};