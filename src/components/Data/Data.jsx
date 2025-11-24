import React, { useContext, useEffect } from 'react';
import styles from './Data.module.css';
import { FiDownload } from "react-icons/fi";
import '@fontsource/inter';
import * as XLSX from 'xlsx';
import { LoraDataContext } from '../Context/LoraDataContext';

const Data = () => {
  const { roomData, allData } = useContext(LoraDataContext);

  const dataSource = allData;
  const flattened = Array.isArray(allData) ? allData.flat().filter(Boolean) : [];

  useEffect(() => {
    console.log("allData", allData);
  }, [allData]);

  const humanizeKey = (key) =>
    String(key)
      .replace(/_/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

  const formatValue = (val, key) => {
    if (val === null || typeof val === 'undefined') return '';
    if (key === 'timestamp') return formatTimestamp(val);
    if (typeof val === 'object') {
      try {
        const s = JSON.stringify(val);
        // shorten long JSON for table display
        return s.length > 120 ? s.slice(0, 117) + '...' : s;
      } catch {
        return String(val);
      }
    }
    return String(val);
  };

  const formatTimestamp = (ts) => {
    const n = Number(ts);
    if (Number.isNaN(n)) return String(ts);
    // heuristics: if < 1e12 it's probably seconds, else milliseconds
    const ms = n < 1e12 ? n * 1000 : n;
    const d = new Date(ms);
    if (isNaN(d.getTime())) return String(ts);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
  };

  // Build dynamic columns (union of keys). Keep 'id' and 'timestamp' first if present.
  const columnSet = new Set();
  flattened.forEach((dev) => {
    Object.keys(dev || {}).forEach((k) => columnSet.add(k));
  });
  const allColumns = Array.from(columnSet);

  // Prioritize id and timestamp, then the rest in alphabetical order
  const orderedColumns = (() => {
    const cols = [...allColumns.filter((c) => c !== 'id' && c !== 'timestamp')].sort();
    const out = [];
    if (allColumns.includes('id')) out.push('id');
    if (allColumns.includes('timestamp')) out.push('timestamp');
    return out.concat(cols);
  })();

  // Excel export using same column order
  const exportToExcel = () => {
    const formattedData = flattened.map((dev) => {
      const row = {};
      orderedColumns.forEach((col) => {
        if (col === 'timestamp') {
          const raw = dev?.[col];
          // put human-readable timestamp into Excel; keep original numeric if you prefer add another column
          row[humanizeKey(col)] = formatTimestamp(raw);
        } else {
          const v = dev?.[col];
          if (v === null || typeof v === 'undefined') row[humanizeKey(col)] = '';
          else if (typeof v === 'object') {
            try {
              row[humanizeKey(col)] = JSON.stringify(v);
            } catch {
              row[humanizeKey(col)] = String(v);
            }
          } else {
            row[humanizeKey(col)] = v;
          }
        }
      });
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(formattedData, { header: orderedColumns.map(humanizeKey) });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
    XLSX.writeFile(workbook, 'data.xlsx');
  };

  return (
    <div className={styles.data}>
      {flattened.length > 0 ? (
        <div className={styles.tablecontainer}>
          <table className={styles.table}>
            <thead className={styles.head}>
              <tr>
                {orderedColumns.map((col) => (
                  <th key={col}>{humanizeKey(col)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {flattened.map((device, rowIndex) => {
                return (
                  <tr
                    className={styles.row}
                    key={(device?.id ?? '') + '-' + rowIndex}
                    style={{ backgroundColor: rowIndex % 2 === 0 ? '#365E82' : '#2C5274' }}
                  >
                    {orderedColumns.map((col) => (
                      <td className={styles[col] || ''} key={col}>
                        {formatValue(device?.[col], col)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.table}>No Data available</div>
      )}

      {flattened.length > 0 && (
        <div className={styles.export} onClick={exportToExcel} role="button" tabIndex={0}>
          <p></p>
          <div className={styles.button}>
            <FiDownload style={{ fontSize: 22 }} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Data;
