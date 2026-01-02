
# PRD: RemoteMic — Micrófono Remoto en Red Local (v1.2)

---

## 1. Resumen y Objetivos

**Visión:** Permitir que cualquier dispositivo en una red local pueda utilizar el micrófono de otro dispositivo como si fuera su propio micrófono del sistema.

**Problema a resolver:** En muchos escenarios (home office, streaming, grabación) un usuario tiene un micrófono de calidad conectado a un dispositivo pero necesita usarlo desde otro. Actualmente no existe una solución simple y multiplataforma para compartir micrófonos en red local.

**Métricas de éxito (KPIs):**
- Latencia de audio < 50ms en red local
- Setup inicial < 2 minutos para usuarios no técnicos
- Conexión estable sin cortes durante sesiones de 1+ hora

---

## 2. Usuarios y Casos de Uso

**Usuarios objetivo:**
- Usuarios con múltiples dispositivos en casa/oficina
- Streamers y creadores de contenido
- Trabajadores remotos que necesitan flexibilidad de audio

**Casos de uso principales:**

| Escenario | Descripción |
|-----------|-------------|
| Home office flexible | Usuario tiene un buen micrófono en su desktop pero quiere tomar una llamada desde el laptop |
| Móvil como micrófono | Usuario usa su teléfono (con mejor mic) como entrada de audio para su PC |
| Estudio improvisado | Colocar el teléfono cerca de un instrumento/fuente de sonido y capturar desde la PC |

---

## 3. Requisitos

### Funcionales

**App Desktop (Windows/macOS/Linux):**
- Puede operar en modo **Client** (consume micrófono remoto) o **Server** (ofrece su micrófono)
- Descubrimiento automático de dispositivos en la misma red (mDNS/Bonjour)
- Instala un driver de audio virtual que aparece como micrófono del sistema
- Permite seleccionar qué micrófono físico compartir cuando actúa como Server
- UI para conectar/desconectar y ver estado de conexión

**App Mobile (iOS/Android):**
- Opera **únicamente en modo Server** (ofrece su micrófono a otros dispositivos)
- Selección del micrófono a compartir (frontal, trasero, externo)
- Indicador visual cuando el micrófono está siendo usado remotamente
- Funcionamiento en background con notificación persistente

### No Funcionales

| Categoría | Requisito |
|-----------|-----------|
| Latencia | < 50ms en red local típica |
| Compatibilidad | Windows 10+, macOS 11+, Linux (PulseAudio/PipeWire), iOS 14+, Android 10+ |
| Seguridad | Conexiones autenticadas (pairing con código/QR), tráfico encriptado en LAN |
| Red | Solo funciona en red local (no requiere internet ni atravesar NAT) |
| Audio | Soporte para 16kHz/48kHz, mono/stereo configurable |

---

## 4. Arquitectura del Monorepo

### Tooling

| Herramienta | Propósito |
|-------------|-----------|
| **pnpm** | Package manager con workspaces |
| **Turborepo** | Build system, caching, task orchestration |
| **TypeScript** | Tipado compartido entre todos los packages |
| **ESLint + Prettier** | Linting y formateo consistente |
| **Changesets** | Versionado y changelogs |

### Estructura del Repositorio

```
remotemic/
├── apps/
│   ├── mobile/                 # Expo app (solo Server mode)
│   │   ├── app/                # Expo Router
│   │   ├── src/
│   │   ├── app.json
│   │   ├── eas.json
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── desktop/                # Electron/Tauri app (Client + Server)
│       ├── src/
│       │   ├── main/           # Proceso principal
│       │   ├── renderer/       # UI
│       │   └── preload/
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   ├── core/                   # Lógica de negocio compartida
│   │   ├── src/
│   │   │   ├── protocol/       # Protocolo de comunicación
│   │   │   ├── discovery/      # mDNS/Zeroconf
│   │   │   ├── audio/          # Encoding/decoding
│   │   │   └── crypto/         # Encriptación
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── types/                  # TypeScript types compartidos
│   │   ├── src/
│   │   │   ├── messages.ts     # Tipos de mensajes del protocolo
│   │   │   ├── device.ts       # Device, Connection, etc.
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── ui/                     # Componentes UI compartidos (si aplica)
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── config/                 # Configs compartidas
│       ├── eslint/
│       ├── typescript/
│       └── package.json
│
├── drivers/                    # Drivers nativos de audio virtual
│   ├── windows/                # Virtual Audio Cable (C++)
│   ├── macos/                  # CoreAudio driver (Swift/C++)
│   └── linux/                  # PulseAudio/PipeWire module
│
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.base.json
└── README.md
```

### Configuración Base

**pnpm-workspace.yaml:**
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

