import React, { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, deleteDoc, doc, setDoc, onSnapshot } from 'firebase/firestore';

// CONFIGURACIÓN DE FIREBASE - SWD WWE 2K26
const firebaseConfig = {
  apiKey: "AIzaSyCzucpGRElRVpriOGemTSPde4GDArfgnsM",
  authDomain: "swd-wwe2k26.firebaseapp.com",
  projectId: "swd-wwe2k26",
  storageBucket: "swd-wwe2k26.firebasestorage.app",
  messagingSenderId: "852282671123",
  appId: "1:852282671123:web:a5685a61886b79c82c3fe6"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ROSTER WWE 2K26 (Ordenado alfabéticamente por división)
const ROSTER_WWE2K26 = {
  Masculino: [
    "AJ Styles", "Abyss", "Akira Tozawa", "Aleister Black", "Alex Shelley", "Andre Chase",
    "Andre the Giant", "Apollo Crews", "Austin Theory", "Axiom", "Batista", "Berto",
    "Big E", "Billy Gunn", "Booker T", "Bray Wyatt / The Fiend", "Bret Hart", "Brooks Jensen",
    "Bubba Ray Dudley", "CM Punk", "Carmelo Hayes", "Chad Gable", "Channing \"Stacks\" Lorenzo",
    "Charlie Dempsey", "Chris Sabin", "Cody Rhodes", "Cruz Del Toro", "D-Von Dudley",
    "Diamond Dallas Page", "Doink the Clown", "Dominik Mysterio", "Dragon Lee", "Drew McIntyre",
    "Eddie Guerrero", "El Grande Americano", "El Hijo del Vikingo", "Elton Prince", "Erick Rowan",
    "Ethan Page", "Finn Bálor", "Goldberg", "Grayson Waller", "Gunther", "Hank Walker",
    "Hulk Hogan / Hollywood Hogan", "Ilja Dragunov", "Ivar", "JBL", "Jeff Hardy", "Jey Uso",
    "Joe Hendry", "John Cena", "Josh Briggs", "Kane", "Ken Shamrock", "Kevin Nash / Diesel",
    "Kurt Angle", "Lex Luger", "Mark Henry", "Matt Hardy", "Mick Foley", "Mr. Iguana",
    "Mr. Perfect", "Myles Borne", "Oba Femi", "Omos", "Otis", "Pagano", "Penta",
    "Pete Dunne", "Psycho Clown", "R-Truth", "Randy Orton", "Randy Savage", "Rey Fénix",
    "Rick Steiner", "Ridge Holland", "Road Dogg", "Rob Van Dam", "Roddy Piper", "Roman Reigns",
    "Scott Hall / Razor Ramon", "Scott Steiner", "Seth \"Freakin\" Rollins", "Shawn Michaels",
    "Shawn Spears", "\"Stone Cold\" Steve Austin", "Syxx", "Talla Tonga", "Terry Funk",
    "The Boogeyman", "The Great Khali", "The Great Muta", "The Rock", "The Sandman",
    "The Undertaker", "Tommaso Ciampa", "Triple H", "Tyler Breeze", "Wade Barrett",
    "William Regal", "Yoshiki Inamura"
  ],
  Femenino: [
    "AJ Lee", "Alba Fyre", "Alexa Bliss", "Alundra Blayze", "Asuka", "B-Fab", "Bayley",
    "Becky Lynch", "Bianca Belair", "Blake Monroe", "Bull Nakano", "Candice LeRae",
    "Charlotte Flair", "Chelsea Green", "Chyna", "Eve Torres", "Fallon Henley", "Flammer",
    "Giulia", "Ivy Nile", "Iyo Sky", "Izzi Dame", "Jacy Jayne", "Jaida Parker", "Jazmyn Nyx",
    "Karmen Petrovic", "Kelani Jordan", "Lady Shani", "Lita", "Maryse", "Michelle McCool",
    "Molly Holly", "Nikki Cross", "Piper Niven", "Raquel Rodriguez", "Rhea Ripley",
    "Stacy Keibler", "Stephanie McMahon", "Stephanie Vaquer", "Torrie Wilson", "Trish Stratus",
    "Wendy Choo", "Wren Sinclair", "Zaria", "Zelina Vega", "Zoey Stark"
  ]
};

const TITULOS_SWD = [
  { id: 'mundial_m', nombre: 'Campeonato Mundial Masculino', division: 'Masculino', color: 'from-amber-500 to-yellow-600' },
  { id: 'mundial_f', nombre: 'Campeonato Mundial Femenino', division: 'Femenino', color: 'from-pink-500 to-rose-600' },
  { id: 'ic_m', nombre: 'Intercontinental Masculino', division: 'Masculino', color: 'from-sky-500 to-blue-600' },
  { id: 'ic_f', nombre: 'Intercontinental Femenino', division: 'Femenino', color: 'from-purple-500 to-fuchsia-600' },
  { id: 'extremo', nombre: 'Campeonato de Lucha Extrema', division: 'Abierto', color: 'from-red-600 to-orange-600' }
];

export default function App() {
  const [vista, setVista] = useState('campeones');
  const [luchas, setLuchas] = useState([]);
  const [luchadores, setLuchadores] = useState([]);
  const [campeones, setCampeones] = useState({});
  const [luchaReciente, setLuchaReciente] = useState(null);

  useEffect(() => {
    const unsubLuchas = onSnapshot(collection(db, 'luchas'), (snap) => {
      setLuchas(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubLuchadores = onSnapshot(collection(db, 'luchadores'), (snap) => {
      setLuchadores(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubCampeones = onSnapshot(collection(db, 'campeones'), (snap) => {
      const map = {};
      snap.docs.forEach(d => { map[d.id] = d.data(); });
      setCampeones(map);
    });
    return () => { unsubLuchas(); unsubLuchadores(); unsubCampeones(); };
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 pb-12">
      <header className="bg-gradient-to-b from-red-950 via-zinc-900 to-zinc-950 border-b border-red-900/40 shadow-2xl pb-6 pt-8 px-4 mb-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block bg-red-600/20 px-4 py-1 rounded-full text-red-400 text-[10px] font-black tracking-[0.25em] mb-2 border border-red-500/30 uppercase">
            WWE 2K26 • LIGA OFICIAL
          </div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-6 italic">
            SWD <span className="text-red-500">WRESTLING</span>
          </h1>
          <nav className="flex flex-wrap justify-center gap-1.5 bg-zinc-900/90 p-2 rounded-2xl mx-auto max-w-3xl border border-zinc-800">
            <button onClick={() => setVista('campeones')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'campeones' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>🏆 Títulos</button>
            <button onClick={() => setVista('ranking')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'ranking' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>📊 Ranking</button>
            <button onClick={() => setVista('resultados')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'resultados' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>🔥 Shows</button>
            <button onClick={() => setVista('reportar')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'reportar' || vista === 'tarjeta' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>📝 Reportar</button>
            <button onClick={() => setVista('admin')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'admin' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>⚙️ Admin</button>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-3 md:px-4">
        {vista === 'campeones' && <VistaCampeones campeones={campeones} luchadores={luchadores} />}
        {vista === 'ranking' && <VistaRanking luchas={luchas} luchadores={luchadores} />}
        {vista === 'resultados' && <VistaResultados luchas={luchas} />}
        {vista === 'reportar' && <VistaReportar luchadores={luchadores} campeones={campeones} setVista={setVista} setLuchaReciente={setLuchaReciente} />}
        {vista === 'tarjeta' && <TarjetaLucha lucha={luchaReciente} setVista={setVista} />}
        {vista === 'admin' && <VistaAdmin luchas={luchas} luchadores={luchadores} campeones={campeones} />}
      </main>
    </div>
  );
}

// 1. VISTA CAMPEONES
function VistaCampeones({ campeones, luchadores }) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-xl font-black uppercase tracking-wider text-zinc-100">🏆 Campeones Actuales de SWD</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TITULOS_SWD.map(titulo => {
          const data = campeones[titulo.id];
          const luchadorObj = luchadores.find(l => l.nombre === data?.luchador);
          return (
            <div key={titulo.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden shadow-xl flex flex-col">
              <div className={`bg-gradient-to-r ${titulo.color} px-4 py-2.5 flex justify-between items-center`}>
                <span className="font-black text-xs uppercase tracking-wider text-white drop-shadow">{titulo.nombre}</span>
                <span className="text-[10px] font-bold bg-black/30 px-2 py-0.5 rounded-full text-white">{titulo.division}</span>
              </div>
              <div className="p-5 flex items-center justify-between">
                <div>
                  <div className="text-xl font-black text-white">
                    {data?.luchador || 'Vacante'}
                  </div>
                  <div className="text-xs text-zinc-400 font-semibold mt-0.5">
                    {data?.luchador ? `Jugador: ${luchadorObj?.manager || data?.manager || 'Sin asignar'}` : 'Disponible en próximo evento'}
                  </div>
                </div>
                {data?.luchador && (
                  <div className="text-right bg-zinc-950 px-3 py-2 rounded-xl border border-zinc-800">
                    <div className="text-[9px] text-zinc-500 font-bold uppercase">Defensas</div>
                    <div className="text-lg font-black text-amber-400">{data.defensas || 0}</div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 2. VISTA RANKING
function VistaRanking({ luchas, luchadores }) {
  const [filtro, setFiltro] = useState('Todos');
  const [expandido, setExpandido] = useState(null);

  const tabla = luchadores
    .filter(l => filtro === 'Todos' || l.division === filtro)
    .map(l => {
      let pts = 0, w = 0, d = 0, finishers = 0;
      const historial = [];

      luchas.forEach(m => {
        const esGanador = m.ganador === l.nombre;
        const perdedorObj = (m.perdedores || []).find(p => p.nombre === l.nombre);

        if (esGanador) {
          w++;
          finishers += parseInt(m.finishersGanador || 0);
          if (m.esTitular) pts += 5;
          else if (m.tipo === '1 vs 1') pts += 3;
          else pts += 4;
          historial.push({ ...m, resultado: 'VICTORIA', misFinishers: m.finishersGanador || 0 });
        } else if (perdedorObj) {
          d++;
          pts += 1; // Derrota suma 1 punto por participación
          finishers += parseInt(perdedorObj.finishers || 0);
          historial.push({ ...m, resultado: 'DERROTA', misFinishers: perdedorObj.finishers || 0 });
        }
      });

      return { ...l, pts, w, d, pj: w + d, finishers, historial: historial.reverse() };
    })
    .sort((a, b) => b.pts - a.pts || b.w - a.w || b.finishers - a.finishers);

  return (
    <div className="bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-800 overflow-hidden">
      <div className="p-4 border-b border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <h2 className="text-lg font-black uppercase tracking-wide">📊 Ranking SWD</h2>
        <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800">
          {['Todos', 'Masculino', 'Femenino'].map(f => (
            <button key={f} onClick={() => setFiltro(f)} className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${filtro === f ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex text-[10px] font-bold text-zinc-500 bg-zinc-950/60 py-2.5 px-3 items-center uppercase">
        <div className="w-7 text-center">#</div>
        <div className="flex-1 pl-2">Luchador / Jugador</div>
        <div className="w-12 text-center">W-L</div>
        <div className="w-10 text-center">⚡</div>
        <div className="w-10 text-center text-red-400">PTS</div>
        <div className="w-5"></div>
      </div>

      <div className="divide-y divide-zinc-800/80">
        {tabla.length === 0 ? (
          <div className="text-center py-8 text-zinc-500 text-sm">No hay luchadores registrados en esta división.</div>
        ) : tabla.map((fila, i) => {
          const isOpen = expandido === fila.id;
          return (
            <div key={fila.id}>
              <div onClick={() => setExpandido(isOpen ? null : fila.id)} className="flex items-center py-3 px-3 cursor-pointer hover:bg-zinc-800/50 transition-colors">
                <div className={`w-7 text-center font-black ${i === 0 ? 'text-amber-400' : 'text-zinc-500'}`}>{i + 1}</div>
                <div className="flex-1 pl-2 min-w-0">
                  <div className="font-bold text-sm text-white truncate leading-tight">
                    {fila.nombre} {i === 0 && '👑'}
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate leading-tight">
                    {fila.manager} • <span className="text-zinc-500">{fila.division}</span>
                  </div>
                </div>
                <div className="w-12 text-center text-xs font-bold text-zinc-300">{fila.w}-{fila.d}</div>
                <div className="w-10 text-center text-xs font-bold text-amber-400">{fila.finishers}</div>
                <div className="w-10 text-center font-black text-base text-red-500">{fila.pts}</div>
                <div className="w-5 text-center text-[10px] text-zinc-500">{isOpen ? '🔽' : '▶️'}</div>
              </div>

              {isOpen && (
                <div className="bg-zinc-950/80 px-4 py-4 border-t border-zinc-800">
                  <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 text-center">Historial de Combates</div>
                  {fila.historial.length === 0 ? (
                    <p className="text-xs text-zinc-500 text-center italic">Sin luchas registradas.</p>
                  ) : (
                    <div className="space-y-2 max-w-md mx-auto">
                      {fila.historial.map((h, idx) => (
                        <div key={idx} className={`p-2.5 rounded-xl border text-xs flex justify-between items-center ${h.resultado === 'VICTORIA' ? 'bg-emerald-950/30 border-emerald-800/50' : 'bg-red-950/20 border-red-900/40'}`}>
                          <div>
                            <div className="text-[10px] text-zinc-400 font-bold uppercase">{h.evento} • {h.tipo} {h.esTitular ? '🏆' : ''}</div>
                            <div className="font-bold text-zinc-200 mt-0.5">
                              {h.resultado === 'VICTORIA' ? `Venció a ${(h.perdedores || []).map(p => p.nombre).join(', ')}` : `Cayó ante ${h.ganador}`}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded ${h.resultado === 'VICTORIA' ? 'bg-emerald-600/30 text-emerald-400' : 'bg-red-600/20 text-red-400'}`}>{h.resultado}</span>
                            <div className="text-[10px] text-amber-400 font-bold mt-1">⚡ {h.misFinishers} Fin.</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 3. VISTA RESULTADOS
function VistaResultados({ luchas }) {
  const ordenadas = [...luchas].sort((a, b) => new Date(b.fecha || 0) - new Date(a.fecha || 0));

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black uppercase text-center mb-4">🔥 Resultados de Shows</h2>
      {ordenadas.length === 0 ? (
        <div className="bg-zinc-900 rounded-2xl p-8 text-center text-zinc-500 border border-zinc-800">No hay luchas reportadas aún.</div>
      ) : ordenadas.map(m => (
        <div key={m.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 p-4 shadow-lg">
          <div className="flex justify-between items-center border-b border-zinc-800 pb-2 mb-3">
            <span className="text-xs font-black text-red-400 uppercase tracking-wider">{m.evento}</span>
            <span className="text-[10px] font-bold bg-zinc-800 text-zinc-300 px-2.5 py-0.5 rounded-full">{m.tipo} • Pinfall</span>
          </div>
          {m.esTitular && (
            <div className="mb-3 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-black text-center py-1 rounded-lg uppercase">
              🏆 {TITULOS_SWD.find(t => t.id === m.tituloId)?.nombre || 'Lucha Titular'}
            </div>
          )}
          <div className="space-y-2">
            <div className="flex justify-between items-center bg-emerald-950/30 border border-emerald-800/40 p-2.5 rounded-xl">
              <div className="font-black text-emerald-400 text-sm">🏆 {m.ganador}</div>
              <div className="text-xs font-bold text-amber-400">⚡ {m.finishersGanador} Finishers</div>
            </div>
            {(m.perdedores || []).map((p, i) => (
              <div key={i} className="flex justify-between items-center bg-zinc-950/60 border border-zinc-800/80 p-2.5 rounded-xl">
                <div className="font-semibold text-zinc-400 text-sm">❌ {p.nombre}</div>
                <div className="text-xs font-bold text-zinc-500">⚡ {p.finishers} Finishers</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// 4. VISTA REPORTAR LUCHA
function VistaReportar({ luchadores, campeones, setVista, setLuchaReciente }) {
  const [evento, setEvento] = useState('SWD Show #1');
  const [tipo, setTipo] = useState('1 vs 1');
  const [esTitular, setEsTitular] = useState(false);
  const [tituloId, setTituloId] = useState('mundial_m');
  const [ganador, setGanador] = useState('');
  const [finishersGanador, setFinishersGanador] = useState(1);
  const [perdedores, setPerdedores] = useState([{ nombre: '', finishers: 0 }]);

  const cambiarTipo = (nuevoTipo) => {
    setTipo(nuevoTipo);
    const numPerdedores = nuevoTipo === '1 vs 1' ? 1 : nuevoTipo === 'Triple Amenaza' ? 2 : 3;
    setPerdedores(Array.from({ length: numPerdedores }, () => ({ nombre: '', finishers: 0 })));
  };

  const actualizarPerdedor = (idx, campo, valor) => {
    const copia = [...perdedores];
    copia[idx][campo] = valor;
    setPerdedores(copia);
  };

  const guardarLucha = async (e) => {
    e.preventDefault();
    if (!ganador) return alert('Selecciona al ganador.');
    if (perdedores.some(p => !p.nombre)) return alert('Selecciona a todos los rivales.');
    if (perdedores.some(p => p.nombre === ganador)) return alert('El ganador no puede ser también perdedor.');

    const nuevaLucha = {
      evento,
      tipo,
      esTitular,
      tituloId: esTitular ? tituloId : null,
      ganador,
      finishersGanador: parseInt(finishersGanador),
      perdedores: perdedores.map(p => ({ nombre: p.nombre, finishers: parseInt(p.finishers) })),
      fecha: new Date().toISOString()
    };

    await addDoc(collection(db, 'luchas'), nuevaLucha);

    // Actualizar campeón automáticamente si fue lucha titular
    if (esTitular && tituloId) {
      const actual = campeones[tituloId];
      const luchadorObj = luchadores.find(l => l.nombre === ganador);
      const nuevasDefensas = actual?.luchador === ganador ? (actual.defensas || 0) + 1 : 0;
      await setDoc(doc(db, 'campeones', tituloId), {
        luchador: ganador,
        manager: luchadorObj?.manager || '',
        defensas: nuevasDefensas,
        actualizado: new Date().toISOString()
      });
    }

    setLuchaReciente(nuevaLucha);
    setVista('tarjeta');
  };

  return (
    <div className="max-w-xl mx-auto bg-zinc-900 rounded-2xl border border-zinc-800 p-6 shadow-2xl">
      <h2 className="text-xl font-black uppercase text-center mb-6">📝 Reportar Resultado</h2>
      <form onSubmit={guardarLucha} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Show / PLE</label>
            <input type="text" value={evento} onChange={e => setEvento(e.target.value)} className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white outline-none focus:border-red-500" required />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Estipulación</label>
            <select value={tipo} onChange={e => cambiarTipo(e.target.value)} className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white outline-none">
              <option value="1 vs 1">1 vs 1 (+3 pts)</option>
              <option value="Triple Amenaza">Triple Amenaza (+4 pts)</option>
              <option value="Fatal 4-Way">Fatal 4-Way (+4 pts)</option>
            </select>
          </div>
        </div>

        <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={esTitular} onChange={e => setEsTitular(e.target.checked)} className="w-4 h-4 accent-red-600" />
            <span className="text-sm font-bold text-amber-400">🏆 ¿Fue lucha por un Campeonato? (+5 pts)</span>
          </label>
          {esTitular && (
            <select value={tituloId} onChange={e => setTituloId(e.target.value)} className="w-full mt-3 p-2.5 bg-zinc-900 border border-zinc-700 rounded-lg text-xs font-bold text-white">
              {TITULOS_SWD.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </select>
          )}
        </div>

        {/* GANADOR */}
        <div className="bg-emerald-950/20 border border-emerald-800/50 p-4 rounded-xl space-y-3">
          <div className="text-xs font-black text-emerald-400 uppercase">🏆 Ganador (vía Pinfall)</div>
          <div className="flex gap-2">
            <select value={ganador} onChange={e => setGanador(e.target.value)} className="flex-1 p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg text-sm font-bold text-white" required>
              <option value="">Elegir Ganador...</option>
              {luchadores.map(l => <option key={l.id} value={l.nombre}>{l.nombre} ({l.manager})</option>)}
            </select>
            <div className="w-24">
              <select value={finishersGanador} onChange={e => setFinishersGanador(e.target.value)} className="w-full p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg text-sm font-bold text-amber-400 text-center">
                {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>⚡ {n}</option>)}
              </select>
            </div>
          </div>
          <p className="text-[10px] text-zinc-400">*Regla SWD: Mínimo 1 Finisher requerido para lograr el Pinfall.</p>
        </div>

        {/* PERDEDORES */}
        <div className="bg-zinc-950/60 border border-zinc-800 p-4 rounded-xl space-y-3">
          <div className="text-xs font-black text-zinc-400 uppercase">❌ Perdedor(es) (+1 pt participación)</div>
          {perdedores.map((p, idx) => (
            <div key={idx} className="flex gap-2">
              <select value={p.nombre} onChange={e => actualizarPerdedor(idx, 'nombre', e.target.value)} className="flex-1 p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-sm font-bold text-white" required>
                <option value="">Elegir Rival {idx + 1}...</option>
                {luchadores.map(l => <option key={l.id} value={l.nombre}>{l.nombre} ({l.manager})</option>)}
              </select>
              <div className="w-24">
                <select value={p.finishers} onChange={e => actualizarPerdedor(idx, 'finishers', e.target.value)} className="w-full p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-sm font-bold text-amber-400 text-center">
                  {[0,1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>⚡ {n}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>

        <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-black uppercase py-4 rounded-xl shadow-lg shadow-red-600/30 transition-all">
          Guardar y Generar Tarjeta
        </button>
      </form>
    </div>
  );
}

// 5. TARJETA WHATSAPP
function TarjetaLucha({ lucha, setVista }) {
  const ref = useRef(null);
  if (!lucha) return null;

  const compartir = async () => {
    const canvas = await html2canvas(ref.current, { backgroundColor: '#09090b', scale: 2 });
    canvas.toBlob(async (blob) => {
      const file = new File([blob], 'resultado_swd.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ title: `SWD: ${lucha.evento}`, files: [file] }); } catch {}
      } else {
        const link = document.createElement('a');
        link.download = 'resultado_swd.png';
        link.href = canvas.toDataURL();
        link.click();
      }
    });
  };

  return (
    <div className="flex flex-col items-center">
      <div ref={ref} className="w-full max-w-sm bg-gradient-to-b from-zinc-900 via-zinc-950 to-black text-white p-6 rounded-3xl border-2 border-red-600/60 shadow-2xl">
        <div className="text-center mb-4">
          <div className="text-[10px] font-black tracking-[0.25em] text-red-500 uppercase">SWD WRESTLING • WWE 2K26</div>
          <div className="text-lg font-black uppercase mt-1">{lucha.evento}</div>
          <div className="text-[10px] text-zinc-400 font-bold uppercase">{lucha.tipo} • Victoria vía Pinfall</div>
        </div>

        {lucha.esTitular && (
          <div className="bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-black text-center py-1.5 rounded-xl mb-4 uppercase">
            🏆 {TITULOS_SWD.find(t => t.id === lucha.tituloId)?.nombre}
          </div>
        )}

        <div className="bg-emerald-950/40 border border-emerald-500/40 p-4 rounded-2xl text-center mb-3">
          <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">GANADOR</div>
          <div className="text-2xl font-black text-white mt-1">{lucha.ganador}</div>
          <div className="text-xs font-bold text-amber-400 mt-1">⚡ {lucha.finishersGanador} Finishers</div>
        </div>

        <div className="space-y-1.5">
          {(lucha.perdedores || []).map((p, i) => (
            <div key={i} className="bg-zinc-900/90 border border-zinc-800 px-3 py-2 rounded-xl flex justify-between items-center text-xs">
              <span className="text-zinc-300 font-bold">❌ {p.nombre}</span>
              <span className="text-zinc-500 font-bold">⚡ {p.finishers} Fin.</span>
            </div>
          ))}
        </div>
      </div>

      <button onClick={compartir} className="mt-6 w-full max-w-sm bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl shadow-lg">
        Compartir en WhatsApp
      </button>
      <button onClick={() => setVista('ranking')} className="mt-3 text-zinc-400 text-sm hover:text-white">Volver al Ranking</button>
    </div>
  );
}

// 6. PANEL ADMIN + BOOKEO INTELIGENTE
function VistaAdmin({ luchas, luchadores, campeones }) {
  const [pass, setPass] = useState('');
  const [division, setDivision] = useState('Masculino');
  const [nombre, setNombre] = useState('');
  const [nombreCustom, setNombreCustom] = useState('');
  const [manager, setManager] = useState('');
  const [tituloSel, setTituloSel] = useState('mundial_m');
  const [campeonSel, setCampeonSel] = useState('');

  if (pass !== 'swd2026') {
    return (
      <div className="max-w-sm mx-auto mt-10 bg-zinc-900 p-8 rounded-2xl border border-zinc-800 text-center">
        <div className="text-3xl mb-3">🔒</div>
        <h2 className="text-lg font-black uppercase mb-2">Zona de Admins SWD</h2>
        <input type="password" placeholder="Contraseña" className="w-full p-3.5 bg-zinc-950 border border-zinc-800 rounded-xl text-center font-bold tracking-widest text-white outline-none focus:border-red-500" onChange={e => setPass(e.target.value)} />
      </div>
    );
  }

  // --- LÓGICA DE BOOKEO INTELIGENTE ---
  const generarBookeo = () => {
    const enfrentamientosPrevios = new Set();
    const historias = [];

    luchas.forEach(m => {
      (m.perdedores || []).forEach(p => {
        const par = [m.ganador, p.nombre].sort().join(' vs ');
        enfrentamientosPrevios.add(par);
        const totalFin = (parseInt(m.finishersGanador) || 0) + (parseInt(p.finishers) || 0);
        if (totalFin >= 5) {
          historias.push(`🔥 Revancha Extrema: ${m.ganador} vs ${p.nombre} (conectaron ${totalFin} Finishers en ${m.evento}). Ideal para Lucha Extrema.`);
        }
      });
    });

    const ineditos = [];
    ['Masculino', 'Femenino'].forEach(div => {
      const lista = luchadores.filter(l => l.division === div);
      for (let i = 0; i < lista.length; i++) {
        for (let j = i + 1; j < lista.length; j++) {
          const par = [lista[i].nombre, lista[j].nombre].sort().join(' vs ');
          if (!enfrentamientosPrevios.has(par) && ineditos.length < 6) {
            ineditos.push({ a: lista[i].nombre, b: lista[j].nombre, div });
          }
        }
      }
    });

    return { ineditos, historias: historias.slice(0, 4) };
  };

  const { ineditos, historias } = generarBookeo();

  const agregarLuchador = async (e) => {
    e.preventDefault();
    const nombreFinal = nombre === '__OTRO__' ? nombreCustom.trim() : nombre;
    if (!nombreFinal) return alert('Selecciona o escribe el nombre del luchador.');
    await addDoc(collection(db, 'luchadores'), { nombre: nombreFinal, manager: manager.trim(), division });
    setNombre(''); setNombreCustom(''); setManager('');
    alert(`✅ ${nombreFinal} inscrito en SWD.`);
  };

  const asignarCampeon = async (e) => {
    e.preventDefault();
    const lObj = luchadores.find(l => l.nombre === campeonSel);
    await setDoc(doc(db, 'campeones', tituloSel), {
      luchador: campeonSel,
      manager: lObj?.manager || '',
      defensas: 0,
      actualizado: new Date().toISOString()
    });
    alert('🏆 Campeón actualizado.');
  };

  const borrarLucha = async (id) => {
    if (window.confirm('¿Eliminar este reporte de lucha?')) {
      await deleteDoc(doc(db, 'luchas', id));
    }
  };

  return (
    <div className="space-y-6">
      {/* BOOKEO SUGERIDO */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-red-900/50">
        <h2 className="text-lg font-black uppercase text-red-400 mb-4">🎬 Bookeo Sugerido para Admins</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
            <h3 className="text-xs font-black uppercase text-zinc-400 mb-2">✨ Luchas Inéditas (Sin repetir)</h3>
            {ineditos.length === 0 ? <p className="text-xs text-zinc-500">Agrega más luchadores o ya se enfrentaron todos.</p> : (
              <ul className="space-y-1.5 text-xs">
                {ineditos.map((c, i) => (
                  <li key={i} className="bg-zinc-900 p-2 rounded-lg border border-zinc-800 flex justify-between">
                    <span className="font-bold text-white">{c.a} vs {c.b}</span>
                    <span className="text-[10px] text-zinc-500">{c.div}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
            <h3 className="text-xs font-black uppercase text-amber-400 mb-2">📖 Historias / Rivalidades Sugeridas</h3>
            {historias.length === 0 ? <p className="text-xs text-zinc-500">Reporta luchas con muchos Finishers para generar rivalidades automáticas.</p> : (
              <ul className="space-y-2 text-xs text-zinc-300">
                {historias.map((h, i) => <li key={i} className="bg-zinc-900 p-2 rounded-lg border border-zinc-800">{h}</li>)}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* INSCRIBIR LUCHADOR CON ROSTER WWE 2K26 */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
        <h2 className="text-lg font-black uppercase mb-4">➕ Inscribir Luchador al Roster</h2>
        <form onSubmit={agregarLuchador} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={division}
            onChange={e => { setDivision(e.target.value); setNombre(''); setNombreCustom(''); }}
            className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white"
          >
            <option value="Masculino">División Masculina</option>
            <option value="Femenino">División Femenina</option>
          </select>

          <select
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white"
            required
          >
            <option value="">Elegir Luchador (WWE 2K26)...</option>
            {ROSTER_WWE2K26[division].map(w => (
              <option key={w} value={w}>{w}</option>
            ))}
            <option value="__OTRO__">✏️ Otro / Luchador Creado (CAW)...</option>
          </select>

          <input
            type="text"
            placeholder="Jugador (Ej. Edgar)"
            value={manager}
            onChange={e => setManager(e.target.value)}
            className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white"
            required
          />

          {nombre === '__OTRO__' && (
            <input
              type="text"
              placeholder="Escribe el nombre del luchador o CAW..."
              value={nombreCustom}
              onChange={e => setNombreCustom(e.target.value)}
              className="sm:col-span-3 p-3 bg-zinc-950 border border-red-500/50 rounded-xl text-sm text-white"
              required
            />
          )}

          <button type="submit" className="sm:col-span-3 bg-red-600 hover:bg-red-700 font-bold py-3 rounded-xl text-sm uppercase">
            Agregar al Roster
          </button>
        </form>
      </div>

      {/* ASIGNAR CAMPEÓN MANUAL */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
        <h2 className="text-lg font-black uppercase mb-4">🏆 Asignar Campeón Manualmente</h2>
        <form onSubmit={asignarCampeon} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select value={tituloSel} onChange={e => setTituloSel(e.target.value)} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white">
            {TITULOS_SWD.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
          <select value={campeonSel} onChange={e => setCampeonSel(e.target.value)} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white">
            <option value="">Vacante</option>
            {luchadores.map(l => <option key={l.id} value={l.nombre}>{l.nombre} ({l.manager})</option>)}
          </select>
          <button type="submit" className="sm:col-span-2 bg-amber-600 hover:bg-amber-700 font-bold py-3 rounded-xl text-sm uppercase">Guardar Campeón</button>
        </form>
      </div>

      {/* ELIMINAR REGISTROS */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
        <h2 className="text-lg font-black uppercase mb-4">🗑️ Eliminar Luchas (Duplicados)</h2>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {[...luchas].reverse().map(m => (
            <div key={m.id} className="flex justify-between items-center bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs">
              <div>
                <div className="font-bold text-red-400">{m.evento} • {m.tipo}</div>
                <div className="text-white font-semibold">🏆 {m.ganador} vs {(m.perdedores || []).map(p => p.nombre).join(', ')}</div>
                <div className="text-[10px] text-zinc-500">{m.fecha ? new Date(m.fecha).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }) : ''}</div>
              </div>
              <button onClick={() => borrarLucha(m.id)} className="bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white font-bold px-3 py-1.5 rounded-lg">Eliminar</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
