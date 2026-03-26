export const HABITOS_PREDETERMINADOS = [
  // FITNESS
  {
    id: 'gym',
    name: 'Ir al gym',
    icon: '🏋️',
    category: 'fitness',
    points: 30,
    modoAvanzado: {
      tipo: 'frecuencia',
      opciones: [
        { value: 2, label: '2 veces/semana' },
        { value: 3, label: '3 veces/semana' },
        { value: 4, label: '4 veces/semana' },
        { value: 5, label: '5 veces/semana' },
        { value: 6, label: '6 veces/semana' }
      ]
    }
  },
  {
    id: 'correr',
    name: 'Correr',
    icon: '🏃',
    category: 'fitness',
    points: 30,
    modoAvanzado: {
      tipo: 'multi',
      variantes: [
        {
          tipo: 'distancia',
          label: 'Por distancia',
          opciones: [
            { value: 3, label: '3 km', points: 20 },
            { value: 5, label: '5 km', points: 30 },
            { value: 10, label: '10 km', points: 50 },
            { value: 'custom', label: 'Personalizado', points: null }
          ]
        },
        {
          tipo: 'tiempo',
          label: 'Por tiempo',
          opciones: [
            { value: 20, label: '20 minutos', points: 20 },
            { value: 30, label: '30 minutos', points: 30 },
            { value: 45, label: '45 minutos', points: 40 },
            { value: 60, label: '60 minutos', points: 50 },
            { value: 'custom', label: 'Personalizado', points: null }
          ]
        }
      ]
    }
  },
  {
    id: 'pasos',
    name: 'Caminar',
    icon: '👟',
    category: 'fitness',
    points: 20,
    modoAvanzado: {
      tipo: 'cantidad',
      opciones: [
        { value: 5000, label: '5,000 pasos', points: 10 },
        { value: 7500, label: '7,500 pasos', points: 15 },
        { value: 10000, label: '10,000 pasos', points: 20 },
        { value: 12500, label: '12,500 pasos', points: 25 },
        { value: 15000, label: '15,000 pasos', points: 30 }
      ]
    }
  },

  // DESARROLLO PERSONAL
  {
    id: 'leer',
    name: 'Leer',
    icon: '📚',
    category: 'desarrollo',
    points: 20,
    modoAvanzado: {
      tipo: 'tiempo',
      opciones: [
        { value: 15, label: '15 minutos', points: 15 },
        { value: 30, label: '30 minutos', points: 20 },
        { value: 45, label: '45 minutos', points: 25 },
        { value: 60, label: '1 hora', points: 30 }
      ]
    }
  },
  {
    id: 'estudiar',
    name: 'Estudiar',
    icon: '📖',
    category: 'desarrollo',
    points: 30,
    modoAvanzado: {
      tipo: 'tiempo',
      opciones: [
        { value: 30, label: '30 minutos', points: 20 },
        { value: 60, label: '1 hora', points: 30 },
        { value: 90, label: '1.5 horas', points: 40 },
        { value: 120, label: '2 horas', points: 50 }
      ]
    }
  },
  {
    id: 'meditar',
    name: 'Meditar',
    icon: '🧘',
    category: 'bienestar',
    points: 20,
    modoAvanzado: {
      tipo: 'tiempo',
      opciones: [
        { value: 5, label: '5 minutos', points: 10 },
        { value: 10, label: '10 minutos', points: 15 },
        { value: 15, label: '15 minutos', points: 20 },
        { value: 20, label: '20 minutos', points: 25 },
        { value: 30, label: '30 minutos', points: 30 }
      ]
    }
  },

  // SALUD
  {
    id: 'comer-sano',
    name: 'Comer sano',
    icon: '🥗',
    category: 'salud',
    points: 20,
  },
  {
    id: 'no-alcohol',
    name: 'No alcohol',
    icon: '🚫',
    category: 'salud',
    points: 10,
  },
  {
    id: 'agua',
    name: 'Tomar agua',
    icon: '💧',
    category: 'salud',
    points: 10,
    modoAvanzado: {
      tipo: 'cantidad',
      unidad: 'L',
      opciones: [
        { value: 1.5, label: '1.5 litros', points: 10 },
        { value: 2, label: '2 litros', points: 15 },
        { value: 2.5, label: '2.5 litros', points: 20 },
        { value: 3, label: '3 litros', points: 25 }
      ]
    }
  },
  {
    id: 'dormir',
    name: 'Dormir',
    icon: '😴',
    category: 'salud',
    points: 10,
    modoAvanzado: {
      tipo: 'tiempo',
      unidad: 'horas',
      opciones: [
        { value: 6, label: '6 horas', points: 5 },
        { value: 7, label: '7 horas', points: 10 },
        { value: 8, label: '8 horas', points: 15 },
        { value: 9, label: '9 horas', points: 15 }
      ]
    }
  }
]
