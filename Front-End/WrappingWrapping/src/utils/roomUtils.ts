import { jobs } from '../types/interfaces/mainPage';

export const findLabelByValue = (value: string): string => {
  const job = jobs.find((job) => job.value === value);
  return job ? job.label : value;
};
