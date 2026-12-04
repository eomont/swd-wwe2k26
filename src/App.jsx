import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, deleteDoc, doc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';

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

// TEMÁTICAS OFICIALES DE SHOWS SWD
const TEMATICAS_SHOW = [
  "RAW",
  "Smackdown",
  "Main Event",
  "Wrestlemania",
  "Royal Rumble",
  "Elimination Chamber",
  "Backlash",
  "Money in the Bank",
  "Summerslam",
  "Clash in SWD",
  "Crown Jewel",
  "Survivor Series",
  "Bad Blood",
  "Wrestlepalooza",
  "Hell in a Cell",
  "Halloween Havoc"
];

// ESTIPULACIONES DE LUCHA SWD
const ESTIPULACIONES_LUCHA = [
  "Normal Match",
  "Extreme Rules",
  "Falls count anywhere",
  "TLC",
  "Hell in a Cell",
  "Steel Cage",
  "Ladder",
  "Dumpster",
  "Brawl"
];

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

// CAMPEONATOS OFICIALES SWD + ESTILO METÁLICO SOBRIO + RUTAS DE CINTURÓN
const TITULOS_SWD = [
  {
    id: 'world_heavyweight',
    slug: 'world-heavyweight',
    archivoLargo: 'swd-world-heavyweight-championship',
    nombre: 'SWD World Heavyweight Championship',
    division: 'Masculino',
    color: 'from-amber-950 via-yellow-950/80 to-zinc-900 border-b border-amber-700/40',
    badgeClass: 'bg-zinc-950/70 text-amber-200/90 border border-amber-700/30',
    defensasClass: 'text-amber-300'
  },
  {
    id: 'womens_world',
    slug: 'womens-world',
    archivoLargo: 'swd-womens-world-championship',
    nombre: "SWD Women's World Championship",
    division: 'Femenino',
    color: 'from-amber-950 via-yellow-950/80 to-zinc-900 border-b border-amber-700/40',
    badgeClass: 'bg-zinc-950/70 text-amber-200/90 border border-amber-700/30',
    defensasClass: 'text-amber-300'
  },
  {
    id: 'intercontinental',
    slug: 'intercontinental',
    archivoLargo: 'swd-intercontinental-championship',
    nombre: 'SWD Intercontinental Championship',
    division: 'Abierto',
    color: 'from-zinc-700/90 via-zinc-800 to-zinc-900 border-b border-zinc-500/30',
    badgeClass: 'bg-zinc-950/70 text-zinc-200 border border-zinc-600/40',
    defensasClass: 'text-zinc-200'
  },
  {
    id: 'united_states',
    slug: 'united-states',
    archivoLargo: 'swd-united-states-championship',
    nombre: 'SWD United States Championship',
    division: 'Abierto',
    color: 'from-zinc-700/90 via-zinc-800 to-zinc-900 border-b border-zinc-500/30',
    badgeClass: 'bg-zinc-950/70 text-zinc-200 border border-zinc-600/40',
    defensasClass: 'text-zinc-200'
  },
  {
    id: 'tag_team',
    slug: 'tag-team',
    archivoLargo: 'swd-tag-team-championship',
    nombre: 'SWD Tag Team Championship',
    division: 'Parejas',
    color: 'from-red-950 via-stone-900 to-zinc-900 border-b border-red-800/40',
    badgeClass: 'bg-zinc-950/70 text-red-200/90 border border-red-800/40',
    defensasClass: 'text-red-300'
  }
];

function obtenerTitulosElegibles(div = 'Masculino', tipoLucha = '1 vs 1') {
  const esParejas2v2 = tipoLucha === 'Tag Team 2vs2';
  if (div === 'Femenino') {
    return TITULOS_SWD.filter(t =>
      t.id === 'womens_world' || (esParejas2v2 && t.id === 'tag_team')
    );
  }
  return TITULOS_SWD.filter(t => t.id !== 'womens_world');
}

function CinturonCampeonato({ tituloId, className = 'h-14 w-24' }) {
  const [candidatoIdx, setCandidatoIdx] = useState(0);
  const [sinImagen, setSinImagen] = useState(false);

  const tituloObj = TITULOS_SWD.find(t => t.id === tituloId);

  const candidatosSrc = React.useMemo(() => {
    if (!tituloObj) return [];
    const bases = [tituloObj.slug, tituloObj.archivoLargo].filter(Boolean);
    const exts = ['jpeg', 'jpg', 'png', 'webp'];
    const lista = [];
    bases.forEach(base => {
      exts.forEach(ext => {
        lista.push(`/belts/${base}.${ext}`);
      });
    });
    return lista;
  }, [tituloObj]);

  useEffect(() => {
    setCandidatoIdx(0);
    setSinImagen(false);
  }, [tituloId]);

  if (!tituloObj || sinImagen || candidatoIdx >= candidatosSrc.length) {
    return (
      <div className={`${className} rounded-xl bg-zinc-950/90 border border-zinc-800 flex items-center justify-center text-lg select-none`}>
        🏆
      </div>
    );
  }

  return (
    <img
      src={candidatosSrc[candidatoIdx]}
      alt={tituloObj.nombre}
      onError={() => {
        if (candidatoIdx + 1 < candidatosSrc.length) {
          setCandidatoIdx(candidatoIdx + 1);
        } else {
          setSinImagen(true);
        }
      }}
      className={`${className} object-contain rounded-xl bg-black/80 border border-zinc-700/60 p-1 select-none`}
    />
  );
}

function LogoLigaSWD({ className = 'h-32 sm:h-40 w-auto mx-auto' }) {
  const [extIdx, setExtIdx] = useState(0);
  const [oculto, setOculto] = useState(false);
  const extensiones = ['png', 'jpg', 'jpeg', 'webp'];

  if (oculto) return null;

  return (
    <img
      src={`/swd-logo.${extensiones[extIdx]}`}
      alt="SWD Wrestling 2K26"
      onError={() => {
        if (extIdx + 1 < extensiones.length) {
          setExtIdx(extIdx + 1);
        } else {
          setOculto(true);
        }
      }}
      className={`${className} object-contain select-none drop-shadow-[0_10px_25px_rgba(220,38,38,0.45)]`}
    />
  );
}

const crearSlug = (nombre = '') =>
  nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

function obtenerRutasRender(nombre = '') {
  const slug = crearSlug(nombre);
  if (!slug) return [];
  return ['png', 'jpg', 'jpeg', 'webp'].map(ext => `/renders/${slug}.${ext}`);
}

function RenderLuchador({ nombre, className = 'w-24 h-24' }) {
  const [extIdx, setExtIdx] = useState(0);
  const [sinFoto, setSinFoto] = useState(false);

  const candidatos = React.useMemo(() => obtenerRutasRender(nombre), [nombre]);

  useEffect(() => {
    setExtIdx(0);
    setSinFoto(false);
  }, [nombre]);

  const iniciales = (nombre || 'SW')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('');

  if (sinFoto || extIdx >= candidatos.length) {
    return (
      <div className={`${className} rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-950 border border-zinc-700/80 flex items-center justify-center font-black text-xl text-red-400 shadow-inner select-none`}>
        {iniciales}
      </div>
    );
  }

  return (
    <img
      src={candidatos[extIdx]}
      alt={nombre}
      onError={() => {
        if (extIdx + 1 < candidatos.length) {
          setExtIdx(extIdx + 1);
        } else {
          setSinFoto(true);
        }
      }}
      className={`${className} object-cover object-top rounded-2xl bg-zinc-950 border border-zinc-700/80 shadow-md`}
    />
  );
}

