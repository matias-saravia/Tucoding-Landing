// API simulada de la demo: mismas rutas que el backend real, datos inventados y en memoria.
// Nada sale del navegador y todo vuelve a cero al recargar.

type Fila = Record<string, any>

const memoria = new Map<string, string>()
;(globalThis as any).__demoStorage = {
  getItem: (k: string) => memoria.get(k) ?? null,
  setItem: (k: string, v: string) => void memoria.set(k, String(v)),
  removeItem: (k: string) => void memoria.delete(k),
  clear: () => memoria.clear(),
}

export function entrarComo(rol: 'admin' | 'profesor') {
  memoria.set('usuario', JSON.stringify(
    rol === 'admin'
      ? { id_usuario: 1, nombre_usuario: 'Demo', rol, id_profesor: null }
      : { id_usuario: 2, nombre_usuario: 'Bruno', rol, id_profesor: 1 },
  ))
}
entrarComo('admin')

// Pseudoaleatorio con semilla fija: la demo se ve igual en cada visita
let semilla = 7
const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646
const entre = (a: number, b: number) => a + Math.floor(azar() * (b - a + 1))

const hoy = new Date()
hoy.setHours(12, 0, 0, 0)
const masDias = (f: Date, n: number) => { const d = new Date(f); d.setDate(d.getDate() + n); return d }

const disciplinas: Fila[] = [
  { id_disciplina: 1, nombre_disciplina: 'Kickboxing', cuota: 32000, descripcion: 'Técnica de puños y patadas, con trabajo físico en cada clase.' },
  { id_disciplina: 2, nombre_disciplina: 'Jiu Jitsu', cuota: 35000, descripcion: 'Lucha en el piso: control, palancas y defensa personal.' },
  { id_disciplina: 3, nombre_disciplina: 'MMA', cuota: 38000, descripcion: 'Combina golpeo, derribos y trabajo de suelo.' },
].map(d => ({ ...d, img_banner: '', img_preview: '', numero_celular: null, beneficios: null, activo: true }))

const profesores: Fila[] = [
  { id_profesor: 1, nombre: 'Bruno', apellido: 'Ledesma', id_disciplina: 1, descripcion: 'Clases para principiantes e intermedios.' },
  { id_profesor: 2, nombre: 'Carla', apellido: 'Ibáñez', id_disciplina: 2, descripcion: 'Fundamentos y trabajo de guardia.' },
  { id_profesor: 3, nombre: 'Tomás', apellido: 'Quiroga', id_disciplina: 3, descripcion: 'Preparación física y combate.' },
].map(p => ({ ...p, imagen: null, prefijo: 'Profe', activo: true }))

const nombres = ['Lucía', 'Franco', 'Camila', 'Joaquín', 'Martina', 'Ezequiel', 'Valentina', 'Nahuel', 'Julieta', 'Ramiro', 'Agustina', 'Iván', 'Paula', 'Gonzalo', 'Micaela', 'Facundo', 'Rocío', 'Leandro']
const apellidos = ['Acosta', 'Benítez', 'Córdoba', 'Domínguez', 'Escobar', 'Figueroa', 'Gallardo', 'Herrera', 'Juárez', 'Luna', 'Maldonado', 'Navarro', 'Ojeda', 'Paz', 'Roldán', 'Soria', 'Toledo', 'Vera', 'Zárate']

const clientes: Fila[] = []
const pagos: Fila[] = []
for (let i = 1; i <= 44; i++) {
  const disc = i % 11 === 0 ? 3 : i % 3 === 0 ? 2 : 1
  // Último pago: la mayoría dentro de los 31 días; algunos vencidos
  const atraso = i % 7 === 0 ? entre(34, 52) : entre(0, 29)
  const ultimo = masDias(hoy, -atraso)
  const meses = entre(3, 22)
  for (let m = 0; m < meses; m++) {
    pagos.push({ id_pago: pagos.length + 1, id_cliente: i, id_disciplina: disc, monto: disciplinas[disc - 1].cuota - Math.floor(m / 4) * 3000, fecha_pago: masDias(ultimo, -31 * m).toISOString(), activo: true })
  }
  clientes.push({
    id_cliente: i, nombre: nombres[(i * 5) % nombres.length], apellido: apellidos[(i * 7) % apellidos.length],
    dni: null, fecha_nacimiento: null, grupo_sanguineo: null, domicilio: null, numero_celular: null,
    numero_celular_emergencia: null, alergia_medicamento: null,
    tiempo_entrenamiento: masDias(ultimo, -31 * (meses - 1)).toISOString(),
    id_disciplina: disc, id_profesor_que_cargo: disc,
    fecha_ultimo_pago: ultimo.toISOString(), fecha_vencimiento: masDias(ultimo, 31).toISOString(),
    activo: true, inactivo: i % 15 === 0,
  })
}

const gastos: Fila[] = []
for (let m = 0; m < 14; m++) {
  const dia = (n: number) => new Date(hoy.getFullYear(), hoy.getMonth() - m, n, 12)
  for (const [concepto, monto, n] of [['Alquiler del salón', 280000, 5], ['Luz e internet', 64000, 10], ['[ENTRADA] Venta de guantes y vendas', 48000, 12]] as const) {
    if (dia(n) <= hoy) gastos.push({ id_gasto: gastos.length + 1, concepto, monto: monto - m * 4000, fecha_gasto: dia(n).toISOString(), activo: true })
  }
}

