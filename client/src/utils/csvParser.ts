import Papa from 'papaparse';
import type { Transaction } from '../types';

export const parseCSV = (file: File): Promise<Transaction[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true, // Automatically convert numbers
      complete: (results) => {
        if (results.errors.length > 0) {
          console.error("CSV Parse Errors:", results.errors);
        }
        // Basic validation/casting if needed
        const data = results.data as Transaction[];
        // Ensure Amount_USD is a number just in case dynamicTyping fails on some edge cases
        const cleanData = data.filter(row => row.Amount_USD !== null && row.Amount_USD !== undefined).map(row => ({
            ...row,
            Amount_USD: Number(row.Amount_USD)
        }));
        resolve(cleanData);
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};
