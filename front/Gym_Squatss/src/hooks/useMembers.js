import { useState, useEffect } from 'react';
import ApiService from '../services/ApiService';

export const useMembers = (selectedTrainer = null) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = selectedTrainer
        ? await ApiService.members.getByTrainer(selectedTrainer)
        : await ApiService.members.getAll();
      setMembers(data);
    } catch (err) {
      setError(err.message);
      console.error('Error loading members:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, [selectedTrainer]);

  return { members, loading, error, refresh: loadMembers };
};