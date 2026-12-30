import type {
  ChangeRow,
  Comparison,
  DayRow,
  Dashboard,
  OperationRow,
  Summary,
  SummaryGroup,
} from '@/types/report';
import { api } from './api';

export function getDashboard(from: string, to: string) {
  return api<Dashboard>(`/reports/dashboard?from=${from}&to=${to}`);
}

export function listDays(from: string, to: string) {
  return api<DayRow[]>(`/reports/days?from=${from}&to=${to}`);
}

export function compareDays(dates: string[]) {
  return api<Comparison>(`/reports/compare?dates=${dates.join(',')}`);
}

export function getSummary(from: string, to: string, groupBy: SummaryGroup) {
  return api<Summary>(`/reports/summary?from=${from}&to=${to}&groupBy=${groupBy}`);
}

export function listOperations(from: string, to: string) {
  return api<OperationRow[]>(`/reports/operations?from=${from}&to=${to}`);
}

export function listChanges(from: string, to: string) {
  return api<ChangeRow[]>(`/reports/changes?from=${from}&to=${to}`);
}
