'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const translations: Record<string, string> = {
  'Dashboard': 'Panel Principal',
  'Active Sites': 'Obras Activas',
  'Recent Tool Movements': 'Movimientos Recientes',
  'View all': 'Ver todos',
  'No recent movements.': 'No hay movimientos recientes.',
  'Checked IN to': 'Ingresado a',
  'Checked OUT from': 'Retirado de',
  'by': 'por',
  'CHECK-IN': 'ENTRADA',
  'CHECK-OUT': 'SALIDA',
  'Home': 'Inicio',
  'Movements': 'Movimientos',
  'All Movements': 'Todos los Movimientos',
  'Tools': 'Herramientas',
  'Sites': 'Obras',
  'Employees': 'Empleados',
  'Supervisors': 'Supervisores',
  'Logout': 'Cerrar Sesión',
  'Search tools, sites...': 'Buscar herramientas, obras...',
  'Tool Tracker': 'Control de Herr.',
  'Tool Name': 'Nombre de Herramienta',
  'Supplier': 'Proveedor',
  'Invoice Number': 'Número de Factura',
  'Purchase Date': 'Fecha de Compra',
  'Warranty Expiration': 'Vencimiento de Garantía',
  'New Tool': 'Nueva Herramienta',
  'Create New Tool': 'Crear Nueva Herramienta',
  'Create': 'Crear',
  'Save Changes': 'Guardar Cambios',
  'Edit Tool': 'Editar Herramienta',
  'Delete': 'Eliminar',
  'Edit': 'Editar',
  'Traceability & History': 'Trazabilidad e Historial',
  'All check-ins and check-outs for this tool': 'Todas las entradas y salidas de esta herramienta',
  'Handled by:': 'Manipulado por:',
  'Supervisor:': 'Supervisor:',
  'Record Movement': 'Registrar Movimiento',
  'Movement Type': 'Tipo de Movimiento',
  'Check OUT (Dispatch to Site)': 'SALIDA (Enviar a obra)',
  'Check IN (Return from Site)': 'ENTRADA (Devolver de la obra)',
  'Check IN (Receive at Site)': 'ENTRADA (Recibir en obra)',
  'Check OUT (Return/Remove from Site)': 'SALIDA (Retirar de obra)',
  'Tool': 'Herramienta',
  'Select a tool': 'Selecciona una herramienta',
  'Site': 'Obra',
  'Select destination site': 'Selecciona la obra destino',
  'Employee': 'Empleado',
  'Select responsible employee': 'Selecciona el empleado responsable',
  'Comments (Optional)': 'Comentarios (Opcional)',
  'Condition of the tool, notes...': 'Condición de la herramienta, notas...',
  'Recording...': 'Registrando...',
  'Previous': 'Anterior',
  'Next': 'Siguiente',
  'Page': 'Página',
  'of': 'de',
  'No movements recorded yet.': 'No hay movimientos registrados.',
  'Current Inventory': 'Inventario Actual',
  'Tools currently located at this site': 'Herramientas actualmente ubicadas en esta obra',
  'Movement History': 'Historial de Movimientos',
  'All check-ins and check-outs at this site': 'Todas las entradas y salidas en esta obra',
  'Site Name': 'Nombre de la Obra',
  'Location': 'Ubicación',
  'New Site': 'Nueva Obra',
  'Create New Site': 'Crear Nueva Obra',
  'No active tools at this site.': 'No hay herramientas activas en esta obra.',
  'Full Name': 'Nombre Completo',
  'Position': 'Cargo',
  'New Employee': 'Nuevo Empleado',
  'Create New Employee': 'Crear Nuevo Empleado',
  'Tools handled by this employee': 'Herramientas manipuladas por este empleado',
  'No movements found for this employee.': 'No se encontraron movimientos.',
  'No movements found for this site.': 'No se encontraron movimientos para esta obra.',
  'Username': 'Usuario',
  'Password': 'Password',
  'New Supervisor': 'Nuevo Supervisor',
  'Create New Supervisor': 'Crear Nuevo Supervisor',
  'Default Admin': 'Admin por Defecto',
  'Invoice:': 'Factura:',
  'Purchased:': 'Comprado:',
  'Warranty:': 'Garantía:',
  'Are you sure you want to permanently delete this movement record?': '¿Estás seguro de que quieres eliminar permanentemente este registro de movimiento?',
  'Delete this tool?': '¿Eliminar esta herramienta?',
  'Delete this employee?': '¿Eliminar este empleado?',
  'Are you sure you want to delete this site?': '¿Eliminar esta obra?'
};

type Language = 'en' | 'es';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('es');

  useEffect(() => {
    const saved = localStorage.getItem('app-lang') as Language;
    if (saved) setLanguage(saved);
  }, []);

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('app-lang', lang);
  };

  const t = (text: string) => {
    if (language === 'en') return text;
    return translations[text] || text;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}
