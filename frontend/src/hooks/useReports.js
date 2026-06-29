import { useQuery, useMutation, useQueryClient } from 'react-query';
import { reportsAPI } from '../services/api';

export function useReports() {
  return useQuery('reports', () => reportsAPI.getAll());
}

export function useReport(id) {
  return useQuery(['report', id], () => reportsAPI.getById(id), {
    enabled: !!id,
  });
}

export function useCreateReport() {
  const queryClient = useQueryClient();
  return useMutation((data) => reportsAPI.create(data), {
    onSuccess: () => queryClient.invalidateQueries('reports'),
  });
}

export function useUpdateReport() {
  const queryClient = useQueryClient();
  return useMutation(({ id, data }) => reportsAPI.update(id, data), {
    onSuccess: () => queryClient.invalidateQueries('reports'),
  });
}

export function useDeleteReport() {
  const queryClient = useQueryClient();
  return useMutation((id) => reportsAPI.delete(id), {
    onSuccess: () => queryClient.invalidateQueries('reports'),
  });
}
