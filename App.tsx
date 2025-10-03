
import React, { useState } from 'react';
import { Shift } from './types';
import { parseScheduleWithGemini } from './services/geminiService';
import { ShiftDisplay } from './components/ShiftDisplay';
import { SpinnerIcon } from './components/icons';

const initialText = `Turno de tarde viernes:

Trabajo a realizar:

Persona	
Trabajo propuesto	
Confirmación de trabajo realizado

Francis	
MNG: hacer 10 prendas originales de MNG (5 full, 5 Color).
MNG: en caso de que desde el Laboratorio Físico nos devuelvan lavadas, asumir su muestreo.
Cosmética ITX: pasar 3 referencias al Laboratorio Químico, con su respectiva revisión y gestión en Lims.
Proveedores: 7 proveedores sencillos con ensayos físicos
Enviar prioridades de ITX
Cerrar portón y sacar contenedor
Limpiar y recoger el departamento + preparar cajas para llevar al almacén.
 
En caso de recibir alguna ref de ITX, priorizarla dejando indicado ensayos y referencia. 

Turno de sábado:

Previsión ITX:

PORTUGAL
Zara Kids	0377/631/250	LICENCIA COCO: RSC 27/09 ARIS, FOR, PH, FROTE Y SOLIDECES
SGS
Zara Kids	5431/600/420	LICENCIA CHAMPIONS: RSC 24/09 ARIS Y PH


Trabajo a realizar:


Persona	Trabajo propuesto	Confirmación de trabajo realizado
Gema	
Junto a Adrián, muestrear ITX hasta finalizar
	 
Adrián	
Junto a Gema, muestrear ITX hasta finalizar
MNG: pasar a lavar 3 referencias (generación de samples en Lims y prendas + actualización Excel)
MNG: en caso de que desde el Laboratorio Físico nos devuelvan lavadas, asumir su muestreo. Priorizándolas antes que las originales.
MNG: hacer 5 prendas originales de MNG (2 full, 3 Color).
	 
A final de turno, limpiar y recoger el departamento.

Turno de domingo:

Trabajo a realizar:


Persona	Trabajo propuesto	Confirmación de trabajo realizado
Adrián	
MNG: hacer 10 prendas originales de MNG (6 full, 4 Color).
MNG: en caso de que desde el Laboratorio Físico nos devuelvan lavadas, asumir su muestreo.
Proveedores: Si finalizas lo anterior, registrar proveedores pendientes que puedan quedar del envío de PT del viernes noche. Muestrearlos + gestión en Lims.
	 
A final de turno, limpiar y recoger el departamento.`;

function App() {
  const [rawText, setRawText] = useState<string>(initialText);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleParse = async () => {
    setIsLoading(true);
    setError(null);
    setShifts([]);
    try {
      const parsedShifts = await parseScheduleWithGemini(rawText);
      setShifts(parsedShifts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error desconocido.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200">
      <header className="bg-gray-800 shadow-md p-4">
        <h1 className="text-2xl font-bold text-center text-indigo-400">Generador de Informes de Turno con IA</h1>
      </header>
      <main className="p-4 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="flex flex-col space-y-4">
          <label htmlFor="raw-text-input" className="text-lg font-semibold text-gray-300">
            1. Pega el texto del turno aquí
          </label>
          <textarea
            id="raw-text-input"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="w-full h-96 flex-grow p-4 bg-gray-800 border border-gray-700 rounded-lg shadow-inner focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow duration-200"
            placeholder="Introduce el texto del horario..."
          />
          <button
            onClick={handleParse}
            disabled={isLoading || !rawText}
            className="w-full flex justify-center items-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed transition duration-300"
          >
            {isLoading ? <SpinnerIcon className="w-5 h-5 mr-2" /> : null}
            {isLoading ? 'Analizando...' : '2. Analizar y generar informe'}
          </button>
        </div>
        
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 lg:p-6 min-h-[500px]">
          <h2 className="text-lg font-semibold text-gray-300 mb-4">3. Edita y copia el informe</h2>
          {isLoading && (
             <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <SpinnerIcon className="w-12 h-12 mb-4" />
                <p>La IA está procesando el texto...</p>
                <p className="text-sm">Esto puede tardar unos segundos.</p>
            </div>
          )}
          {error && <div className="text-red-400 bg-red-900/50 p-4 rounded-md">{error}</div>}
          {!isLoading && <ShiftDisplay shifts={shifts} setShifts={setShifts} />}
        </div>
      </main>
    </div>
  );
}

export default App;
