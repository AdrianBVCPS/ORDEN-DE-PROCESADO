import React, { useState, useCallback, useRef } from 'react';
import { Shift, PersonAssignment, SelectedAssignment } from '../types';
import { ClipboardIcon, CheckIcon, EditIcon } from './icons';

interface ShiftDisplayProps {
  shifts: Shift[];
  setShifts: React.Dispatch<React.SetStateAction<Shift[]>>;
}

export const ShiftDisplay: React.FC<ShiftDisplayProps> = ({ shifts, setShifts }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<SelectedAssignment | null>(null);
  const [currentConfirmationText, setCurrentConfirmationText] = useState('');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  
  const modalTextareaRef = useRef<HTMLTextAreaElement>(null);

  const openModal = useCallback((shiftIndex: number, personIndex: number) => {
    const assignment = shifts[shiftIndex].assignments[personIndex];
    setSelectedAssignment({ shiftIndex, personIndex });
    setCurrentConfirmationText(assignment.confirmation);
    setIsModalOpen(true);
    setTimeout(() => modalTextareaRef.current?.focus(), 100);
  }, [shifts]);

  const handleSave = () => {
    if (!selectedAssignment) return;
    const { shiftIndex, personIndex } = selectedAssignment;

    const newShifts = shifts.map((shift, sIndex) => {
      if (sIndex === shiftIndex) {
        return {
          ...shift,
          assignments: shift.assignments.map((assignment, pIndex) => {
            if (pIndex === personIndex) {
              return { ...assignment, confirmation: currentConfirmationText };
            }
            return assignment;
          }),
        };
      }
      return shift;
    });

    setShifts(newShifts);
    setIsModalOpen(false);
    setSelectedAssignment(null);
  };

  const handleCopy = () => {
    const html = shifts.map(shift => {
      let shiftHtml = '';

      // Shift Title
      shiftHtml += `<h2 style="font-family: Segoe UI, Arial, sans-serif; font-size: 16pt; font-weight: bold; margin-bottom: 15px; color: #000;">${shift.title}</h2>`;

      // Prevision section, if it exists
      if (shift.prevision) {
        shiftHtml += `<div style="margin-bottom: 15px;">
            <p style="font-family: Segoe UI, Arial, sans-serif; font-size: 11pt; font-weight: bold; color: #000;">Previsión ITX:</p>
            <p style="font-family: Segoe UI, Arial, sans-serif; font-size: 11pt; color: #000;">${shift.prevision.replace(/\n/g, '<br/>')}</p>
        </div>`;
      }

      // "Trabajo a realizar" subheading
      shiftHtml += `<p style="font-family: Segoe UI, Arial, sans-serif; font-size: 11pt; font-weight: bold; margin-bottom: 5px; color: #000;">Trabajo a realizar:</p>`;

      // The main table
      shiftHtml += `<table style="border-collapse: collapse; width: 100%; font-family: Segoe UI, Arial, sans-serif; font-size: 11pt; border: 1px solid #B0B0B0; color: #000;">
        <thead>
          <tr>
            <th style="padding: 8px; text-align: left; border: 1px solid #B0B0B0; font-weight: bold; width: 15%;">Persona</th>
            <th style="padding: 8px; text-align: left; border: 1px solid #B0B0B0; font-weight: bold; width: 50%;">Trabajo propuesto</th>
            <th style="padding: 8px; text-align: left; border: 1px solid #B0B0B0; font-weight: bold; width: 35%;">Confirmación de trabajo realizado</th>
          </tr>
        </thead>
        <tbody>`;
      
      shift.assignments.forEach(assignment => {
        const tasksHtml = `<ul style="margin: 0; padding-left: 20px;">${assignment.tasks.map(t => `<li>${t.description}</li>`).join('')}</ul>`;
        const confirmationText = assignment.confirmation.replace(/\n/g, '<br/>');
        // Use a dark green color that works well on a white background (like in Teams)
        const confirmationHtml = `<div style="font-weight: bold; color: #166534;">${confirmationText}</div>`;
        
        shiftHtml += `<tr>
          <td style="padding: 8px; vertical-align: top; border: 1px solid #B0B0B0; font-weight: bold;">${assignment.person}</td>
          <td style="padding: 8px; vertical-align: top; border: 1px solid #B0B0B0;">${tasksHtml}</td>
          <td style="padding: 8px; vertical-align: top; border: 1px solid #B0B0B0;">${assignment.confirmation ? confirmationHtml : ''}</td>
        </tr>`;
      });

      shiftHtml += `</tbody></table>`;

      // Notes at the end
      if (shift.notes.length > 0) {
        shiftHtml += `<p style="font-family: Segoe UI, Arial, sans-serif; font-size: 11pt; margin-top: 10px; color: #000;">${shift.notes.join('<br/>')}</p>`;
      }
      
      // Wrap each shift's content in a div for spacing.
      return `<div style="margin-bottom: 30px;">${shiftHtml}</div>`;
    }).join('');

    // Wrapping in basic HTML structure improves compatibility
    const finalHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body>${html}</body></html>`;

    const blob = new Blob([finalHtml], { type: 'text/html' });
    const data = [new ClipboardItem({ [blob.type]: blob })];
    navigator.clipboard.write(data).then(() => {
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    }, (err) => {
        console.error('Could not copy text: ', err);
    });
  };

  if (shifts.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        Los resultados analizados aparecerán aquí.
      </div>
    );
  }

  return (
    <div className="space-y-8 relative">
      <button
        onClick={handleCopy}
        className="fixed top-4 right-4 z-20 flex items-center justify-center w-48 px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-lg hover:bg-indigo-700 transition duration-300"
      >
        {copyStatus === 'copied' ? (
          <>
            <CheckIcon className="w-5 h-5 mr-2" />
            Copiado al portapapeles
          </>
        ) : (
          <>
            <ClipboardIcon className="w-5 h-5 mr-2" />
            Copiar para Teams
          </>
        )}
      </button>

      {shifts.map((shift, shiftIndex) => (
        <div key={shift.title} className="bg-gray-800 rounded-lg shadow-xl p-6">
          <h2 className="text-2xl font-bold mb-4 text-indigo-400">{shift.title}</h2>
          
          {shift.prevision && (
            <div className="mb-4 p-4 bg-gray-700 rounded-md">
              <h3 className="font-semibold text-gray-300 mb-2">Previsión ITX:</h3>
              <p className="text-gray-400 whitespace-pre-wrap">{shift.prevision}</p>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-400">
              <thead className="text-xs text-gray-300 uppercase bg-gray-700">
                <tr>
                  <th scope="col" className="px-6 py-3 w-1/6">Persona</th>
                  <th scope="col" className="px-6 py-3 w-3/6">Trabajo propuesto</th>
                  <th scope="col" className="px-6 py-3 w-2/6">Confirmación de trabajo realizado</th>
                </tr>
              </thead>
              <tbody>
                {shift.assignments.map((assignment, personIndex) => (
                  <tr key={assignment.person} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700/50">
                    <td className="px-6 py-4 font-medium text-gray-200 whitespace-nowrap align-top">
                      {assignment.person}
                    </td>
                    <td className="px-6 py-4 align-top">
                      <ul className="list-disc list-inside space-y-1">
                        {assignment.tasks.map(task => <li key={task.id}>{task.description}</li>)}
                      </ul>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="flex flex-col h-full">
                        <div className="flex-grow">
                          {assignment.confirmation ? (
                            <p className="whitespace-pre-wrap font-bold text-green-400">{assignment.confirmation}</p>
                          ) : (
                            <span className="text-gray-500 italic">Sin confirmación</span>
                          )}
                        </div>
                        <button 
                          onClick={() => openModal(shiftIndex, personIndex)} 
                          className="mt-2 self-start flex items-center px-2 py-1 text-xs font-medium text-indigo-400 bg-indigo-900/50 rounded hover:bg-indigo-900 transition-colors"
                        >
                            <EditIcon className="w-3 h-3 mr-1"/>
                            {assignment.confirmation ? 'Editar' : 'Añadir'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {shift.notes.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              {shift.notes.map((note, i) => <p key={i} className="text-gray-400 italic">{note}</p>)}
            </div>
          )}
        </div>
      ))}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg mx-4">
            <h3 className="text-lg font-medium leading-6 text-gray-200 mb-4">
              Editar Confirmación
            </h3>
            <div>
              <textarea
                ref={modalTextareaRef}
                rows={10}
                className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-200"
                value={currentConfirmationText}
                onChange={e => setCurrentConfirmationText(e.target.value)}
              />
            </div>
            <div className="mt-6 flex justify-end space-x-4">
              <button
                type="button"
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                onClick={() => setIsModalOpen(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                onClick={handleSave}
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};