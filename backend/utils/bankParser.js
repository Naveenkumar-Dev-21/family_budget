import { parse } from 'csv-parse/sync';
import smartCategorize from './smartCategorizer.js';

const parseBankCSV = (buffer) => {
  const content = buffer.toString();
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  return records.map(record => {
    // Assuming CSV has 'Date', 'Amount', 'Description' or similar
    const date = record.Date || record.date || new Date();
    const rawAmount = record.Amount || record.amount || record.Value || 0;
    const amount = parseFloat(rawAmount.toString().replace(/,/g, ''));
    const description = record.Description || record.description || record.Narration || record.narration || '';
    
    const type = amount > 0 ? 'income' : 'expense';
    const category = smartCategorize(description);

    return {
      date: new Date(date),
      amount: Math.abs(amount),
      description,
      type,
      category,
    };
  });
};

export { parseBankCSV };