function normalizarUrl(url = '') {
  const limpio = url.trim();
  if (!limpio) return '';
  if (/^https?:\/\//i.test(limpio)) return limpio;
  return `https://${limpio}`;
}

function calcularDiasCampeonato(fechaInicioIso) {
  if (!fechaInicioIso) return 0;
  const inicio = new Date(fechaInicioIso).getTime();
  if (Number.isNaN(inicio)) return 0;
  const diffMs = Date.now() - inicio;
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

function calcularEstadisticasLuchadores(luchas, luchadores) {
  return luchadores.map(l => {
    let pts = 0, w = 0, d = 0, finishers = 0;
    const historial = [];

    luchas.forEach(m => {
      const ganadores = m.ganadores && m.ganadores.length > 0 ? m.ganadores : (m.ganador ? [m.ganador] : []);
      const esGanador = ganadores.includes(l.nombre);
      const perdedorObj = (m.perdedores || []).find(p => p.nombre === l.nombre);

      if (esGanador) {
        w++;
        const finGanador = m.finishersPorGanador && m.finishersPorGanador[l.nombre] !== undefined
          ? parseInt(m.finishersPorGanador[l.nombre] || 0)
          : parseInt(m.finishersGanador || 0);
        finishers += finGanador;

        if (m.tipo === '1 vs 1') pts += 3;
        else pts += 4;

        historial.push({
          ...m,
          ganadoresLista: ganadores,
          resultado: 'VICTORIA',
          misFinishers: finGanador
        });
      } else if (perdedorObj) {
        d++;
        pts += 1;
        finishers += parseInt(perdedorObj.finishers || 0);
        historial.push({
          ...m,
          ganadoresLista: ganadores,
          resultado: 'DERROTA',
          misFinishers: perdedorObj.finishers || 0
        });
      }
    });

    let racha = 0;
    for (let i = historial.length - 1; i >= 0; i--) {
      const res = historial[i].resultado;
      if (i === historial.length - 1) {
        racha = res === 'VICTORIA' ? 1 : -1;
      } else {
        if (res === 'VICTORIA' && racha > 0) racha++;
        else if (res === 'DERROTA' && racha < 0) racha--;
        else break;
      }
    }

    const pj = w + d;
    const promFinishers = pj > 0 ? finishers / pj : 0;

    return { ...l, pts, w, d, pj, finishers, promFinishers, racha, historial: historial.reverse() };
  });
}

function detectarDivisionDeLucha(item, luchadores) {
  const mapaDivision = new Map(luchadores.map(l => [l.nombre, l.division]));
  const participantes = item.participantes || [];
  for (const p of participantes) {
    const div = mapaDivision.get(p);
    if (div === 'Femenino') return 'Femenino';
    if (div === 'Masculino') return 'Masculino';
  }
  return 'Masculino';
}

function ordenarLuchasConMultiplesAlFinal(lista, luchadores) {
  return [...lista].sort((a, b) => {
    const cantA = (a.participantes || []).length;
    const cantB = (b.participantes || []).length;
    const esMultipleA = cantA > 2 ? 1 : 0;
    const esMultipleB = cantB > 2 ? 1 : 0;
    if (esMultipleA !== esMultipleB) return esMultipleA - esMultipleB;

    const divA = detectarDivisionDeLucha(a, luchadores);
    const divB = detectarDivisionDeLucha(b, luchadores);
    if (divA !== divB) return divA === 'Masculino' ? -1 : 1;

    return new Date(a.creado || 0) - new Date(b.creado || 0);
  });
}

function calcularSiguienteNumeroTematica(tematica, showsExistentes = []) {
  const limpiaTematica = (tematica || 'RAW').trim();
  const prefijo = `SWD ${limpiaTematica} #`.toLowerCase();
  let maxNum = 0;

  showsExistentes.forEach(s => {
    const nombreShow = (s.nombre || '').trim();
    const matchDirecto = nombreShow.toLowerCase().match(new RegExp(`^swd\\s+${limpiaTematica.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*#(\\d+)$`, 'i'));
    if (matchDirecto) {
      const n = parseInt(matchDirecto[1], 10);
      if (!Number.isNaN(n) && n > maxNum) maxNum = n;
    } else if (s.tematica && s.tematica.toLowerCase() === limpiaTematica.toLowerCase()) {
      const n = parseInt(s.numeroTematica || 0, 10);
      if (!Number.isNaN(n) && n > maxNum) maxNum = n;
    } else if (nombreShow.toLowerCase().startsWith(prefijo)) {
      const rest = parseInt(nombreShow.slice(prefijo.length), 10);
      if (!Number.isNaN(rest) && rest > maxNum) maxNum = rest;
    }
  });

  return maxNum + 1;
}

function obtenerEstipulacionConPrioridadNormal(indice, semilla = 0) {
  const alternativas = ESTIPULACIONES_LUCHA.filter(e => e !== "Normal Match");
  const hash = Math.abs((indice * 7 + semilla * 13 + 3) % 10);
  // 70% de prioridad para "Normal Match" (0..6) y 30% de mix (7..9)
  if (hash < 7) return "Normal Match";
  return alternativas[(indice + semilla) % alternativas.length];
}

function cargarImagenSegura(rutas = []) {
  return new Promise((resolve) => {
    let idx = 0;
    const probarSiguiente = () => {
      if (idx >= rutas.length) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => {
        idx++;
        probarSiguiente();
      };
      img.src = rutas[idx];
    };
    probarSiguiente();
  });
}

function dibujarImagenCover(ctx, img, x, y, w, h, radius = 24) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    offsetY = y;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

async function generarCanvasTemplateLucha({ item, showObj, buscarManager }) {
  const width = 1920;
  const height = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const tematica = showObj?.tematica || '';
  const slugTematica = crearSlug(tematica);
  const esSmackdown =
    tematica.toLowerCase().includes('smackdown') ||
    (item.evento || '').toLowerCase().includes('smackdown');
  const esRaw =
    tematica.toLowerCase().includes('raw') ||
    (item.evento || '').toLowerCase().includes('raw');

  const rutasTemplate = [
    ...(slugTematica ? [`/templates/${slugTematica}.jpg`, `/templates/${slugTematica}.png`, `/templates/${slugTematica}.webp`] : []),
    ...(esSmackdown ? ['/templates/smackdown.jpg', '/templates/smackdown.png'] : []),
    ...(esRaw ? ['/templates/raw.jpg', '/templates/raw.png'] : []),
    '/templates/default.jpg',
    '/templates/default.png'
  ];

  const bgTemplate = await cargarImagenSegura(rutasTemplate);

  if (bgTemplate) {
    ctx.drawImage(bgTemplate, 0, 0, width, height);
  } else {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (esSmackdown) {
      grad.addColorStop(0, '#07142b');
      grad.addColorStop(0.5, '#0b2554');
      grad.addColorStop(1, '#050811');
    } else {
      grad.addColorStop(0, '#290707');
      grad.addColorStop(0.5, '#590d0d');
      grad.addColorStop(1, '#09090b');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Franja inferior de respaldo si no hay imagen de template cargada
    ctx.fillStyle = 'rgba(15, 18, 26, 0.9)';
    ctx.fillRect(0, height - 150, width, 150);
  }

  const participantes = item.participantes || [];
  const estipulacionTexto = item.estipulacion || 'Normal Match';

  const dibujarLuchadorLateral = async (nombreLuchador, lado) => {
    if (!nombreLuchador) return;
    const esIzq = lado === 'izq';
    const renderW = 340;
    const renderH = 380;
    const renderY = 235;
    const renderX = esIzq ? 130 : width - 130 - renderW;

    const imgRender = await cargarImagenSegura(obtenerRutasRender(nombreLuchador));

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;

    if (imgRender) {
      dibujarImagenCover(ctx, imgRender, renderX, renderY, renderW, renderH, 28);
    } else {
      ctx.fillStyle = 'rgba(20, 20, 25, 0.92)';
      ctx.beginPath();
      ctx.roundRect(renderX, renderY, renderW, renderH, 28);
      ctx.fill();

      ctx.fillStyle = '#f87171';
      ctx.font = '900 96px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const ini = nombreLuchador.split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toUpperCase();
      ctx.fillText(ini, renderX + renderW / 2, renderY + renderH / 2);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(renderX, renderY, renderW, renderH, 28);
    ctx.stroke();
    ctx.restore();

    // Nombre del luchador (resaltado) y jugador (visible debajo, más sobrio)
    const textoCentroX = renderX + renderW / 2;
    const nombreY = renderY + renderH + 56;
    const jugadorY = nombreY + 46;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px sans-serif';
    ctx.fillText(nombreLuchador, textoCentroX, nombreY, renderW + 140);

    const managerTexto = buscarManager(nombreLuchador);
    ctx.fillStyle = 'rgba(228, 228, 231, 0.85)';
    ctx.font = '600 24px sans-serif';
    ctx.fillText(`Jugador: ${managerTexto}`, textoCentroX, jugadorY, renderW + 140);
    ctx.restore();
  };

  if (participantes.length === 2) {
    await dibujarLuchadorLateral(participantes[0], 'izq');
    await dibujarLuchadorLateral(participantes[1], 'der');
  } else if (participantes.length >= 3) {
    // Izquierda: primer luchador; Derecha: segundo y tercero apilados sin tapar el VS central
    await dibujarLuchadorLateral(participantes[0], 'izq');

    const extraX = width - 410;
    const extraW = 280;
    const extraH = 210;
    const extraY1 = 195;
    const extraY2 = 450;

    for (let idx = 1; idx < Math.min(participantes.length, 3); idx++) {
      const pName = participantes[idx];
      const yBox = idx === 1 ? extraY1 : extraY2;
      const imgP = await cargarImagenSegura(obtenerRutasRender(pName));

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
      ctx.shadowBlur = 18;
      if (imgP) {
        dibujarImagenCover(ctx, imgP, extraX, yBox, extraW, extraH, 22);
      } else {
        ctx.fillStyle = 'rgba(24, 24, 27, 0.92)';
        ctx.beginPath();
        ctx.roundRect(extraX, yBox, extraW, extraH, 22);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(extraX, yBox, extraW, extraH, 22);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 28px sans-serif';
      ctx.fillText(pName, extraX + extraW / 2, yBox + extraH + 28, extraW + 90);

      ctx.fillStyle = 'rgba(228, 228, 231, 0.85)';
      ctx.font = '600 18px sans-serif';
      ctx.fillText(`Jugador: ${buscarManager(pName)}`, extraX + extraW / 2, yBox + extraH + 54, extraW + 90);
      ctx.restore();
    }
  }

  // Espacio inferior del template: únicamente el tipo de estipulación centrado
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px sans-serif';
  ctx.fillText(estipulacionTexto, width / 2, height - 76, 900);
  ctx.restore();

  return canvas;
}

function MatchCardIndividual({ item, buscarManager, cardRef = null }) {
  const participantes = item.participantes || [];
  const tituloObj = TITULOS_SWD.find(t => t.id === item.tituloId);
  const estipulacionTexto = item.estipulacion || 'Normal Match';

  return (
    <div
      ref={cardRef}
      className="w-full bg-gradient-to-b from-zinc-900 via-zinc-950 to-black rounded-2xl border border-zinc-800 p-4 shadow-xl flex flex-col justify-between"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-2.5 mb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <LogoLigaSWD className="h-7 w-auto flex-shrink-0" />
          <span className="text-xs font-black text-red-400 uppercase tracking-wider leading-snug truncate">
            {item.evento || 'SWD Show'}
          </span>
        </div>
        <span className="text-[10px] font-black bg-zinc-800 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full uppercase tracking-wider flex-shrink-0">
          {estipulacionTexto}
        </span>
      </div>

      {item.esTitular && (
        <div className="mb-3.5 bg-zinc-950/95 border border-amber-500/40 px-3 py-2 rounded-xl flex items-center justify-center gap-2.5">
          <CinturonCampeonato tituloId={item.tituloId} className="w-14 h-9 flex-shrink-0" />
          <span className="text-amber-300 text-[10px] font-black uppercase tracking-wide leading-snug text-center">
            🏆 Lucha Titular • {tituloObj?.nombre || 'Campeonato'}
          </span>
        </div>
      )}

      {participantes.length === 2 ? (
        <div className="grid grid-cols-1 sm:grid-cols-11 gap-2.5 items-stretch">
          <div className="sm:col-span-5 flex items-center gap-3 bg-zinc-950/90 p-3 rounded-xl border border-zinc-800/90">
            <RenderLuchador nombre={participantes[0]} className="w-16 h-16 flex-shrink-0" />
            <div className="min-w-0 flex-1 text-left">
              <div className="text-sm font-black text-white leading-snug break-words">
                {participantes[0]}
              </div>
              <div className="text-[11px] font-medium text-zinc-400 leading-snug break-words mt-0.5">
                Jugador: <span className="text-zinc-300">{buscarManager(participantes[0])}</span>
              </div>
            </div>
          </div>

          <div className="sm:col-span-1 flex items-center justify-center font-black text-xs tracking-widest text-zinc-400 uppercase py-0.5">
            VS
          </div>

          <div className="sm:col-span-5 flex items-center gap-3 bg-zinc-950/90 p-3 rounded-xl border border-zinc-800/90">
            <RenderLuchador nombre={participantes[1]} className="w-16 h-16 flex-shrink-0" />
            <div className="min-w-0 flex-1 text-left">
              <div className="text-sm font-black text-white leading-snug break-words">
                {participantes[1]}
              </div>
              <div className="text-[11px] font-medium text-zinc-400 leading-snug break-words mt-0.5">
                Jugador: <span className="text-zinc-300">{buscarManager(participantes[1])}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-stretch">
          {participantes.map((nombreLuchador, pIdx) => {
            const esTerceroCentrado = participantes.length === 3 && pIdx === 2;
            return (
              <div
                key={pIdx}
                className={`flex items-center gap-3 bg-zinc-950/90 p-3 rounded-xl border border-zinc-800/90 ${
                  esTerceroCentrado ? 'sm:col-span-2 sm:w-1/2 sm:mx-auto' : ''
                }`}
              >
                <RenderLuchador nombre={nombreLuchador} className="w-16 h-16 flex-shrink-0" />
                <div className="min-w-0 flex-1 text-left">
                  <div className="text-sm font-black text-white leading-snug break-words">
                    {nombreLuchador}
                  </div>
                  <div className="text-[11px] font-medium text-zinc-400 leading-snug break-words mt-0.5">
                    Jugador: <span className="text-zinc-300">{buscarManager(nombreLuchador)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [vista, setVista] = useState('campeones');
  const [luchas, setLuchas] = useState([]);
  const [luchadores, setLuchadores] = useState([]);
  const [campeones, setCampeones] = useState({});
  const [cartelera, setCartelera] = useState([]);
  const [shows, setShows] = useState([]);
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
    const unsubCartelera = onSnapshot(collection(db, 'cartelera'), (snap) => {
      setCartelera(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubShows = onSnapshot(collection(db, 'shows'), (snap) => {
      const lista = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      lista.sort((a, b) => new Date(b.creado || 0) - new Date(a.creado || 0));
      setShows(lista);
    });
    return () => { unsubLuchas(); unsubLuchadores(); unsubCampeones(); unsubCartelera(); unsubShows(); };
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 pb-12">
      <header className="bg-gradient-to-b from-red-950 via-zinc-900 to-zinc-950 border-b border-red-900/40 shadow-2xl pb-6 pt-6 px-4 mb-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-4 flex flex-col items-center">
            <LogoLigaSWD className="h-32 sm:h-40 w-auto mx-auto" />
            <span className="mt-2 inline-block bg-red-600/20 px-4 py-1 rounded-full text-red-400 text-[10px] font-black tracking-[0.25em] border border-red-500/30 uppercase">
              LIGA OFICIAL
            </span>
          </div>

          <nav className="flex flex-wrap justify-center gap-1.5 bg-zinc-900/90 p-2 rounded-2xl mx-auto max-w-4xl border border-zinc-800">
            <button onClick={() => setVista('campeones')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'campeones' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>🏆 Títulos</button>
            <button onClick={() => setVista('roster')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'roster' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>👥 Roster</button>
            <button onClick={() => setVista('ranking')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'ranking' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>📊 Ranking</button>
            <button onClick={() => setVista('cartelera')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'cartelera' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>📋 Cartelera</button>
            <button onClick={() => setVista('resultados')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'resultados' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>🔥 Resultados</button>
            <button onClick={() => setVista('reportar')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'reportar' || vista === 'tarjeta' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>📝 Reportar</button>
            <button onClick={() => setVista('admin')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all flex-grow ${vista === 'admin' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>⚙️ Admin</button>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-3 md:px-4">
        {vista === 'campeones' && <VistaCampeones campeones={campeones} luchadores={luchadores} />}
        {vista === 'roster' && <VistaRoster luchas={luchas} luchadores={luchadores} />}
        {vista === 'ranking' && <VistaRanking luchas={luchas} luchadores={luchadores} />}
        {vista === 'cartelera' && <VistaCartelera cartelera={cartelera} luchadores={luchadores} shows={shows} />}
        {vista === 'resultados' && <VistaResultados luchas={luchas} shows={shows} />}
        {vista === 'reportar' && <VistaReportar luchadores={luchadores} campeones={campeones} cartelera={cartelera} shows={shows} setVista={setVista} setLuchaReciente={setLuchaReciente} />}
        {vista === 'tarjeta' && <TarjetaLucha lucha={luchaReciente} setVista={setVista} />}
        {vista === 'admin' && <VistaAdmin luchas={luchas} luchadores={luchadores} campeones={campeones} cartelera={cartelera} shows={shows} />}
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
          const defensas = data?.defensas || 0;
          const diasCampeonato = calcularDiasCampeonato(data?.inicioReinado || data?.actualizado);

          return (
            <div key={titulo.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden shadow-xl flex flex-col justify-between">
              <div>
                <div className={`bg-gradient-to-r ${titulo.color} px-4 py-2.5 flex justify-between items-center gap-2`}>
                  <span className="font-black text-xs uppercase tracking-wider text-zinc-100 drop-shadow leading-snug text-left">
                    {titulo.nombre}
                  </span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0 ${titulo.badgeClass}`}>
                    {titulo.division}
                  </span>
                </div>

                <div className="p-4 flex items-center justify-start gap-3">
                  <CinturonCampeonato tituloId={titulo.id} className="w-20 h-14 flex-shrink-0" />
                  {data?.luchador ? (
                    <>
                      <RenderLuchador nombre={data.luchador} className="w-14 h-14 flex-shrink-0" />
                      <div className="min-w-0 flex-1 text-left">
                        <div className="text-base font-black text-white leading-snug break-words">
                          {data.luchador}
                        </div>
                        <div className="text-xs text-zinc-400 font-semibold leading-snug break-words mt-0.5">
                          Jugador: <span className="text-zinc-200">{luchadorObj?.manager || data?.manager || 'Sin asignar'}</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="min-w-0 flex-1 text-left">
                      <div className="text-base font-black text-zinc-200 leading-snug">Vacante</div>
                      <div className="text-xs text-zinc-400 font-semibold leading-snug mt-0.5">
                        Disponible en próximo evento
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {data?.luchador && (
                <div className="px-4 py-2.5 bg-zinc-950/80 border-t border-zinc-800/90 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-zinc-300">
                  <span>Defensas: <strong className={titulo.defensasClass}>{defensas}</strong></span>
                  <span>Días de campeonato: <strong className={titulo.defensasClass}>{diasCampeonato}</strong></span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 1B. VISTA CARTELERA
function VistaCartelera({ cartelera, luchadores, shows }) {
  const singleMatchRefs = useRef({});
  const [compartiendoTodos, setCompartiendoTodos] = useState(false);
  const [generandoId, setGenerandoId] = useState(null);

  const showActivo =
    shows.find(s => s.reportesHabilitados !== false) ||
    shows[0] ||
    null;

  const carteleraFiltrada = showActivo
    ? cartelera.filter(item => item.evento === showActivo.nombre)
    : cartelera;

  const listaBase = carteleraFiltrada.length > 0 ? carteleraFiltrada : cartelera;

  const luchasMasculinas = ordenarLuchasConMultiplesAlFinal(
    listaBase.filter(item => detectarDivisionDeLucha(item, luchadores) === 'Masculino'),
    luchadores
  );

  const luchasFemeninas = ordenarLuchasConMultiplesAlFinal(
    listaBase.filter(item => detectarDivisionDeLucha(item, luchadores) === 'Femenino'),
    luchadores
  );

  const listaCartelera = [...luchasMasculinas, ...luchasFemeninas];
  const tituloShowMostrar = showActivo?.nombre || listaCartelera[0]?.evento || 'SWD Show';

  const buscarManager = (nombreLuchador) =>
    luchadores.find(l => l.nombre === nombreLuchador)?.manager || 'Sin asignar';

  const canvasABlob = (canvas) =>
    new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
    });

  const crearImagenDeLucha = async (item, idx) => {
    const clave = item.id || idx;
    setGenerandoId(clave);
    try {
      const canvas = await generarCanvasTemplateLucha({
        item,
        showObj: showActivo,
        buscarManager
      });
      if (!canvas) return;
      const blob = await canvasABlob(canvas);
      if (!blob) return;
      const nombreArchivo = `lucha_swd_${idx + 1}.png`;
      const file = new File([blob], nombreArchivo, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ title: nombreArchivo, files: [file] });
          return;
        } catch {}
      }
      const link = document.createElement('a');
      link.download = nombreArchivo;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
    } finally {
      setGenerandoId(null);
    }
  };

  const compartirTodosLosMatches = async () => {
    if (listaCartelera.length === 0) return;
    setCompartiendoTodos(true);
    try {
      const archivosGenerados = [];

      for (let i = 0; i < listaCartelera.length; i++) {
        const item = listaCartelera[i];
        const canvas = await generarCanvasTemplateLucha({
          item,
          showObj: showActivo,
          buscarManager
        });
        if (!canvas) continue;
        const blob = await canvasABlob(canvas);
        if (!blob) continue;

        const nombreArchivo = `match_${i + 1}_${tituloShowMostrar.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.png`;
        archivosGenerados.push({
          file: new File([blob], nombreArchivo, { type: 'image/png' }),
          dataUrl: canvas.toDataURL('image/png', 1.0),
          nombreArchivo
        });
      }

      if (archivosGenerados.length === 0) return;

      const filesSolo = archivosGenerados.map(a => a.file);
      if (navigator.canShare && navigator.canShare({ files: filesSolo })) {
        try {
          await navigator.share({
            title: `Matches - ${tituloShowMostrar}`,
            files: filesSolo
          });
          return;
        } catch {}
      }

      for (const itemArchivo of archivosGenerados) {
        const link = document.createElement('a');
        link.download = itemArchivo.nombreArchivo;
        link.href = itemArchivo.dataUrl;
        link.click();
        await new Promise(resolve => setTimeout(resolve, 250));
      }
    } finally {
      setCompartiendoTodos(false);
    }
  };

  const renderBloqueCarteleraWeb = (tituloBloque, badgeEstilo, listaBloque, baseIndice = 0) => {
    if (listaBloque.length === 0) return null;
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
          <h3 className="text-sm font-black uppercase tracking-wider text-white">{tituloBloque}</h3>
          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${badgeEstilo}`}>
            {listaBloque.length} {listaBloque.length === 1 ? 'Lucha' : 'Luchas'}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {listaBloque.map((item, idx) => {
            const clave = item.id || `${baseIndice}-${idx}`;
            return (
              <div key={clave} className="flex flex-col gap-2.5 w-full">
                <MatchCardIndividual
                  item={item}
                  buscarManager={buscarManager}
                  cardRef={(el) => { singleMatchRefs.current[clave] = el; }}
                />
                <button
                  type="button"
                  onClick={() => crearImagenDeLucha(item, baseIndice + idx)}
                  disabled={generandoId === clave || compartiendoTodos}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 disabled:opacity-60 text-white font-bold py-2.5 px-4 rounded-xl border border-zinc-700 text-xs uppercase tracking-wider transition-all"
                >
                  {generandoId === clave ? 'Generando imagen...' : 'Crear imagen'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-b from-zinc-900 via-zinc-950 to-black rounded-3xl border border-red-900/50 p-5 sm:p-6 shadow-2xl space-y-6">
        <div className="text-center border-b border-zinc-800 pb-4 flex flex-col items-center">
          <LogoLigaSWD className="h-20 w-auto mx-auto mb-1" />
          <h2 className="text-xl font-black uppercase tracking-tight text-white leading-snug">📋 Cartelera Oficial</h2>
          <span className="mt-1.5 text-xs font-black text-red-400 uppercase tracking-wider leading-snug">
            {tituloShowMostrar}
          </span>
        </div>

        {listaCartelera.length === 0 ? (
          <div className="py-10 text-center text-zinc-400 text-sm">
            Aún no hay luchas programadas en la cartelera. Los admins pueden agregarlas desde la pestaña <span className="text-white font-bold">⚙️ Admin</span>.
          </div>
        ) : (
          <div className="space-y-6">
            {renderBloqueCarteleraWeb(
              'Luchas Masculinas',
              'bg-red-600/20 text-red-400 border border-red-500/30',
              luchasMasculinas,
              0
            )}
            {renderBloqueCarteleraWeb(
              'Luchas Femeninas',
              'bg-amber-500/20 text-amber-300 border border-amber-500/30',
              luchasFemeninas,
              luchasMasculinas.length
            )}
          </div>
        )}
      </div>

      {listaCartelera.length > 0 && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={compartirTodosLosMatches}
            disabled={compartiendoTodos}
            className="w-full max-w-sm bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-black py-4 px-6 rounded-2xl shadow-lg transition-all"
          >
            {compartiendoTodos ? 'Generando todos los matches...' : 'Compartir todos los matches'}
          </button>
        </div>
      )}
    </div>
  );
}

// 1C. VISTA ROSTER ACTUAL
function VistaRoster({ luchas, luchadores }) {
  const stats = calcularEstadisticasLuchadores(luchas, luchadores);

  const ordenarAlfabetico = (div) =>
    stats
      .filter(l => l.division === div)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));

  const masculino = ordenarAlfabetico('Masculino');
  const femenino = ordenarAlfabetico('Femenino');

  const renderBloqueDivision = (titulo, lista, badgeColor) => (
    <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden shadow-xl">
      <div className="px-4 py-3 bg-zinc-950/90 border-b border-zinc-800 flex justify-between items-center">
        <h3 className="text-sm font-black uppercase tracking-wider text-white text-left">{titulo}</h3>
        <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${badgeColor}`}>
          {lista.length} {lista.length === 1 ? 'Luchador' : 'Luchadores'}
        </span>
      </div>

      {lista.length === 0 ? (
        <div className="p-6 text-center text-xs text-zinc-500">
          No hay luchadores asignados en esta división actualmente.
        </div>
      ) : (
        <div className="divide-y divide-zinc-800/80">
          {lista.map(l => (
            <div key={l.id} className="p-3.5 flex items-center justify-between gap-3 hover:bg-zinc-800/40 transition-colors">
              <div className="flex items-center justify-start gap-3 min-w-0 flex-1">
                <RenderLuchador nombre={l.nombre} className="w-12 h-12 flex-shrink-0" />
                <div className="min-w-0 flex-1 text-left">
                  <div className="font-black text-sm text-white truncate leading-tight">
                    {l.nombre}
                  </div>
                  <div className="text-xs text-red-400 font-semibold truncate leading-tight mt-0.5">
                    Jugador: <span className="text-zinc-200">{l.manager || 'Sin asignar'}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0 text-right">
                <div className="hidden sm:block">
                  <div className="text-[9px] text-zinc-500 font-bold uppercase">Récord</div>
                  <div className="text-xs font-bold text-zinc-300">{l.w}-{l.d}</div>
                </div>
                <div className="bg-zinc-950 px-2.5 py-1.5 rounded-xl border border-zinc-800 min-w-[44px] text-center">
                  <div className="text-[9px] text-zinc-500 font-bold uppercase">PTS</div>
                  <div className="text-sm font-black text-red-500 leading-none">{l.pts}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-black uppercase tracking-wider text-zinc-100">👥 Roster Actual SWD</h2>
        <p className="text-xs text-zinc-400 mt-1">Ordenado alfabéticamente por luchador asignado a cada jugador</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        {renderBloqueDivision('Roster Masculino', masculino, 'bg-red-600/20 text-red-400 border border-red-500/30')}
        {renderBloqueDivision('Roster Femenino', femenino, 'bg-amber-500/20 text-amber-300 border border-amber-500/30')}
      </div>
    </div>
  );
}

// 2. VISTA RANKING
function VistaRanking({ luchas, luchadores }) {
  const [expandido, setExpandido] = useState(null);

  const stats = calcularEstadisticasLuchadores(luchas, luchadores);

  const ordenarDivision = (div) =>
    stats
      .filter(l => l.division === div)
      .sort((a, b) => b.pts - a.pts || b.w - a.w || b.finishers - a.finishers);

  const rankingMasculino = ordenarDivision('Masculino');
  const rankingFemenino = ordenarDivision('Femenino');

  const renderTablaDivision = (titulo, badgeTexto, badgeEstilo, tabla) => (
    <div className="bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-800 overflow-hidden">
      <div className="p-4 border-b border-zinc-800 bg-zinc-950/70 flex items-center justify-between gap-2">
        <h3 className="text-base font-black uppercase tracking-wide text-white text-left">{titulo}</h3>
        <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full flex-shrink-0 ${badgeEstilo}`}>
          {badgeTexto}
        </span>
      </div>

      <div className="flex text-[10px] font-bold text-zinc-500 bg-zinc-950/60 py-2.5 px-3 items-center uppercase">
        <div className="w-7 text-center flex-shrink-0">#</div>
        <div className="flex-1 pl-2 text-left">Luchador / Jugador</div>
        <div className="w-12 text-center flex-shrink-0">W-L</div>
        <div className="w-10 text-center flex-shrink-0">⚡</div>
        <div className="w-10 text-center text-red-400 flex-shrink-0">PTS</div>
        <div className="w-5 flex-shrink-0"></div>
      </div>

      <div className="divide-y divide-zinc-800/80">
        {tabla.length === 0 ? (
          <div className="text-center py-8 text-zinc-500 text-sm">No hay luchadores registrados en esta división.</div>
        ) : tabla.map((fila, i) => {
          const isOpen = expandido === fila.id;
          return (
            <div key={fila.id}>
              <div onClick={() => setExpandido(isOpen ? null : fila.id)} className="flex items-center py-3 px-3 cursor-pointer hover:bg-zinc-800/50 transition-colors">
                <div className={`w-7 text-center font-black flex-shrink-0 ${i === 0 ? 'text-amber-400' : 'text-zinc-500'}`}>{i + 1}</div>
                <div className="flex-1 pl-2 flex items-center justify-start gap-2.5 min-w-0">
                  <RenderLuchador nombre={fila.nombre} className="w-10 h-10 flex-shrink-0" />
                  <div className="min-w-0 flex-1 text-left">
                    <div className="font-bold text-sm text-white truncate leading-tight">
                      {fila.nombre} {i === 0 && '👑'}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate leading-tight mt-0.5">
                      {fila.manager}
                    </div>
                  </div>
                </div>
                <div className="w-12 text-center text-xs font-bold text-zinc-300 flex-shrink-0">{fila.w}-{fila.d}</div>
                <div className="w-10 text-center text-xs font-bold text-amber-400 flex-shrink-0">{fila.finishers}</div>
                <div className="w-10 text-center font-black text-base text-red-500 flex-shrink-0">{fila.pts}</div>
                <div className="w-5 text-center text-[10px] text-zinc-500 flex-shrink-0">{isOpen ? '🔽' : '▶️'}</div>
              </div>

              {isOpen && (
                <div className="bg-zinc-950/80 px-4 py-4 border-t border-zinc-800">
                  <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 text-center">Historial de Combates</div>
                  {fila.historial.length === 0 ? (
                    <p className="text-xs text-zinc-500 text-center italic">Sin luchas registradas.</p>
                  ) : (
                    <div className="space-y-2 max-w-md mx-auto">
                      {fila.historial.map((h, idx) => {
                        const tituloH = TITULOS_SWD.find(t => t.id === h.tituloId);
                        return (
                          <div key={idx} className={`p-2.5 rounded-xl border text-xs flex justify-between items-center gap-2 ${h.resultado === 'VICTORIA' ? 'bg-emerald-950/30 border-emerald-800/50' : 'bg-red-950/20 border-red-900/40'}`}>
                            <div className="text-left min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-400 font-bold uppercase">
                                <span>{h.evento} • {h.tipo}</span>
                                {h.esTitular && (
                                  <span className="inline-flex items-center gap-1 text-amber-300">
                                    <CinturonCampeonato tituloId={h.tituloId} className="w-7 h-4" />
                                    • Titular: {tituloH?.nombre}
                                  </span>
                                )}
                              </div>
                              <div className="font-bold text-zinc-200 mt-0.5 break-words">
                                {h.resultado === 'VICTORIA'
                                  ? `Venció a ${(h.perdedores || []).map(p => p.nombre).join(', ')}`
                                  : `Cayó ante ${(h.ganadoresLista || [h.ganador]).join(' y ')}`}
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded ${h.resultado === 'VICTORIA' ? 'bg-emerald-600/30 text-emerald-400' : 'bg-red-600/20 text-red-400'}`}>{h.resultado}</span>
                              <div className="text-[10px] text-amber-400 font-bold mt-1">⚡ {h.misFinishers} Fin.</div>
                            </div>
                          </div>
                        );
                      })}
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

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-black uppercase tracking-wider text-zinc-100">📊 Ranking SWD</h2>
        <p className="text-xs text-zinc-400 mt-1">Clasificación dividida por división masculina y femenina</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {renderTablaDivision(
          'Ranking Masculino',
          `${rankingMasculino.length} Luchadores`,
          'bg-red-600/20 text-red-400 border border-red-500/30',
          rankingMasculino
        )}
        {renderTablaDivision(
          'Ranking Femenino',
          `${rankingFemenino.length} Luchadoras`,
          'bg-amber-500/20 text-amber-300 border border-amber-500/30',
          rankingFemenino
        )}
      </div>
    </div>
  );
}

// 3. VISTA RESULTADOS
function VistaResultados({ luchas, shows }) {
  const ordenShows = new Map();
  shows.forEach((s, idx) => {
    ordenShows.set(s.nombre, idx);
  });

  const ordenadas = [...luchas].sort((a, b) => {
    const idxA = ordenShows.has(a.evento) ? ordenShows.get(a.evento) : 9999;
    const idxB = ordenShows.has(b.evento) ? ordenShows.get(b.evento) : 9999;
    if (idxA !== idxB) return idxA - idxB;
    return new Date(b.fecha || 0) - new Date(a.fecha || 0);
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black uppercase text-center mb-4">🔥 Resultados</h2>
      {ordenadas.length === 0 ? (
        <div className="bg-zinc-900 rounded-2xl p-8 text-center text-zinc-500 border border-zinc-800">No hay luchas reportadas aún.</div>
      ) : ordenadas.map(m => {
        const tituloObj = TITULOS_SWD.find(t => t.id === m.tituloId);
        const ganadores = m.ganadores && m.ganadores.length > 0 ? m.ganadores : (m.ganador ? [m.ganador] : []);
        const linkMatch = normalizarUrl(m.linkLucha || '');

        return (
          <div key={m.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 p-4 shadow-lg">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-zinc-800 pb-2 mb-3">
              <span className="text-xs font-black text-red-400 uppercase tracking-wider">{m.evento}</span>
              <div className="flex items-center gap-2">
                {linkMatch && (
                  <a
                    href={linkMatch}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full transition-colors"
                  >
                    Ver match
                  </a>
                )}
                <span className="text-[10px] font-bold bg-zinc-800 text-zinc-300 px-2.5 py-0.5 rounded-full">
                  {m.estipulacion || m.tipo} • Pinfall
                </span>
              </div>
            </div>
            {m.esTitular && (
              <div className="mb-3 bg-zinc-950/90 border border-amber-500/30 px-3 py-1.5 rounded-xl flex items-center justify-center gap-2.5">
                <CinturonCampeonato tituloId={m.tituloId} className="w-14 h-9 flex-shrink-0" />
                <span className="text-amber-400 text-[11px] font-black uppercase">
                  🏆 Lucha Titular • {tituloObj?.nombre || 'Campeonato'}
                </span>
              </div>
            )}
            <div className="space-y-2">
              {ganadores.map((gNombre, gIdx) => {
                const finG = m.finishersPorGanador && m.finishersPorGanador[gNombre] !== undefined
                  ? m.finishersPorGanador[gNombre]
                  : m.finishersGanador;
                return (
                  <div key={gIdx} className="flex justify-between items-center bg-emerald-950/30 border border-emerald-800/40 p-2.5 rounded-xl">
                    <div className="flex items-center gap-2.5">
                      <RenderLuchador nombre={gNombre} className="w-10 h-10 flex-shrink-0" />
                      <div className="font-black text-emerald-400 text-sm text-left">🏆 {gNombre}</div>
                    </div>
                    <div className="text-xs font-bold text-amber-400">⚡ {finG} Finishers</div>
                  </div>
                );
              })}
              {(m.perdedores || []).map((p, i) => (
                <div key={i} className="flex justify-between items-center bg-zinc-950/60 border border-zinc-800/80 p-2.5 rounded-xl">
                  <div className="flex items-center gap-2.5">
                    <RenderLuchador nombre={p.nombre} className="w-10 h-10 flex-shrink-0" />
                    <div className="font-semibold text-zinc-400 text-sm text-left">❌ {p.nombre}</div>
                  </div>
                  <div className="text-xs font-bold text-zinc-500">⚡ {p.finishers} Finishers</div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 4. VISTA REPORTAR LUCHA
function VistaReportar({ luchadores, campeones, cartelera, shows, setVista, setLuchaReciente }) {
  const showsHabilitados = shows.filter(s => s.reportesHabilitados !== false);

  const [divisionSel, setDivisionSel] = useState('Masculino');
  const [luchaIdSel, setLuchaIdSel] = useState('');
  const [ganadorUnico, setGanadorUnico] = useState('');
  const [finishersPorParticipante, setFinishersPorParticipante] = useState({});
  const [linkLucha, setLinkLucha] = useState('');

  const showDestino = showsHabilitados[0] || shows[0] || null;

  const luchasDisponiblesDivision = React.useMemo(() => {
    const base = showDestino
      ? cartelera.filter(item => item.evento === showDestino.nombre)
      : cartelera;
    const fuente = base.length > 0 ? base : cartelera;

    return fuente
      .filter(item => detectarDivisionDeLucha(item, luchadores) === divisionSel)
      .sort((a, b) => new Date(a.creado || 0) - new Date(b.creado || 0));
  }, [cartelera, showDestino, divisionSel, luchadores]);

  const luchaElegida = luchasDisponiblesDivision.find(l => l.id === luchaIdSel) || null;
  const participantesLucha = luchaElegida?.participantes || [];
  const esTagTeam = luchaElegida?.tipo === 'Tag Team 2vs2';

  useEffect(() => {
    if (luchasDisponiblesDivision.length > 0) {
      const sigueExistiendo = luchasDisponiblesDivision.some(l => l.id === luchaIdSel);
      if (!sigueExistiendo) {
        setLuchaIdSel(luchasDisponiblesDivision[0].id);
      }
    } else {
      setLuchaIdSel('');
    }
  }, [luchasDisponiblesDivision, luchaIdSel]);

  useEffect(() => {
    if (!luchaElegida) {
      setGanadorUnico('');
      setFinishersPorParticipante({});
      return;
    }
    const parts = luchaElegida.participantes || [];
    setGanadorUnico(parts[0] || '');
    const inicialFin = {};
    parts.forEach((p, idx) => {
      inicialFin[p] = idx === 0 ? 1 : 0;
    });
    setFinishersPorParticipante(inicialFin);
  }, [luchaElegida]);

  const actualizarFinishersParticipante = (nombrePart, valor) => {
    setFinishersPorParticipante(prev => ({
      ...prev,
      [nombrePart]: parseInt(valor || 0)
    }));
  };

  const guardarLucha = async (e) => {
    e.preventDefault();
    if (!showDestino) return alert('No hay un show habilitado para reportar resultados.');
    if (!luchaElegida) return alert('Selecciona una lucha programada de la lista.');
    if (!ganadorUnico) return alert('Selecciona al luchador ganador.');

    const listaGanadores = esTagTeam
      ? participantesLucha.slice(0, 2)
      : [ganadorUnico];

    const listaPerdedores = participantesLucha
      .filter(p => !listaGanadores.includes(p))
      .map(p => ({
        nombre: p,
        finishers: parseInt(finishersPorParticipante[p] ?? 0)
      }));

    const finishersPorGanador = {};
    listaGanadores.forEach(gNombre => {
      finishersPorGanador[gNombre] = parseInt(finishersPorParticipante[gNombre] ?? 1);
    });

    const ahoraIso = new Date().toISOString();
    const esTitularLucha = Boolean(luchaElegida.esTitular);
    const tituloLuchaId = esTitularLucha ? luchaElegida.tituloId : null;

    const nuevaLucha = {
      evento: luchaElegida.evento || showDestino.nombre,
      tipo: luchaElegida.tipo || '1 vs 1',
      estipulacion: luchaElegida.estipulacion || 'Normal Match',
      division: divisionSel,
      esTitular: esTitularLucha,
      tituloId: tituloLuchaId,
      linkLucha: linkLucha.trim(),
      ganador: listaGanadores[0],
      ganadores: listaGanadores,
      finishersGanador: parseInt(finishersPorGanador[listaGanadores[0]] ?? 1),
      finishersPorGanador,
      perdedores: listaPerdedores,
      fecha: ahoraIso
    };

    await addDoc(collection(db, 'luchas'), nuevaLucha);

    if (esTitularLucha && tituloLuchaId) {
      const actual = campeones[tituloLuchaId];
      const campeonPrincipal = listaGanadores.join(' y ');
      const mismoCampeon = actual?.luchador === campeonPrincipal;
      const luchadorObj = luchadores.find(l => l.nombre === listaGanadores[0]);
      const nuevasDefensas = mismoCampeon ? (actual.defensas || 0) + 1 : 0;
      const inicioReinado = mismoCampeon ? (actual?.inicioReinado || actual?.actualizado || ahoraIso) : ahoraIso;

      await setDoc(doc(db, 'campeones', tituloLuchaId), {
        luchador: campeonPrincipal,
        manager: luchadorObj?.manager || '',
        defensas: nuevasDefensas,
        inicioReinado,
        actualizado: ahoraIso
      });
    }

    setLuchaReciente(nuevaLucha);
    setVista('tarjeta');
  };

  if (showsHabilitados.length === 0) {
    return (
      <div className="max-w-xl mx-auto bg-zinc-900 rounded-2xl border border-zinc-800 p-8 text-center shadow-2xl space-y-2">
        <div className="text-3xl">🛑</div>
        <h2 className="text-lg font-black uppercase text-white">Reportes Cerrados</h2>
        <p className="text-xs text-zinc-400">
          Actualmente no hay ningún show creado y habilitado para reportar resultados. Un administrador debe crear o habilitar un show en <span className="text-white font-bold">⚙️ Admin</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto bg-zinc-900 rounded-2xl border border-zinc-800 p-6 shadow-2xl">
      <h2 className="text-xl font-black uppercase text-center mb-1">📝 Reportar Resultado</h2>
      {showDestino && (
        <p className="text-xs text-red-400 font-bold uppercase text-center mb-6">{showDestino.nombre}</p>
      )}

      <form onSubmit={guardarLucha} className="space-y-5">
        <div>
          <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
            1. División
          </label>
          <select
            value={divisionSel}
            onChange={e => setDivisionSel(e.target.value)}
            className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white outline-none focus:border-red-500"
          >
            <option value="Masculino">Masculina</option>
            <option value="Femenino">Femenina</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
            2. Lucha a reportar
          </label>
          <select
            value={luchaIdSel}
            onChange={e => setLuchaIdSel(e.target.value)}
            className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white outline-none focus:border-red-500"
            required
          >
            {luchasDisponiblesDivision.length === 0 ? (
              <option value="">No hay luchas programadas en esta división</option>
            ) : (
              luchasDisponiblesDivision.map(item => (
                <option key={item.id} value={item.id}>
                  {(item.participantes || []).join(' vs ')} ({item.estipulacion || 'Normal Match'})
                </option>
              ))
            )}
          </select>
        </div>

        {luchaElegida && (
          <div>
            <label className="block text-[10px] font-bold text-emerald-400 uppercase mb-1">
              3. Luchador ganador
            </label>
            {esTagTeam ? (
              <div className="p-3 bg-emerald-950/30 border border-emerald-800/50 rounded-xl text-xs font-bold text-emerald-300">
                Equipo 1 ganador: {participantesLucha.slice(0, 2).join(' y ')}
              </div>
            ) : (
              <select
                value={ganadorUnico}
                onChange={e => setGanadorUnico(e.target.value)}
                className="w-full p-3 bg-zinc-950 border border-emerald-700/50 rounded-xl text-sm font-bold text-white outline-none focus:border-emerald-500"
                required
              >
                {participantesLucha.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            )}
          </div>
        )}

        {luchaElegida && participantesLucha.length > 0 && (
          <div className="bg-zinc-950/80 border border-zinc-800 p-4 rounded-xl space-y-3">
            <div className="text-xs font-black text-amber-400 uppercase">
              4. Finishers realizados por cada luchador
            </div>
            {participantesLucha.map(partNombre => {
              const esGanadorActual = esTagTeam
                ? participantesLucha.slice(0, 2).includes(partNombre)
                : partNombre === ganadorUnico;

              return (
                <div
                  key={partNombre}
                  className="flex flex-wrap items-center justify-between gap-2 bg-zinc-900 p-2.5 rounded-xl border border-zinc-800"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <RenderLuchador nombre={partNombre} className="w-10 h-10 flex-shrink-0" />
                    <div className="text-left min-w-0">
                      <div className="text-xs font-black text-white truncate">{partNombre}</div>
                      <div className={`text-[10px] font-bold ${esGanadorActual ? 'text-emerald-400' : 'text-zinc-400'}`}>
                        {esGanadorActual ? 'Ganador' : 'Rival'}
                      </div>
                    </div>
                  </div>

                  <select
                    value={finishersPorParticipante[partNombre] ?? 0}
                    onChange={e => actualizarFinishersParticipante(partNombre, e.target.value)}
                    className="p-2 bg-zinc-950 border border-amber-500/40 rounded-lg text-xs font-bold text-amber-400"
                  >
                    {[0,1,2,3,4,5,6,7,8,9,10].map(n => (
                      <option key={n} value={n}>⚡ {n} {n === 1 ? 'Finisher' : 'Finishers'}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        )}

        <div>
          <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
            5. Link para ver la lucha (Opcional • YouTube, Twitch, etc.)
          </label>
          <input
            type="url"
            placeholder="https://youtube.com/... o https://twitch.tv/..."
            value={linkLucha}
            onChange={e => setLinkLucha(e.target.value)}
            className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white outline-none focus:border-red-500"
          />
        </div>

        <button
          type="submit"
          disabled={!luchaElegida}
          className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-black uppercase py-4 rounded-xl shadow-lg shadow-red-600/30 transition-all"
        >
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

  const tituloObj = TITULOS_SWD.find(t => t.id === lucha.tituloId);
  const ganadores = lucha.ganadores && lucha.ganadores.length > 0 ? lucha.ganadores : (lucha.ganador ? [lucha.ganador] : []);

  const compartir = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '900 40px sans-serif';
    ctx.fillText(lucha.evento || 'SWD Show', canvas.width / 2, 90);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 28px sans-serif';
    ctx.fillText(lucha.estipulacion || lucha.tipo || 'Normal Match', canvas.width / 2, 140);

    ctx.fillStyle = '#34d399';
    ctx.font = '900 34px sans-serif';
    ctx.fillText(`GANADOR: ${ganadores.join(' y ')}`, canvas.width / 2, 240);

    let yCursor = 340;
    (lucha.perdedores || []).forEach(p => {
      ctx.fillStyle = '#e4e4e7';
      ctx.font = '700 26px sans-serif';
      ctx.fillText(`Rival: ${p.nombre} • ${p.finishers} Finishers`, canvas.width / 2, yCursor);
      yCursor += 55;
    });

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], 'resultado_swd.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ title: `SWD: ${lucha.evento}`, files: [file] }); } catch {}
      } else {
        const link = document.createElement('a');
        link.download = 'resultado_swd.png';
        link.href = canvas.toDataURL('image/png', 1.0);
        link.click();
      }
    }, 'image/png', 1.0);
  };

  return (
    <div className="flex flex-col items-center">
      <div ref={ref} className="w-full max-w-sm bg-gradient-to-b from-zinc-900 via-zinc-950 to-black text-white p-6 rounded-3xl border-2 border-red-600/60 shadow-2xl">
        <div className="text-center mb-4 flex flex-col items-center">
          <LogoLigaSWD className="h-14 w-auto mx-auto mb-1" />
          <div className="text-lg font-black uppercase mt-1 leading-snug">{lucha.evento}</div>
          <div className="text-[10px] text-zinc-400 font-bold uppercase">
            {lucha.estipulacion || lucha.tipo} • Victoria vía Pinfall
          </div>
        </div>

        {lucha.esTitular && (
          <div className="bg-zinc-950/90 border border-amber-500/40 px-3 py-2 rounded-xl mb-4 flex flex-col items-center gap-1.5">
            <CinturonCampeonato tituloId={lucha.tituloId} className="w-24 h-12" />
            <span className="text-amber-300 text-[10px] font-black text-center uppercase leading-snug">
              🏆 Lucha Titular • {tituloObj?.nombre}
            </span>
          </div>
        )}

        <div className="bg-emerald-950/40 border border-emerald-500/40 p-4 rounded-2xl space-y-3 mb-3">
          <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest text-center">
            {ganadores.length > 1 ? 'GANADORES' : 'GANADOR'}
          </div>
          {ganadores.map((gNombre, gIdx) => {
            const finG = lucha.finishersPorGanador && lucha.finishersPorGanador[gNombre] !== undefined
              ? lucha.finishersPorGanador[gNombre]
              : lucha.finishersGanador;
            return (
              <div key={gIdx} className="flex flex-col items-center text-center border-t first:border-t-0 border-emerald-800/30 pt-2 first:pt-0">
                <RenderLuchador nombre={gNombre} className="w-16 h-16 mb-1.5" />
                <div className="text-xl font-black text-white leading-snug">{gNombre}</div>
                <div className="text-xs font-bold text-amber-400 mt-0.5">⚡ {finG} Finishers</div>
              </div>
            );
          })}
        </div>

        <div className="space-y-1.5">
          {(lucha.perdedores || []).map((p, i) => (
            <div key={i} className="bg-zinc-900/90 border border-zinc-800 px-3 py-2 rounded-xl flex justify-between items-center text-xs">
              <div className="flex items-center gap-2">
                <RenderLuchador nombre={p.nombre} className="w-8 h-8" />
                <span className="text-zinc-300 font-bold leading-snug">❌ {p.nombre}</span>
              </div>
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

// 6. PANEL ADMIN
function VistaAdmin({ luchas, luchadores, campeones, cartelera, shows }) {
  const [pass, setPass] = useState('');
  const formCarteleraRef = useRef(null);

  // 1.- Crear Show y control de reportes (con Temática y consecutivo sin repetir)
  const [tematicaShow, setTematicaShow] = useState('RAW');
  const numeroConsecutivoCalc = calcularSiguienteNumeroTematica(tematicaShow, shows);
  const [nombreShow, setNombreShow] = useState(`SWD RAW #${numeroConsecutivoCalc}`);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [reportesActivosNuevo, setReportesActivosNuevo] = useState(true);
  const [avisoShowRepetido, setAvisoShowRepetido] = useState(false);

  useEffect(() => {
    const sigNum = calcularSiguienteNumeroTematica(tematicaShow, shows);
    setNombreShow(`SWD ${tematicaShow} #${sigNum}`);
    setAvisoShowRepetido(false);
  }, [tematicaShow, shows]);

  const [editShowId, setEditShowId] = useState(null);
  const [editTematicaShow, setEditTematicaShow] = useState('RAW');
  const [editNombreShow, setEditNombreShow] = useState('');
  const [editFechaInicio, setEditFechaInicio] = useState('');
  const [editFechaFin, setEditFechaFin] = useState('');
  const [editReportesActivos, setEditReportesActivos] = useState(true);
  const [avisoEditRepetido, setAvisoEditRepetido] = useState(false);

  // 2.- Bookeo sugerido & 3.- Programar Cartelera
  const showMasReciente = shows.length > 0 ? shows[0].nombre : 'SWD RAW #1';
  const [eventoCartelera, setEventoCartelera] = useState(showMasReciente);
  const [tipoCartelera, setTipoCartelera] = useState('1 vs 1');
  const [estipulacionCartelera, setEstipulacionCartelera] = useState('Normal Match');
  const [titularCartelera, setTitularCartelera] = useState(false);
  const [tituloCartelera, setTituloCartelera] = useState('world_heavyweight');
  const [luchadorA, setLuchadorA] = useState('');
  const [luchadorB, setLuchadorB] = useState('');
  const [luchadorC, setLuchadorC] = useState('');
  const [luchadorD, setLuchadorD] = useState('');
  const [guardandoCartelera, setGuardandoCartelera] = useState(false);

  const [semillaPropuesta, setSemillaPropuesta] = useState(0);
  const [propuestasPersonalizadas, setPropuestasPersonalizadas] = useState([]);
  const [editandoPropuestaId, setEditandoPropuestaId] = useState(null);
  const [draftPropuesta, setDraftPropuesta] = useState(null);
  const [seleccionadasSugeridas, setSeleccionadasSugeridas] = useState({});

  useEffect(() => {
    if (shows.length > 0) {
      setEventoCartelera(shows[0].nombre);
    }
  }, [shows]);

  // 4.- Inscribir Luchador al roster
  const [division, setDivision] = useState('Masculino');
  const [nombre, setNombre] = useState('');
  const [nombreCustom, setNombreCustom] = useState('');
  const [manager, setManager] = useState('');

  // 5.- Cambiar Luchador
  const [jugadorCambioId, setJugadorCambioId] = useState('');
  const [nuevoLuchadorSel, setNuevoLuchadorSel] = useState('');
  const [nuevoLuchadorCustom, setNuevoLuchadorCustom] = useState('');
  const [avisoLuchadorAsignado, setAvisoLuchadorAsignado] = useState(false);

  // 6.- Eliminar Jugador
  const [jugadorEliminarId, setJugadorEliminarId] = useState('');

  // 7.- Asignar campeón
  const [tituloSel, setTituloSel] = useState('world_heavyweight');
  const [campeonSel, setCampeonSel] = useState('');

  const { propuestasMasculinasBase, propuestasFemeninasBase, historias } = React.useMemo(() => {
    const statsActuales = calcularEstadisticasLuchadores(luchas, luchadores);
    const statsPorNombre = new Map(statsActuales.map(s => [s.nombre, s]));

    const enfrentamientosPrevios = new Set();
    const historiasCalc = [];

    luchas.forEach(m => {
      const ganadores = m.ganadores && m.ganadores.length > 0 ? m.ganadores : (m.ganador ? [m.ganador] : []);
      ganadores.forEach(g => {
        (m.perdedores || []).forEach(p => {
          const par = [g, p.nombre].sort().join(' vs ');
          enfrentamientosPrevios.add(par);
          const finG = m.finishersPorGanador && m.finishersPorGanador[g] !== undefined
            ? parseInt(m.finishersPorGanador[g] || 0)
            : parseInt(m.finishersGanador || 0);
          const totalFin = finG + (parseInt(p.finishers) || 0);
          if (totalFin >= 5) {
            historiasCalc.push({
              texto: `🔥 Rivalidad intensa: ${g} vs ${p.nombre} (${totalFin} Finishers en ${m.evento}). Ideal para luchar por el SWD Intercontinental Championship o SWD United States Championship.`,
              tituloId: 'intercontinental'
            });
          }
        });
      });
    });

    const distanciaSimilitud = (aName, bName) => {
      const sa = statsPorNombre.get(aName);
      const sb = statsPorNombre.get(bName);
      if (!sa || !sb || luchas.length === 0) return 0;

      const diffPts = Math.abs((sa.pts || 0) - (sb.pts || 0)) * 2;
      const diffRacha = Math.abs((sa.racha || 0) - (sb.racha || 0)) * 2.5;
      const diffFinishers = Math.abs((sa.finishers || 0) - (sb.finishers || 0)) * 1.5;
      const ambosEnMalaRacha = (sa.racha <= -2 && sb.racha <= -2) ? -6 : 0;
      const ambosEnBuenaRacha = (sa.racha >= 2 && sb.racha >= 2) ? -4 : 0;

      return diffPts + diffRacha + diffFinishers + ambosEnMalaRacha + ambosEnBuenaRacha;
    };

    const construirLuchasPorDivision = (div) => {
      const baseLista = luchadores.filter(l => l.division === div && l.nombre && l.nombre !== 'Ninguno');
      if (baseLista.length === 0) return [];

      const ordenBase = luchas.length > 0
        ? [...baseLista].sort((a, b) => {
            const sa = statsPorNombre.get(a.nombre);
            const sb = statsPorNombre.get(b.nombre);
            return (sb?.pts || 0) - (sa?.pts || 0) || (sb?.finishers || 0) - (sa?.finishers || 0) || a.nombre.localeCompare(b.nombre, 'es');
          })
        : baseLista;

      const rotacion = ordenBase.length > 1 ? (semillaPropuesta % ordenBase.length) : 0;
      const lista = [
        ...ordenBase.slice(rotacion),
        ...ordenBase.slice(0, rotacion)
      ];

      const usados = new Set();
      const sugeridas = [];
      const tituloInicial = obtenerTitulosElegibles(div, '1 vs 1')[0]?.id || 'world_heavyweight';
      const esTotalImpar = lista.length % 2 === 1 && lista.length >= 3;

      if (esTotalImpar) {
        const ancla = lista[0].nombre;
        const candidatosTrio = lista
          .slice(1)
          .map(item => item.nombre)
          .sort((x, y) => distanciaSimilitud(ancla, x) - distanciaSimilitud(ancla, y));

        const trio = [ancla];
        for (const cand of candidatosTrio) {
          if (trio.length >= 3) break;
          const noRepetido = trio.every(t => !enfrentamientosPrevios.has([t, cand].sort().join(' vs ')));
          if (noRepetido) trio.push(cand);
        }
        for (const cand of candidatosTrio) {
          if (trio.length >= 3) break;
          if (!trio.includes(cand)) trio.push(cand);
        }

        if (trio.length === 3) {
          trio.forEach(n => usados.add(n));
          sugeridas.push({
            id: `${div}-triple-${semillaPropuesta}`,
            participantes: trio,
            div,
            tipo: 'Triple Amenaza',
            estipulacion: obtenerEstipulacionConPrioridadNormal(sugeridas.length, semillaPropuesta),
            esTitular: false,
            tituloId: tituloInicial
          });
        }
      }

      const disponibles = lista.filter(l => !usados.has(l.nombre)).map(l => l.nombre);
      for (let i = 0; i < disponibles.length; i++) {
        const a = disponibles[i];
        if (usados.has(a)) continue;

        const rivalesOrdenados = disponibles
          .filter(b => b !== a && !usados.has(b))
          .sort((b1, b2) => distanciaSimilitud(a, b1) - distanciaSimilitud(a, b2));

        const elegidoInedito = rivalesOrdenados.find(
          b => !enfrentamientosPrevios.has([a, b].sort().join(' vs '))
        );
        const rivalFinal = elegidoInedito || rivalesOrdenados[0];

        if (rivalFinal) {
          usados.add(a);
          usados.add(rivalFinal);
          sugeridas.push({
            id: `${div}-1v1-${sugeridas.length}-${semillaPropuesta}`,
            participantes: [a, rivalFinal],
            div,
            tipo: '1 vs 1',
            estipulacion: obtenerEstipulacionConPrioridadNormal(sugeridas.length, semillaPropuesta),
            esTitular: false,
            tituloId: tituloInicial
          });
        }
      }

      return sugeridas;
    };

    return {
      propuestasMasculinasBase: construirLuchasPorDivision('Masculino'),
      propuestasFemeninasBase: construirLuchasPorDivision('Femenino'),
      historias: historiasCalc.slice(0, 4)
    };
  }, [luchas, luchadores, semillaPropuesta]);

  useEffect(() => {
    const combinadas = [...propuestasMasculinasBase, ...propuestasFemeninasBase];
    setPropuestasPersonalizadas(combinadas);
    setEditandoPropuestaId(null);
    setDraftPropuesta(null);
    const seleccionInicial = {};
    combinadas.forEach(p => {
      seleccionInicial[p.id] = true;
    });
    setSeleccionadasSugeridas(seleccionInicial);
  }, [propuestasMasculinasBase, propuestasFemeninasBase]);

  if (pass !== 'swd2026') {
    return (
      <div className="max-w-sm mx-auto mt-10 bg-zinc-900 p-8 rounded-2xl border border-zinc-800 text-center">
        <div className="text-3xl mb-3">🔒</div>
        <h2 className="text-lg font-black uppercase mb-2">Zona de Admins SWD</h2>
        <input type="password" placeholder="Contraseña" className="w-full p-3.5 bg-zinc-950 border border-zinc-800 rounded-xl text-center font-bold tracking-widest text-white outline-none focus:border-red-500" onChange={e => setPass(e.target.value)} />
      </div>
    );
  }

  const generarNuevaPropuesta = () => {
    setSemillaPropuesta(prev => prev + 1);
  };

  const actualizarPropuestaEnLista = (id, actualizador) => {
    setPropuestasPersonalizadas(prev =>
      prev.map(item => {
        if (item.id !== id) return item;
        const siguiente = typeof actualizador === 'function' ? actualizador(item) : { ...item, ...actualizador };
        const elegibles = obtenerTitulosElegibles(siguiente.div, siguiente.tipo);
        const tituloValido = elegibles.some(t => t.id === siguiente.tituloId)
          ? siguiente.tituloId
          : (elegibles[0]?.id || 'world_heavyweight');
        return { ...siguiente, tituloId: tituloValido };
      })
    );
  };

  const iniciarEdicionPropuesta = (prop) => {
    setEditandoPropuestaId(prop.id);
    const partes = [...(prop.participantes || [])];
    if (prop.tipo === 'Triple Amenaza' && partes.length < 3) {
      partes.push('');
    }
    const elegibles = obtenerTitulosElegibles(prop.div, prop.tipo);
    const tituloValido = elegibles.some(t => t.id === prop.tituloId)
      ? prop.tituloId
      : (elegibles[0]?.id || 'world_heavyweight');

    setDraftPropuesta({
      ...prop,
      participantes: partes,
      estipulacion: prop.estipulacion || 'Normal Match',
      tituloId: tituloValido
    });
  };

  const guardarEdicionPropuesta = () => {
    if (!draftPropuesta) return;
    const limpiaParticipantes = (draftPropuesta.participantes || []).filter(Boolean);
    const requeridos = draftPropuesta.tipo === 'Triple Amenaza' ? 3 : 2;
    if (limpiaParticipantes.length < requeridos) {
      return alert(`Selecciona ${requeridos} luchadores para esta lucha.`);
    }
    if (new Set(limpiaParticipantes).size !== limpiaParticipantes.length) {
      return alert('No puedes repetir al mismo luchador en la misma lucha.');
    }

    setPropuestasPersonalizadas(prev =>
      prev.map(item =>
        item.id === draftPropuesta.id
          ? { ...draftPropuesta, participantes: limpiaParticipantes }
          : item
      )
    );
    setEditandoPropuestaId(null);
    setDraftPropuesta(null);
  };

  const cargarSugerenciaEnFormulario = (sug) => {
    const parts = sug.participantes || [];
    setEventoCartelera(showMasReciente);
    setTipoCartelera(sug.tipo || '1 vs 1');
    setEstipulacionCartelera(sug.estipulacion || 'Normal Match');
    setTitularCartelera(Boolean(sug.esTitular));
    setTituloCartelera(sug.tituloId || obtenerTitulosElegibles(sug.div, sug.tipo)[0]?.id || 'world_heavyweight');
    setLuchadorA(parts[0] || '');
    setLuchadorB(parts[1] || '');
    setLuchadorC(parts[2] || '');
    setLuchadorD(parts[3] || '');
    if (formCarteleraRef.current) {
      formCarteleraRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const toggleSeleccionSugerida = (id) => {
    setSeleccionadasSugeridas(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const publicarListaSugeridas = async (listaParaPublicar) => {
    if (!listaParaPublicar || listaParaPublicar.length === 0) {
      return alert('No hay luchas sugeridas para publicar.');
    }
    setGuardandoCartelera(true);
    try {
      const eventoDestino = eventoCartelera.trim() || showMasReciente;
      for (const sug of listaParaPublicar) {
        const parts = (sug.participantes || []).filter(Boolean);
        if (parts.length < 2) continue;
        const esTitularSug = Boolean(sug.esTitular);
        await addDoc(collection(db, 'cartelera'), {
          evento: eventoDestino,
          tipo: sug.tipo || (parts.length >= 3 ? 'Triple Amenaza' : '1 vs 1'),
          estipulacion: sug.estipulacion || 'Normal Match',
          esTitular: esTitularSug,
          tituloId: esTitularSug ? (sug.tituloId || obtenerTitulosElegibles(sug.div, sug.tipo)[0]?.id || null) : null,
          participantes: parts,
          creado: new Date().toISOString()
        });
      }
      alert(`📋 Se publicaron ${listaParaPublicar.length} luchas en la cartelera de ${eventoDestino}.`);
    } catch (err) {
      alert('❌ No se pudo publicar la cartelera. Revisa las reglas de "cartelera" en Firestore.');
    } finally {
      setGuardandoCartelera(false);
    }
  };

  const crearShow = async (e) => {
    e.preventDefault();
    const limpio = nombreShow.trim();
    if (!limpio) return;

    const yaExiste = shows.some(s => s.nombre.trim().toLowerCase() === limpio.toLowerCase());
    if (yaExiste) {
      setAvisoShowRepetido(true);
      return;
    }

    setAvisoShowRepetido(false);
    const numTem = calcularSiguienteNumeroTematica(tematicaShow, shows);
    await addDoc(collection(db, 'shows'), {
      nombre: limpio,
      tematica: tematicaShow,
      numeroTematica: numTem,
      fechaInicio: fechaInicio || null,
      fechaFin: fechaFin || null,
      reportesHabilitados: reportesActivosNuevo,
      creado: new Date().toISOString()
    });
    setFechaInicio('');
    setFechaFin('');
    setReportesActivosNuevo(true);
    alert(`✅ ${limpio} creado correctamente.`);
  };

  const iniciarEdicionShow = (showObj) => {
    setEditShowId(showObj.id);
    setEditTematicaShow(showObj.tematica || 'RAW');
    setEditNombreShow(showObj.nombre || '');
    setEditFechaInicio(showObj.fechaInicio || '');
    setEditFechaFin(showObj.fechaFin || '');
    setEditReportesActivos(showObj.reportesHabilitados !== false);
    setAvisoEditRepetido(false);
  };

  const guardarEdicionShow = async (e, showId) => {
    e.preventDefault();
    const limpio = editNombreShow.trim();
    if (!limpio) return;

    const yaExisteEnOtro = shows.some(
      s => s.id !== showId && s.nombre.trim().toLowerCase() === limpio.toLowerCase()
    );
    if (yaExisteEnOtro) {
      setAvisoEditRepetido(true);
      return;
    }

    setAvisoEditRepetido(false);
    await updateDoc(doc(db, 'shows', showId), {
      nombre: limpio,
      tematica: editTematicaShow,
      fechaInicio: editFechaInicio || null,
      fechaFin: editFechaFin || null,
      reportesHabilitados: editReportesActivos
    });
    setEditShowId(null);
    alert(`✏️ Show actualizado a "${limpio}".`);
  };

  const eliminarShow = async (showObj) => {
    if (window.confirm(`¿Eliminar "${showObj.nombre}"? Esta acción no borra luchas ya reportadas.`)) {
      if (editShowId === showObj.id) setEditShowId(null);
      await deleteDoc(doc(db, 'shows', showObj.id));
    }
  };

  const alternarReportesShow = async (showObj) => {
    const nuevoEstado = showObj.reportesHabilitados === false ? true : false;
    await updateDoc(doc(db, 'shows', showObj.id), {
      reportesHabilitados: nuevoEstado
    });
  };

  const jugadorSeleccionado = luchadores.find(l => l.id === jugadorCambioId);

  const manejarSeleccionNuevoLuchador = (val) => {
    setNuevoLuchadorSel(val);
    if (val && val !== '__OTRO__' && val !== '__NINGUNO__') {
      const yaAsignadoAOtro = luchadores.some(l => l.id !== jugadorCambioId && l.nombre === val);
      setAvisoLuchadorAsignado(yaAsignadoAOtro);
    } else {
      setAvisoLuchadorAsignado(false);
    }
  };

  const guardarCambioLuchador = async (e) => {
    e.preventDefault();
    if (!jugadorCambioId) return alert('Selecciona a un jugador.');

    let nombreAsignado = '';
    if (nuevoLuchadorSel === '__NINGUNO__') {
      nombreAsignado = 'Ninguno';
    } else if (nuevoLuchadorSel === '__OTRO__') {
      nombreAsignado = nuevoLuchadorCustom.trim();
      if (!nombreAsignado) return alert('Escribe el nombre del luchador.');
    } else {
      nombreAsignado = nuevoLuchadorSel;
    }

    if (!nombreAsignado) return alert('Selecciona una opción.');

    if (nombreAsignado !== 'Ninguno') {
      const yaAsignadoAOtro = luchadores.some(l => l.id !== jugadorCambioId && l.nombre === nombreAsignado);
      if (yaAsignadoAOtro) {
        setAvisoLuchadorAsignado(true);
        return;
      }
    }

    setAvisoLuchadorAsignado(false);
    await updateDoc(doc(db, 'luchadores', jugadorCambioId), {
      nombre: nombreAsignado
    });
    setNuevoLuchadorSel('');
    setNuevoLuchadorCustom('');
    alert(`🔄 Luchador actualizado a "${nombreAsignado}" para ${jugadorSeleccionado?.manager || 'el jugador'}.`);
  };

  const eliminarJugador = async (e) => {
    e.preventDefault();
    if (!jugadorEliminarId) return alert('Selecciona al jugador a eliminar.');
    const jObj = luchadores.find(l => l.id === jugadorEliminarId);
    if (!jObj) return;
    if (window.confirm(`¿Eliminar al jugador "${jObj.manager}" (${jObj.nombre}) de la liga?`)) {
      await deleteDoc(doc(db, 'luchadores', jugadorEliminarId));
      if (jugadorCambioId === jugadorEliminarId) setJugadorCambioId('');
      setJugadorEliminarId('');
      alert(`🗑️ Jugador "${jObj.manager}" eliminado.`);
    }
  };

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
    const actual = campeones[tituloSel];
    const mismoCampeon = campeonSel && actual?.luchador === campeonSel;
    const ahoraIso = new Date().toISOString();

    await setDoc(doc(db, 'campeones', tituloSel), {
      luchador: campeonSel,
      manager: lObj?.manager || '',
      defensas: mismoCampeon ? (actual?.defensas || 0) : 0,
      inicioReinado: campeonSel ? (mismoCampeon ? (actual?.inicioReinado || actual?.actualizado || ahoraIso) : ahoraIso) : null,
      actualizado: ahoraIso
    });
    alert('🏆 Campeón actualizado.');
  };

  const agregarACartelera = async (e) => {
    e.preventDefault();
    if (!luchadorA || !luchadorB) return alert('Selecciona al menos dos luchadores.');
    const lista = [luchadorA, luchadorB];
    if (tipoCartelera === 'Triple Amenaza' || tipoCartelera === 'Tag Team 2vs2') {
      if (!luchadorC) return alert('Selecciona al tercer luchador.');
      lista.push(luchadorC);
    }
    if (tipoCartelera === 'Tag Team 2vs2') {
      if (!luchadorD) return alert('Selecciona al cuarto luchador.');
      lista.push(luchadorD);
    }
    if (new Set(lista).size !== lista.length) {
      return alert('No puedes poner al mismo luchador dos veces en la misma lucha.');
    }

    setGuardandoCartelera(true);
    try {
      await addDoc(collection(db, 'cartelera'), {
        evento: eventoCartelera.trim() || showMasReciente,
        tipo: tipoCartelera,
        estipulacion: estipulacionCartelera || 'Normal Match',
        esTitular: titularCartelera,
        tituloId: titularCartelera ? tituloCartelera : null,
        participantes: lista,
        creado: new Date().toISOString()
      });
      setLuchadorA('');
      setLuchadorB('');
      setLuchadorC('');
      setLuchadorD('');
      alert('📋 Lucha agregada a la cartelera.');
    } catch (err) {
      alert('❌ No se pudo guardar en cartelera. Revisa las reglas de "cartelera" en Firestore.');
    } finally {
      setGuardandoCartelera(false);
    }
  };

  const borrarCartelera = async (id) => {
    await deleteDoc(doc(db, 'cartelera', id));
  };

  const borrarLucha = async (id) => {
    if (window.confirm('¿Eliminar este reporte de lucha?')) {
      await deleteDoc(doc(db, 'luchas', id));
    }
  };

  const opcionesRosterTodas = [
    ...ROSTER_WWE2K26.Masculino.map(w => ({ nombre: w, division: 'Masculino' })),
    ...ROSTER_WWE2K26.Femenino.map(w => ({ nombre: w, division: 'Femenino' }))
  ];

  const luchasOrdenadasPublicacion = [...luchas].sort(
    (a, b) => new Date(b.fecha || 0) - new Date(a.fecha || 0)
  );

  const propuestasMasculinas = propuestasPersonalizadas.filter(p => p.div === 'Masculino');
  const propuestasFemeninas = propuestasPersonalizadas.filter(p => p.div === 'Femenino');
  const sugeridasSeleccionadasLista = propuestasPersonalizadas.filter(s => seleccionadasSugeridas[s.id]);

  const renderControlTitularPropuesta = (sug) => {
    const titulosDisponibles = obtenerTitulosElegibles(sug.div, sug.tipo);
    const tituloActual = titulosDisponibles.some(t => t.id === sug.tituloId)
      ? sug.tituloId
      : (titulosDisponibles[0]?.id || 'world_heavyweight');

    return (
      <div
        onClick={e => e.stopPropagation()}
        className="mt-2 pt-2 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-left"
      >
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={Boolean(sug.esTitular)}
            onChange={e =>
              actualizarPropuestaEnLista(sug.id, {
                esTitular: e.target.checked,
                tituloId: tituloActual
              })
            }
            className="w-3.5 h-3.5 accent-amber-500 cursor-pointer"
          />
          <span className="text-[11px] font-bold text-amber-300">Lucha titular</span>
        </label>

        {sug.esTitular && (
          <div className="flex items-center gap-2 flex-1 min-w-[200px] sm:max-w-xs">
            <CinturonCampeonato tituloId={tituloActual} className="w-10 h-6 flex-shrink-0" />
            <select
              value={tituloActual}
              onChange={e => actualizarPropuestaEnLista(sug.id, { tituloId: e.target.value })}
              className="w-full p-1.5 bg-zinc-950 border border-amber-500/40 rounded-lg text-[11px] font-bold text-white"
            >
              {titulosDisponibles.map(t => (
                <option key={t.id} value={t.id}>{t.nombre}</option>
              ))}
            </select>
          </div>
        )}
      </div>
    );
  };

  const renderEditorPropuestaInline = (prop) => {
    if (!draftPropuesta || editandoPropuestaId !== prop.id) return null;
    const candidatosDiv = luchadores.filter(l => l.division === prop.div && l.nombre && l.nombre !== 'Ninguno');
    const esTriple = draftPropuesta.tipo === 'Triple Amenaza';
    const titulosDraft = obtenerTitulosElegibles(prop.div, draftPropuesta.tipo);

    return (
      <div
        onClick={e => e.stopPropagation()}
        className="mt-2.5 pt-2.5 border-t border-zinc-800 space-y-2.5 text-left"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Tipo de lucha</label>
            <select
              value={draftPropuesta.tipo}
              onChange={e => {
                const nuevoTipo = e.target.value;
                const copiaParts = [...(draftPropuesta.participantes || [])];
                if (nuevoTipo === 'Triple Amenaza' && copiaParts.length < 3) copiaParts.push('');
                if (nuevoTipo === '1 vs 1') copiaParts.splice(2);
                const elegiblesNuevo = obtenerTitulosElegibles(prop.div, nuevoTipo);
                const tituloAjustado = elegiblesNuevo.some(t => t.id === draftPropuesta.tituloId)
                  ? draftPropuesta.tituloId
                  : (elegiblesNuevo[0]?.id || 'world_heavyweight');
                setDraftPropuesta({
                  ...draftPropuesta,
                  tipo: nuevoTipo,
                  participantes: copiaParts,
                  tituloId: tituloAjustado
                });
              }}
              className="w-full p-2 bg-zinc-950 border border-zinc-700 rounded-lg text-xs text-white"
            >
              <option value="1 vs 1">1 vs 1</option>
              <option value="Triple Amenaza">Triple Amenaza</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Estipulación</label>
            <select
              value={draftPropuesta.estipulacion || 'Normal Match'}
              onChange={e => setDraftPropuesta({ ...draftPropuesta, estipulacion: e.target.value })}
              className="w-full p-2 bg-zinc-950 border border-zinc-700 rounded-lg text-xs text-white"
            >
              {ESTIPULACIONES_LUCHA.map(est => (
                <option key={est} value={est}>{est}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[10px] font-bold text-amber-400 uppercase mb-1">
              <input
                type="checkbox"
                checked={Boolean(draftPropuesta.esTitular)}
                onChange={e => setDraftPropuesta({ ...draftPropuesta, esTitular: e.target.checked })}
                className="w-3.5 h-3.5 accent-amber-500"
              />
              <span>Lucha titular</span>
            </label>
            {draftPropuesta.esTitular ? (
              <select
                value={draftPropuesta.tituloId}
                onChange={e => setDraftPropuesta({ ...draftPropuesta, tituloId: e.target.value })}
                className="w-full p-2 bg-zinc-950 border border-zinc-700 rounded-lg text-xs text-white"
              >
                {titulosDraft.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
            ) : (
              <div className="p-2 bg-zinc-950/60 border border-zinc-800 rounded-lg text-xs text-zinc-500">
                No titular
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[0, 1, ...(esTriple ? [2] : [])].map(pIdx => (
            <select
              key={pIdx}
              value={draftPropuesta.participantes[pIdx] || ''}
              onChange={e => {
                const copiaParts = [...(draftPropuesta.participantes || [])];
                copiaParts[pIdx] = e.target.value;
                setDraftPropuesta({ ...draftPropuesta, participantes: copiaParts });
              }}
              className="p-2 bg-zinc-950 border border-zinc-700 rounded-lg text-xs text-white"
            >
              <option value="">Luchador {pIdx + 1}...</option>
              {candidatosDiv.map(c => (
                <option key={c.id} value={c.nombre}>{c.nombre} ({c.manager})</option>
              ))}
            </select>
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => { setEditandoPropuestaId(null); setDraftPropuesta(null); }}
            className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-bold uppercase"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={guardarEdicionPropuesta}
            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase"
          >
            Guardar lucha
          </button>
        </div>
      </div>
    );
  };

  const renderListaPropuestas = (tituloDiv, listaProp) => (
    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2.5">
      <div className="text-xs font-black uppercase text-zinc-300 flex justify-between items-center">
        <span>{tituloDiv}</span>
        <span className="text-[10px] text-zinc-500">{listaProp.length} luchas</span>
      </div>
      {listaProp.length === 0 ? (
        <p className="text-xs text-zinc-500">Sin propuestas disponibles en esta división.</p>
      ) : (
        <div className="space-y-2">
          {listaProp.map(sug => {
            const marcada = Boolean(seleccionadasSugeridas[sug.id]);
            const textoRivalidad = (sug.participantes || []).join(' vs ');
            return (
              <div
                key={sug.id}
                onClick={() => toggleSeleccionSugerida(sug.id)}
                className={`p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  marcada
                    ? 'bg-red-950/30 border-red-500/60'
                    : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 text-left">
                    <input
                      type="checkbox"
                      checked={marcada}
                      onChange={() => {}}
                      onClick={e => e.stopPropagation()}
                      className="w-4 h-4 accent-red-600 cursor-pointer"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-white break-words">{textoRivalidad}</div>
                      <div className="text-[10px] text-zinc-400">
                        {sug.div} • {sug.tipo} • <span className="text-amber-300 font-bold">{sug.estipulacion || 'Normal Match'}</span>
                        {sug.esTitular ? ' • 🏆 Titular' : ''}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0" onClick={e => e.stopPropagation()}>
                    {sug.esTitular && <CinturonCampeonato tituloId={sug.tituloId} className="w-11 h-7" />}
                    <button
                      type="button"
                      onClick={() => iniciarEdicionPropuesta(sug)}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-[10px] uppercase px-2.5 py-1.5 rounded-lg border border-zinc-700 transition-colors"
                    >
                      Modificar
                    </button>
                  </div>
                </div>
                {renderControlTitularPropuesta(sug)}
                {renderEditorPropuestaInline(sug)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* 1.- CREAR SHOW Y CONTROL DE REPORTES */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 space-y-4">
        <h2 className="text-lg font-black uppercase text-red-400">1.- Crear Show y Control de Reportes</h2>
        <form onSubmit={crearShow} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Temática</label>
              <select
                value={tematicaShow}
                onChange={e => setTematicaShow(e.target.value)}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white"
              >
                {TEMATICAS_SHOW.map(tem => (
                  <option key={tem} value={tem}>{tem}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Nombre del Show (Consecutivo)</label>
              <input
                type="text"
                value={nombreShow}
                onChange={e => { setNombreShow(e.target.value); setAvisoShowRepetido(false); }}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white"
                required
              />
              {avisoShowRepetido && (
                <p className="text-xs font-bold text-red-400 mt-1.5">
                  ⚠️ Show creado anteriormente
                </p>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Inicio (Referencia)</label>
              <input
                type="date"
                value={fechaInicio}
                onChange={e => setFechaInicio(e.target.value)}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Fin (Referencia)</label>
              <input
                type="date"
                value={fechaFin}
                onChange={e => setFechaFin(e.target.value)}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>

            <div className="flex items-end">
              <label className="w-full flex items-center gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reportesActivosNuevo}
                  onChange={e => setReportesActivosNuevo(e.target.checked)}
                  className="w-4 h-4 accent-red-600"
                />
                <span className="text-xs font-bold text-zinc-200">Habilitar reportes</span>
              </label>
            </div>
          </div>

          <button type="submit" className="w-full bg-red-600 hover:bg-red-700 font-black py-3 rounded-xl text-sm uppercase">
            Crear show
          </button>
        </form>

        {shows.length > 0 && (
          <div className="pt-3 border-t border-zinc-800 space-y-2.5">
            <div className="text-[10px] font-black uppercase text-zinc-400">Shows creados (Habilitar / Deshabilitar reportes)</div>
            {shows.map(s => {
              const habilitado = s.reportesHabilitados !== false;
              const editandoEste = editShowId === s.id;

              return (
                <div key={s.id} className="bg-zinc-950 px-3.5 py-3 rounded-xl border border-zinc-800 text-xs space-y-3">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div className="text-left">
                      <div className="font-bold text-white text-sm">
                        {s.nombre} {s.tematica ? <span className="text-xs text-zinc-400 font-semibold">• {s.tematica}</span> : null}
                      </div>
                      {(s.fechaInicio || s.fechaFin) && (
                        <div className="text-[11px] text-zinc-400 mt-0.5">
                          Periodo ref.: {s.fechaInicio || '—'} al {s.fechaFin || '—'}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => alternarReportesShow(s)}
                        className={`px-3 py-1.5 rounded-lg font-black text-[11px] uppercase transition-all ${
                          habilitado
                            ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-600 hover:text-white'
                            : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700 hover:text-white'
                        }`}
                      >
                        {habilitado ? '✅ Reportes Habilitados' : '🔒 Reportes Deshabilitados'}
                      </button>

                      <button
                        type="button"
                        onClick={() => (editandoEste ? setEditShowId(null) : iniciarEdicionShow(s))}
                        className="px-3 py-1.5 rounded-lg font-bold text-[11px] uppercase bg-zinc-800 text-zinc-200 hover:bg-zinc-700 border border-zinc-700 transition-colors"
                      >
                        {editandoEste ? 'Cerrar' : 'Modificar show'}
                      </button>

                      <button
                        type="button"
                        onClick={() => eliminarShow(s)}
                        className="px-3 py-1.5 rounded-lg font-bold text-[11px] uppercase bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white border border-red-500/30 transition-colors"
                      >
                        Eliminar show
                      </button>
                    </div>
                  </div>

                  {editandoEste && (
                    <form onSubmit={(e) => guardarEdicionShow(e, s.id)} className="pt-3 border-t border-zinc-800 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Temática</label>
                          <select
                            value={editTematicaShow}
                            onChange={e => setEditTematicaShow(e.target.value)}
                            className="w-full p-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-xs font-bold text-white"
                          >
                            {TEMATICAS_SHOW.map(tem => (
                              <option key={tem} value={tem}>{tem}</option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Nuevo título del show</label>
                          <input
                            type="text"
                            value={editNombreShow}
                            onChange={e => { setEditNombreShow(e.target.value); setAvisoEditRepetido(false); }}
                            className="w-full p-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-xs font-bold text-white"
                            required
                          />
                          {avisoEditRepetido && (
                            <p className="text-[11px] font-bold text-red-400 mt-1">
                              ⚠️ Show creado anteriormente
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Inicio (Referencia)</label>
                          <input
                            type="date"
                            value={editFechaInicio}
                            onChange={e => setEditFechaInicio(e.target.value)}
                            className="w-full p-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Fin (Referencia)</label>
                          <input
                            type="date"
                            value={editFechaFin}
                            onChange={e => setEditFechaFin(e.target.value)}
                            className="w-full p-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white"
                          />
                        </div>
                        <div className="flex items-end">
                          <label className="w-full flex items-center gap-2 bg-zinc-900 p-2.5 rounded-xl border border-zinc-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editReportesActivos}
                              onChange={e => setEditReportesActivos(e.target.checked)}
                              className="w-4 h-4 accent-red-600"
                            />
                            <span className="text-xs font-bold text-zinc-200">Habilitar reportes</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditShowId(null)}
                          className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs uppercase"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase"
                        >
                          Guardar cambios
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2.- BOOKEO SUGERIDO PARA ADMINS */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-red-900/50 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-black uppercase text-red-400">2.- Bookeo Sugerido para Admins</h2>
          <button
            type="button"
            onClick={generarNuevaPropuesta}
            className="bg-zinc-800 hover:bg-zinc-700 text-white font-black text-xs uppercase px-3.5 py-2 rounded-xl border border-zinc-700 transition-colors"
          >
            Generar nueva propuesta
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
            <h3 className="text-xs font-black uppercase text-zinc-400 mb-2">✨ Luchas Inéditas (70% Normal Match)</h3>
            {propuestasPersonalizadas.length === 0 ? (
              <p className="text-xs text-zinc-500">Agrega más luchadores o ya se enfrentaron todos.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {propuestasPersonalizadas.map((c) => {
                  const textoLucha = (c.participantes || []).join(' vs ');
                  return (
                    <li key={c.id} className="bg-zinc-900 p-2.5 rounded-lg border border-zinc-800 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-left min-w-0">
                          <div className="font-bold text-white break-words">{textoLucha}</div>
                          <div className="text-[10px] text-zinc-500">
                            {c.div} • {c.tipo} • <span className="text-amber-300 font-bold">{c.estipulacion || 'Normal Match'}</span>
                            {c.esTitular ? ' • 🏆 Titular' : ''}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 flex-shrink-0">
                          {c.esTitular && <CinturonCampeonato tituloId={c.tituloId} className="w-11 h-7" />}
                          <button
                            type="button"
                            onClick={() => iniciarEdicionPropuesta(c)}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-[10px] uppercase px-2.5 py-1.5 rounded-lg border border-zinc-700 transition-colors"
                          >
                            Modificar
                          </button>
                          <button
                            type="button"
                            onClick={() => cargarSugerenciaEnFormulario(c)}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] uppercase px-2.5 py-1.5 rounded-lg transition-colors"
                          >
                            Agregar a cartelera
                          </button>
                        </div>
                      </div>
                      {renderControlTitularPropuesta(c)}
                      {renderEditorPropuestaInline(c)}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
            <h3 className="text-xs font-black uppercase text-amber-400 mb-2">📖 Historias / Rivalidades Sugeridas</h3>
            {historias.length === 0 ? <p className="text-xs text-zinc-500">Reporta luchas con muchos Finishers para generar rivalidades automáticas.</p> : (
              <ul className="space-y-2 text-xs text-zinc-300">
                {historias.map((h, i) => (
                  <li key={i} className="bg-zinc-900 p-2.5 rounded-lg border border-zinc-800 flex items-center gap-2.5 text-left">
                    <CinturonCampeonato tituloId={h.tituloId} className="w-12 h-8 flex-shrink-0" />
                    <span>{h.texto}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* 3.- PROGRAMAR CARTELERA */}
      <div ref={formCarteleraRef} className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-black uppercase">3.- Programar Cartelera</h2>
          <button
            type="button"
            onClick={generarNuevaPropuesta}
            className="bg-zinc-800 hover:bg-zinc-700 text-white font-black text-xs uppercase px-3.5 py-2 rounded-xl border border-zinc-700 transition-colors"
          >
            Generar nueva propuesta
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-black uppercase text-amber-400">
              ⚡ Propuestas Sugeridas por Defecto ({showMasReciente})
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={guardandoCartelera || sugeridasSeleccionadasLista.length === 0}
                onClick={() => publicarListaSugeridas(sugeridasSeleccionadasLista)}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white font-black text-[11px] uppercase px-3 py-1.5 rounded-lg transition-colors"
              >
                Publicar luchas seleccionadas ({sugeridasSeleccionadasLista.length})
              </button>
              <button
                type="button"
                disabled={guardandoCartelera || propuestasPersonalizadas.length === 0}
                onClick={() => publicarListaSugeridas(propuestasPersonalizadas)}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-black text-[11px] uppercase px-3 py-1.5 rounded-lg transition-colors"
              >
                Publicar cartelera completa ({propuestasPersonalizadas.length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderListaPropuestas('Roster Masculino', propuestasMasculinas)}
            {renderListaPropuestas('Roster Femenino', propuestasFemeninas)}
          </div>
        </div>

        <form onSubmit={agregarACartelera} className="space-y-3 pt-4 border-t border-zinc-800">
          <div className="text-[10px] font-black uppercase text-zinc-400">Agregar / editar una lucha manualmente</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Show</label>
              <select
                value={eventoCartelera}
                onChange={e => setEventoCartelera(e.target.value)}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white"
                required
              >
                {shows.length === 0 ? (
                  <option value={showMasReciente}>{showMasReciente}</option>
                ) : (
                  shows.map(s => <option key={s.id} value={s.nombre}>{s.nombre}</option>)
                )}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Formato</label>
              <select
                value={tipoCartelera}
                onChange={e => setTipoCartelera(e.target.value)}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white"
              >
                <option value="1 vs 1">1 vs 1</option>
                <option value="Tag Team 2vs2">Tag Team 2vs2</option>
                <option value="Triple Amenaza">Triple Amenaza</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Estipulación</label>
              <select
                value={estipulacionCartelera}
                onChange={e => setEstipulacionCartelera(e.target.value)}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white"
              >
                {ESTIPULACIONES_LUCHA.map(est => (
                  <option key={est} value={est}>{est}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2.5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={titularCartelera} onChange={e => setTitularCartelera(e.target.checked)} className="w-4 h-4 accent-red-600" />
              <span className="text-xs font-bold text-amber-400">🏆 Lucha Titular</span>
            </label>
            {titularCartelera && (
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <CinturonCampeonato tituloId={tituloCartelera} className="w-20 h-12 flex-shrink-0" />
                <select value={tituloCartelera} onChange={e => setTituloCartelera(e.target.value)} className="w-full p-2.5 bg-zinc-900 border border-zinc-700 rounded-lg text-xs font-bold text-white">
                  {TITULOS_SWD.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select value={luchadorA} onChange={e => setLuchadorA(e.target.value)} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white" required>
              <option value="">{tipoCartelera === 'Tag Team 2vs2' ? 'Equipo 1 - Luchador 1...' : 'Luchador 1...'}</option>
              {luchadores.map(l => <option key={l.id} value={l.nombre}>{l.nombre} ({l.manager})</option>)}
            </select>
            <select value={luchadorB} onChange={e => setLuchadorB(e.target.value)} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white" required>
              <option value="">{tipoCartelera === 'Tag Team 2vs2' ? 'Equipo 1 - Luchador 2...' : 'Luchador 2...'}</option>
              {luchadores.map(l => <option key={l.id} value={l.nombre}>{l.nombre} ({l.manager})</option>)}
            </select>
            {(tipoCartelera === 'Triple Amenaza' || tipoCartelera === 'Tag Team 2vs2') && (
              <select value={luchadorC} onChange={e => setLuchadorC(e.target.value)} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white" required>
                <option value="">{tipoCartelera === 'Tag Team 2vs2' ? 'Equipo 2 - Luchador 1...' : 'Luchador 3...'}</option>
                {luchadores.map(l => <option key={l.id} value={l.nombre}>{l.nombre} ({l.manager})</option>)}
              </select>
            )}
            {tipoCartelera === 'Tag Team 2vs2' && (
              <select value={luchadorD} onChange={e => setLuchadorD(e.target.value)} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white" required>
                <option value="">Equipo 2 - Luchador 2...</option>
                {luchadores.map(l => <option key={l.id} value={l.nombre}>{l.nombre} ({l.manager})</option>)}
              </select>
            )}
          </div>

          <button type="submit" disabled={guardandoCartelera} className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 font-bold py-3 rounded-xl text-sm uppercase">
            {guardandoCartelera ? 'Publicando...' : 'Publicar en Cartelera'}
          </button>
        </form>

        {cartelera.length > 0 && (
          <div className="mt-4 pt-4 border-t border-zinc-800 space-y-2">
            <div className="text-[10px] font-black uppercase text-zinc-400">Luchas en cartelera actual</div>
            {cartelera.map(c => (
              <div key={c.id} className="flex justify-between items-center gap-2 bg-zinc-950 px-3 py-2 rounded-xl border border-zinc-800 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  {c.esTitular && <CinturonCampeonato tituloId={c.tituloId} className="w-10 h-6 flex-shrink-0" />}
                  <span className="font-bold text-white truncate">
                    {(c.participantes || []).join(' vs ')} <span className="text-amber-300">[{c.estipulacion || 'Normal Match'}]</span> <span className="text-zinc-500">({c.evento})</span>
                  </span>
                </div>
                <button type="button" onClick={() => borrarCartelera(c.id)} className="text-red-400 hover:text-red-300 font-bold flex-shrink-0">Quitar</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4.- INSCRIBIR LUCHADOR AL ROSTER */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
        <h2 className="text-lg font-black uppercase mb-4">4.- Inscribir Luchador al Roster</h2>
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

      {/* 5.- CAMBIAR LUCHADOR */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
        <h2 className="text-lg font-black uppercase mb-4">5.- Cambiar Luchador</h2>
        <form onSubmit={guardarCambioLuchador} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Elegir Jugador</label>
              <select
                value={jugadorCambioId}
                onChange={e => {
                  setJugadorCambioId(e.target.value);
                  setNuevoLuchadorSel('');
                  setNuevoLuchadorCustom('');
                  setAvisoLuchadorAsignado(false);
                }}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white"
                required
              >
                <option value="">Seleccionar jugador...</option>
                {luchadores.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.manager} (Actual: {l.nombre})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Nuevo Luchador</label>
              <select
                value={nuevoLuchadorSel}
                onChange={e => manejarSeleccionNuevoLuchador(e.target.value)}
                className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white"
                required
              >
                <option value="">Elegir luchador...</option>
                <option value="__NINGUNO__">🚫 Ninguno (Baja de jugador)</option>
                {opcionesRosterTodas.map(w => (
                  <option key={`${w.division}-${w.nombre}`} value={w.nombre}>
                    {w.nombre} ({w.division})
                  </option>
                ))}
                <option value="__OTRO__">✏️ Otro / Luchador Creado (CAW)...</option>
              </select>
            </div>
          </div>

          {jugadorSeleccionado && (
            <div className="bg-zinc-950 px-3.5 py-2.5 rounded-xl border border-zinc-800 text-xs flex items-center justify-between">
              <span className="text-zinc-400">Jugador: <strong className="text-white">{jugadorSeleccionado.manager}</strong></span>
              <span className="text-zinc-400">Luchador actual: <strong className="text-amber-400">{jugadorSeleccionado.nombre}</strong></span>
            </div>
          )}

          {nuevoLuchadorSel === '__OTRO__' && (
            <input
              type="text"
              placeholder="Escribe el nombre del nuevo luchador o CAW..."
              value={nuevoLuchadorCustom}
              onChange={e => {
                const val = e.target.value;
                setNuevoLuchadorCustom(val);
                const yaAsignado = luchadores.some(l => l.id !== jugadorCambioId && l.nombre.toLowerCase() === val.trim().toLowerCase());
                setAvisoLuchadorAsignado(Boolean(val.trim()) && yaAsignado);
              }}
              className="w-full p-3 bg-zinc-950 border border-red-500/50 rounded-xl text-sm text-white"
              required
            />
          )}

          {avisoLuchadorAsignado && (
            <div className="bg-red-950/40 border border-red-500/50 text-red-300 text-xs font-bold px-3.5 py-2.5 rounded-xl">
              ⚠️ Luchador asignado
            </div>
          )}

          <button type="submit" className="w-full bg-red-600 hover:bg-red-700 font-bold py-3 rounded-xl text-sm uppercase">
            Guardar Cambio de Luchador
          </button>
        </form>
      </div>

      {/* 6.- ELIMINAR JUGADOR */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
        <h2 className="text-lg font-black uppercase mb-4">6.- Eliminar Jugador</h2>
        <form onSubmit={eliminarJugador} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={jugadorEliminarId}
            onChange={e => setJugadorEliminarId(e.target.value)}
            className="sm:col-span-2 p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white"
            required
          >
            <option value="">Elegir jugador a eliminar...</option>
            {luchadores.map(l => (
              <option key={l.id} value={l.id}>
                {l.manager} • {l.nombre} ({l.division})
              </option>
            ))}
          </select>
          <button type="submit" className="bg-red-600 hover:bg-red-700 font-black py-3 rounded-xl text-sm uppercase">
            Eliminar Jugador
          </button>
        </form>
      </div>

      {/* 7.- ASIGNAR CAMPEÓN */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
        <h2 className="text-lg font-black uppercase mb-4">7.- Asignar Campeón</h2>
        <form onSubmit={asignarCampeon} className="space-y-3">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <CinturonCampeonato tituloId={tituloSel} className="w-24 h-14 flex-shrink-0" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              <select value={tituloSel} onChange={e => setTituloSel(e.target.value)} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white">
                {TITULOS_SWD.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
              <select value={campeonSel} onChange={e => setCampeonSel(e.target.value)} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white">
                <option value="">Vacante</option>
                {luchadores.map(l => <option key={l.id} value={l.nombre}>{l.nombre} ({l.manager})</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 font-bold py-3 rounded-xl text-sm uppercase">Guardar Campeón</button>
        </form>
      </div>

      {/* 8.- ELIMINAR LUCHAS (REGISTROS DEL MÁS RECIENTE AL ÚLTIMO) */}
      <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
        <h2 className="text-lg font-black uppercase mb-4">8.- Eliminar Luchas (Registros)</h2>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {luchasOrdenadasPublicacion.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-4">No hay luchas registradas.</p>
          ) : luchasOrdenadasPublicacion.map(m => {
            const ganadores = m.ganadores && m.ganadores.length > 0 ? m.ganadores : (m.ganador ? [m.ganador] : []);
            return (
              <div key={m.id} className="flex justify-between items-center bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs">
                <div className="text-left">
                  <div className="font-bold text-red-400">{m.evento} • {m.estipulacion || m.tipo}</div>
                  <div className="text-white font-semibold">🏆 {ganadores.join(' y ')} vs {(m.perdedores || []).map(p => p.nombre).join(', ')}</div>
                  <div className="text-[10px] text-zinc-500">{m.fecha ? new Date(m.fecha).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }) : ''}</div>
                </div>
                <button type="button" onClick={() => borrarLucha(m.id)} className="bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white font-bold px-3 py-1.5 rounded-lg">Eliminar</button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
