import React from 'react';
import { Download, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

interface ExcelActionsProps {
  data: any[];
  filename: string;
  onImport?: (data: any[]) => void;
}

export function ExcelActions({ data, filename, onImport }: ExcelActionsProps) {
  const { t } = useTranslation();
  const handleExport = () => {
    if (data.length === 0) {
      toast.warning(t('No hay datos para exportar'));
      return;
    }
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Datos');
    XLSX.writeFile(wb, `${filename}.xlsx`);
    toast.success(t('Archivo exportado correctamente'));
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const bstr = event.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const parsedData = XLSX.utils.sheet_to_json(ws);
        
        if (onImport && parsedData.length > 0) {
          onImport(parsedData);
          toast.success(t('Datos importados correctamente'));
        } else {
          toast.warning(t('El archivo no contiene datos válidos'));
        }
      } catch (error) {
        toast.error(t('Error al importar el archivo Excel'));
      }
    };
    reader.readAsBinaryString(file);
    // Reset input
    e.target.value = '';
  };

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={handleExport}
        className="btn-success text-xs sm:text-sm px-4 py-2"
        title={t('Exportar a Excel')}
      >
        <Download size={16} />
         {t('Exportar')} </button>

      {onImport && (
        <label className="btn-primary text-xs sm:text-sm px-4 py-2 cursor-pointer">
          <Upload size={16} />
           {t('Importar')} <input
            type="file"
            accept=".xlsx, .xls"
            className="hidden"
            onChange={handleImport}
          />
        </label>
      )}
    </div>
  );
}
