import { useState, useEffect } from 'react';
import ApiService from '../services/ApiService';

export const useMembershipTypes = () => {
  const [membershipTypes, setMembershipTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadTypes = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await ApiService.membershipTypes.getAll();
        setMembershipTypes(data);
      } catch (err) {
        setError(err.message);
        console.error('Error loading membership types:', err);
      } finally {
        setLoading(false);
      }
    };
    loadTypes();
  }, []);

  return { membershipTypes, loading, error };
};