/**
 * Excel : la librairie xlsx (lourde) n'est chargée qu'au moment d'un export ou d'un import.
 */

export async function exportSheet(rows: Record<string, unknown>[], sheetName: string, fileName: string) {
  const XLSX = await import('xlsx');
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, fileName);
}

export async function readFirstSheet<T = Record<string, unknown>>(file: File): Promise<T[]> {
  const XLSX = await import('xlsx');
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];
  return XLSX.utils.sheet_to_json<T>(worksheet);
}

export const todayStamp = () => new Date().toISOString().split('T')[0];
