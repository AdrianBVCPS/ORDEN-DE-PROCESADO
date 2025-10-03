
import { GoogleGenAI, Type } from "@google/genai";
import { Shift } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: 'El título del turno, por ejemplo, "Turno de tarde viernes".'
      },
      prevision: {
        type: Type.STRING,
        description: 'Cualquier texto bajo un encabezado "Previsión". Opcional.'
      },
      notes: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'Notas generales para el turno que no son parte de la tabla de tareas.'
      },
      assignments: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            person: {
              type: Type.STRING,
              description: 'El nombre de la persona a la que se le asignan las tareas.'
            },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: {
                    type: Type.STRING,
                    description: 'La descripción de una única tarea.'
                  }
                },
                required: ['description']
              }
            },
            confirmation: {
              type: Type.STRING,
              description: 'Espacio para el texto de confirmación. Debe ser una cadena vacía inicialmente.'
            }
          },
          required: ['person', 'tasks', 'confirmation']
        }
      }
    },
    required: ['title', 'assignments', 'notes']
  }
};

export const parseScheduleWithGemini = async (text: string): Promise<Shift[]> => {
  const prompt = `
Eres una herramienta experta en extracción de datos. Tu tarea es analizar el texto proporcionado por el usuario que describe los turnos de trabajo y convertirlo en un formato JSON estructurado. El texto del usuario está semi-estructurado, por lo que debes identificar cuidadosamente los títulos de los turnos, los nombres de las personas y la lista de tareas asignadas a ellas. Sigue estrictamente el esquema JSON proporcionado.

- La raíz del JSON debe ser un array.
- Cada elemento en el array representa un solo turno (por ejemplo, turno de viernes, turno de sábado).
- Para cada persona, agrupa todas sus tareas listadas bajo su nombre.
- El campo 'confirmation' para cada asignación de persona debe ser siempre una cadena vacía en la salida inicial.
- Incluye cualquier nota general que no sea parte de la tabla de tareas principal en el array 'notes'.
- Si existe una sección titulada "Previsión ITX", captura su contenido en el campo 'prevision'.

Aquí está el texto del usuario:
---
${text}
---
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const jsonString = response.text;
    const parsedData = JSON.parse(jsonString) as Shift[];

    // Add unique IDs to tasks client-side for stable React keys
    return parsedData.map(shift => ({
      ...shift,
      assignments: shift.assignments.map(assignment => ({
        ...assignment,
        tasks: assignment.tasks.map(task => ({
          ...task,
          id: crypto.randomUUID(),
        }))
      }))
    }));
  } catch (error) {
    console.error("Error parsing schedule with Gemini:", error);
    throw new Error("No se pudo analizar el horario. Por favor, compruebe el texto de entrada y la configuración de la API.");
  }
};
