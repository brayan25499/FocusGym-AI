import { GoogleGenerativeAI } from '@google/generative-ai';

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(455).json({ error: 'Método no permitido. Use POST.' });
  }

  const { objetivo } = req.body;

  if (!objetivo || objetivo.trim() === '') {
    return res.status(400).json({ error: 'El campo "objetivo" es obligatorio.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  // Premium Fallback: If no real Gemini key is found, return an intelligent mock so the app remains fully testable!
  if (!apiKey || apiKey === 'your-gemini-api-key') {
    console.warn('GEMINI_API_KEY no configurada. Usando respuesta simulada de prueba.');
    
    // Simulate a slight AI typing delay for gorgeous UI feel
    await new Promise((resolve) => setTimeout(resolve, 1500));

    let mockResponse = '';
    const lowerObjetivo = objetivo.toLowerCase();

    if (lowerObjetivo.includes('musculo') || lowerObjetivo.includes('masa') || lowerObjetivo.includes('volumen')) {
      mockResponse = `**💪 FocusGym AI - Recomendación Inteligente para Hipertrofia:**

¡Excelente objetivo! Para aumentar masa muscular de forma efectiva:
1. **Entrenamiento de fuerza**: Enfócate en ejercicios compuestos (Sentadillas, Peso Muerto, Press Banca) 3-4 veces por semana. Apunta a 3-4 series de 8 a 12 repeticiones cargando un peso cercano al fallo muscular (RIR 1-2).
2. **Superávit Calórico**: Consume alrededor de 200-500 kcal extra por encima de tu mantenimiento, priorizando **1.8g - 2g de proteína por kg** de peso corporal.
3. **Descanso**: Duerme al menos 7-8 horas diarias; el músculo crece durante el descanso, no en el gimnasio.

*Nota: Esta es una recomendación simulada de prueba porque no se ha detectado una API KEY real en .env.local.*`;
    } else if (lowerObjetivo.includes('perder') || lowerObjetivo.includes('grasa') || lowerObjetivo.includes('definir') || lowerObjetivo.includes('peso')) {
      mockResponse = `**🔥 FocusGym AI - Recomendación Inteligente para Quema de Grasa:**

¡Vamos a lograrlo! Para perder grasa corporal y tonificar:
1. **Déficit Calórico**: Es la regla de oro. Consume entre 300 y 500 kcal por debajo de tu nivel de mantenimiento metabólico.
2. **Entrenamiento Híbrido**: Combina ejercicios de fuerza para retener tu masa muscular magra junto con cardio moderado (LISS o HIIT) 2-3 veces por semana.
3. **Proteínas y Fibra**: Mantén altas tus proteínas para proteger el músculo y saciarte más tiempo, complementando con abundantes vegetales.

*Nota: Esta es una recomendación simulada de prueba porque no se ha detectado una API KEY real en .env.local.*`;
    } else {
      mockResponse = `**🎯 FocusGym AI - Recomendación Inteligente General:**

¡Gran meta! Para tu objetivo de "${objetivo}":
1. **Consistencia**: El secreto del éxito en el fitness es la disciplina a largo plazo. Establece un horario fijo de entrenamiento.
2. **Progresión**: Intenta mejorar un poco cada semana, ya sea agregando un poco más de peso, haciendo una repetición extra o perfeccionando tu postura.
3. **Mente Sana**: Recuerda calentar antes de entrenar y escuchar a tu cuerpo para evitar lesiones.

*Nota: Esta es una recomendación simulada de prueba porque no se ha detectado una API KEY real en .env.local.*`;
    }

    return res.status(200).json({ respuesta: mockResponse });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Standard model recommendation: gemini-1.5-flash
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Eres FocusGym AI, un entrenador personal de élite, coach de bienestar físico y experto en fitness y motivación.
El usuario ha definido el siguiente objetivo de entrenamiento: "${objetivo}".
Por favor, genera una recomendación personalizada, motivadora y sumamente profesional con consejos prácticos de entrenamiento, nutrición y mentalidad para alcanzar este objetivo.
Usa formato Markdown elegante (con emojis y listas ordenadas/negritas) para que el frontend pueda renderizarlo con un diseño premium.
Mantén la respuesta concisa y de alto impacto (aproximadamente 3-4 párrafos).`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return res.status(200).json({ respuesta: text });
  } catch (error) {
    console.error('Error al invocar Gemini API:', error);
    return res.status(500).json({ error: 'Error al procesar la recomendación con Gemini AI. Intente más tarde.' });
  }
}