const horarios: Fila[] = []
const lunes = masDias(hoy, -((hoy.getDay() + 6) % 7))
for (const [dia, hora, dur, id] of [
  [0, 9, 1, 1], [0, 10, 1, 2], [1, 11, 1, 3], [2, 9, 1, 1], [2, 10, 1, 2], [3, 11, 1, 3], [4, 9, 1, 1], [4, 10, 1, 2],
  [0, 18, 1, 2], [0, 19, 1, 1], [0, 20, 1, 1], [1, 9, 1, 1], [1, 19, 1, 3], [2, 18, 1, 2], [2, 19, 1, 1], [2, 20, 1, 1],
  [3, 9, 1, 1], [3, 19, 1, 3], [4, 18, 1, 2], [4, 19, 1, 1], [4, 20, 1, 1], [5, 10, 2, 3],
]) {
  const f = masDias(lunes, dia)
  f.setHours(hora, 0, 0, 0)
  horarios.push({ id_horario: horarios.length + 1, dia_y_hora: f.toISOString(), id_disciplina: id, id_profesor: id, duracion_horas: dur, activo: true })
}

const usuarios: Fila[] = [
  { id_usuario: 1, nombre_usuario: 'Demo', mail_usuario: 'admin@example.com', rol: 'admin', id_profesor: null, activo: true },
  { id_usuario: 2, nombre_usuario: 'Bruno', mail_usuario: 'bruno@example.com', rol: 'profesor', id_profesor: 1, activo: true },
]

const tablas: Record<string, { filas: Fila[]; id: string }> = {
  clientes: { filas: clientes, id: 'id_cliente' },
  diciplinas: { filas: disciplinas, id: 'id_disciplina' },
  profesores: { filas: profesores, id: 'id_profesor' },
  horarios: { filas: horarios, id: 'id_horario' },
  pagos: { filas: pagos, id: 'id_pago' },
  'pago-disciplina': { filas: [], id: 'id_pago_disciplina' },
  gastos: { filas: gastos, id: 'id_gasto' },
  usuarios: { filas: usuarios, id: 'id_usuario' },
}

const conRelaciones = (f: Fila): Fila => ({
  ...f,
  disciplinas: disciplinas.find(d => d.id_disciplina === f.id_disciplina),
  profesores: profesores.find(p => p.id_profesor === (f.id_profesor_que_cargo ?? f.id_profesor)) ?? null,
  ...(f.id_pago ? { clientes: clientes.find(c => c.id_cliente === f.id_cliente) } : {}),
})

const partes = (url: string) => {
  const [tabla, id] = url.split('/').filter(Boolean)
  return { tabla, ...tablas[tabla], clave: Number(id), tieneId: id !== undefined }
}
const responder = async (data: any): Promise<{ data: any }> => {
  await new Promise(r => setTimeout(r, 120))
  return { data: structuredClone(data) }
}

// Misma regla que el backend: el pago más reciente define el vencimiento (+31 días)
function recalcular(idCliente: number) {
  const c = clientes.find(x => x.id_cliente === idCliente)
  if (!c) return
  const ultimo = pagos.filter(p => p.id_cliente === idCliente).map(p => p.fecha_pago).sort().pop()
  c.fecha_ultimo_pago = ultimo ?? null
  c.fecha_vencimiento = ultimo ? masDias(new Date(ultimo), 31).toISOString() : null
}

export const api = {
  defaults: { baseURL: '' },
  async get<T = any>(url: string, opciones?: { params?: Record<string, string> }): Promise<{ data: T }> {
    const { filas, id, clave, tieneId } = partes(url)
    if (tieneId) return responder(conRelaciones(filas.find(f => f[id] === clave)!))
    const prof = opciones?.params?.id_profesor
    return responder(filas.filter(f => !prof || f.id_profesor_que_cargo === Number(prof)).map(conRelaciones))
  },
  async post<T = any>(url: string, cuerpo: Fila): Promise<{ data: T }> {
    const { tabla, filas, id } = partes(url)
    const { contrasena_usuario: _, ...datos } = cuerpo
    const fila = JSON.parse(JSON.stringify({ activo: true, ...datos, [id]: Math.max(0, ...filas.map(f => f[id])) + 1 }))
    if (tabla === 'pagos') fila.fecha_pago ??= new Date().toISOString()
    if (tabla === 'gastos') fila.fecha_gasto ??= new Date().toISOString()
    if (tabla === 'clientes') fila.inactivo ??= false
    filas.push(fila)
    if (tabla === 'pagos') {
      recalcular(fila.id_cliente)
      const c = clientes.find(x => x.id_cliente === fila.id_cliente)
      if (c) c.inactivo = false
    }
    return responder(conRelaciones(fila))
  },
  async put<T = any>(url: string, cuerpo: Fila): Promise<{ data: T }> {
    const { tabla, filas, id, clave } = partes(url)
    const fila = filas.find(f => f[id] === clave)!
    const anterior = fila.id_cliente
    const { contrasena_usuario: _, ...datos } = cuerpo
    Object.assign(fila, JSON.parse(JSON.stringify(datos)))
    if (tabla === 'pagos') new Set([anterior, fila.id_cliente]).forEach(recalcular)
    return responder(conRelaciones(fila))
  },
  async delete<T = any>(url: string): Promise<{ data: T }> {
    const { tabla, filas, id, clave } = partes(url)
    const i = filas.findIndex(f => f[id] === clave)
    const [fila] = i >= 0 ? filas.splice(i, 1) : []
    if (tabla === 'pagos' && fila) recalcular(fila.id_cliente)
    return responder({ ok: true })
  },
}

export default api

export function mensajeError(_err: unknown, porDefecto: string): string {
  return porDefecto
}