**turbo.json:**
```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": ["**/.env.*local"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", ".expo/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^build"]
    },
    "typecheck": {
      "dependsOn": ["^build"]
    },
    "test": {
      "dependsOn": ["build"]
    }
  }
}
```

**package.json (root):**
```json
{
  "name": "remotemic",
  "private": true,
  "scripts": {
    "dev": "turbo dev",
    "dev:mobile": "turbo dev --filter=@remotemic/mobile",
    "dev:desktop": "turbo dev --filter=@remotemic/desktop",
    "build": "turbo build",
    "lint": "turbo lint",
    "typecheck": "turbo typecheck",
    "test": "turbo test",
    "clean": "turbo clean && rm -rf node_modules"
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "typescript": "^5.4.0"
  },
  "packageManager": "pnpm@9.0.0"
}
```

### Packages Compartidos

**@remotemic/types** — Tipos TypeScript compartidos:
```typescript
// packages/types/src/device.ts
export interface Device {
  id: string;
  name: string;
  type: 'desktop' | 'mobile';
  ip: string;
  port: number;
  capabilities: DeviceCapabilities;
}

export interface DeviceCapabilities {
  canBeClient: boolean;
  canBeServer: boolean;
  microphones: Microphone[];
}

export interface Microphone {
  id: string;
  name: string;
  sampleRates: number[];
  channels: 1 | 2;
}
```

**@remotemic/core** — Protocolo y lógica compartida:
```typescript
// packages/core/src/protocol/messages.ts
export const MessageType = {
  DISCOVER: 'discover',
  ANNOUNCE: 'announce',
  CONNECT_REQUEST: 'connect_request',
  CONNECT_ACCEPT: 'connect_accept',
  AUDIO_DATA: 'audio_data',
  DISCONNECT: 'disconnect',
} as const;

// packages/core/src/protocol/codec.ts
export function encodeAudioPacket(samples: Float32Array, sequence: number): Uint8Array;
export function decodeAudioPacket(data: Uint8Array): { samples: Float32Array; sequence: number };
```

---

## 5. Stack Tecnológico por App

### Mobile (Expo)

| Categoría | Tecnología |
|-----------|------------|
| Framework | Expo SDK 51+ (development build) |
| Routing | Expo Router v3 |
| Audio | expo-av + posible módulo nativo |
| Background | expo-task-manager |
| Network | WebSocket + react-native-zeroconf |
| State | Zustand |
| Styling | NativeWind (Tailwind) |

### Desktop (Electron)

| Categoría | Tecnología |
|-----------|------------|
| Framework | Electron 30+ |
| UI | React + Vite |
| Audio driver | Nativo por SO (ver `/drivers`) |
| Network | Node.js WebSocket + mdns |
| State | Zustand |
| Packaging | electron-builder |

---

## 6. Alcance y No-Alcance

### En alcance (v1.0)
- Monorepo con Turborepo + pnpm
- App móvil con Expo (development build)
- App desktop con Electron
- Packages compartidos (types, core, config)
- Driver de audio virtual para cada SO desktop
- Descubrimiento automático en LAN
- Conexión 1:1

### Fuera de alcance (v1.0)
- Conexión a través de internet/WAN
- Múltiples clients simultáneos
- Compartir speakers/salida de audio
- Grabación o procesamiento de audio
- Versión web
- Package `ui` compartido (evaluar en v1.1)

---

## 7. Criterios de Aceptación

| Criterio | Condición de éxito |
|----------|-------------------|
| Monorepo setup | `pnpm install` y `pnpm dev` funcionan sin errores |
| Type sharing | Cambios en `@remotemic/types` se reflejan en ambas apps |
| Build pipeline | `pnpm build` compila todas las apps y packages |
| Instalación | Usuario instala app en 2 dispositivos y conecta en < 5 minutos |
| Reconocimiento | Micrófono remoto aparece en lista de dispositivos del SO |
| Compatibilidad | Funciona con Zoom, Discord, Teams, OBS |
| Estabilidad | Sesión de 1 hora sin desconexiones |
| Latencia | Audio percibido como "en tiempo real" |
| Mobile background | App móvil transmite con pantalla apagada |

---

## 8. Riesgos Técnicos

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Expo no soporta módulo nativo requerido | Bloquea desarrollo mobile | Evaluar crear config plugin o módulo custom |
| iOS mata procesos en background | App deja de transmitir | Usar audio background mode, probar en dispositivos reales |
| Driver de audio virtual complejo | Retrasa release de desktop | Empezar por macOS (más documentado), considerar libs existentes |
| Turborepo + Expo conflictos | DX degradada | Seguir guía oficial de Expo para monorepos |

---

¿Quieres que genere los archivos base del monorepo para hacer bootstrap del proyecto, o prefieres primero definir más detalles del protocolo de comunicación?