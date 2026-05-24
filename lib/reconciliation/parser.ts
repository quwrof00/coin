import Papa from 'papaparse';

/**
 * Parses raw CSV text into an array of Javascript objects.
 */
export const parseCSV = async (csvContent: string): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
      error: (error: any) => reject(error),
    });
  });
};
