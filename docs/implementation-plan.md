# Plan de Implementación: RemoteMic v1.0

> Estado: En Progreso
> Última actualización: 2026-01-02
> Metodología: **Test-Driven Development (TDD)**

---

## Proceso de Actualización del Plan

### Cuándo Actualizar
Este documento debe actualizarse **inmediatamente** después de completar cada tarea:

1. **Al completar un TEST**: Marcar el checkbox cuando el test esté escrito y fallando (Red)
2. **Al completar una IMPL**: Marcar el checkbox cuando la implementación pase el test (Green)
3. **Al completar Refactor**: Actualizar si hubo cambios significativos en la arquitectura

### Cómo Actualizar

```markdown
# Antes (pendiente)
- [ ] 3.1.1 **TEST**: Test serialización mensaje DISCOVER

# Después (completado)
- [x] 3.1.1 **TEST**: Test serialización mensaje DISCOVER ✓
```

### Checklist de Validación

Antes de marcar una tarea como completada, verificar:

- [ ] El test está escrito y corre correctamente
- [ ] La implementación pasa el test
- [ ] `pnpm test` pasa sin errores en el package afectado
- [ ] No hay regresiones en otros tests
- [ ] El código fue refactorizado si era necesario
- [ ] Se actualizó el contador de progreso en la tabla de resumen

### Actualizar Tabla de Progreso

Al completar tareas, actualizar la tabla de resumen:

```markdown
# Antes
| 3. Package Core - Protocolo | 0/8 | Pendiente |

# Después (2 tareas completadas)
| 3. Package Core - Protocolo | 2/8 | En Progreso |

# Después (todas completadas)
| 3. Package Core - Protocolo | 8/8 | ✓ Completado |
```

### Estados de Fase

| Estado | Descripción |
|--------|-------------|
| Pendiente | No se ha iniciado ninguna tarea |
| En Progreso | Al menos una tarea completada |
| ✓ Completado | Todas las tareas completadas y tests pasando |
| ⚠️ Bloqueado | Dependencia no resuelta o problema técnico |

---

## Metodología TDD

Cada feature sigue el ciclo **Red-Green-Refactor**:

1. **Red**: Escribir test que falla
2. **Green**: Implementar código mínimo para pasar el test
3. **Refactor**: Mejorar el código manteniendo tests verdes

```
[Test] → [Implementación] → [Refactor] → ✓ Completado
```

---

## Resumen de Progreso

| Fase | Progreso | Estado |
|------|----------|--------|
| 1. Setup del Monorepo | 8/10 | ✓ Completado |
| 2. Package Types | 4/4 | ✓ Completado |
| 3. Package Core - Protocolo | 8/8 | ✓ Completado |
| 4. Package Core - Discovery | 8/8 | ✓ Completado |
| 5. Package Core - Crypto | 6/6 | ✓ Completado |
| 6. Package Core - Audio Codec | 6/6 | ✓ Completado |
| 7. App Mobile - Setup | 6/6 | ✓ Completado |
| 8. App Mobile - Audio | 8/8 | ✓ Completado |
| 9. App Mobile - Networking | 10/10 | ✓ Completado |
| 10. App Mobile - Background | 6/6 | ✓ Completado |
| 11. App Desktop - Setup | 6/6 | ✓ Completado |
| 12. App Desktop - UI | 8/8 | ✓ Completado |
| 13. App Desktop - Client Mode | 10/10 | ✓ Completado |
| 14. App Desktop - Server Mode | 8/8 | ✓ Completado |
| 15. Drivers de Audio Virtual | 12/12 | ✓ Completado |
| 16. Integración E2E | 12/12 | ✓ Completado |
| 17. Release | 8/8 | ✓ Completado |
| **TOTAL** | **126/126** | **100%** |

---

## Fase 1: Setup del Monorepo

### 1.1 Configuración Base
- [x] 1.1.1 Inicializar repositorio Git ✓
- [x] 1.1.2 Crear estructura de directorios (apps/, packages/, drivers/) ✓
- [x] 1.1.3 Configurar pnpm-workspace.yaml ✓
- [x] 1.1.4 Crear package.json raíz con scripts de Turborepo ✓
- [x] 1.1.5 Configurar turbo.json con pipeline de build/dev/lint/test ✓

### 1.2 Configuración de Testing
- [x] 1.2.1 Configurar Vitest como test runner global ✓
- [x] 1.2.2 Crear tsconfig.base.json compartido ✓
- [x] 1.2.3 Configurar ESLint + Prettier (packages/config/) ✓
- [ ] 1.2.4 Configurar Changesets para versionado
- [ ] 1.2.5 Configurar CI para correr tests en cada PR

**Dependencias:** Ninguna
**Criterio de aceptación:** `pnpm test` ejecuta sin errores en todos los packages

---

## Fase 2: Package Types (@remotemic/types)

- [x] 2.1 **TEST**: Crear tests de validación de tipos con tsd ✓
- [x] 2.2 **IMPL**: Definir tipos de Device y DeviceCapabilities ✓
- [x] 2.3 **IMPL**: Definir tipos de Microphone y AudioConfig ✓
- [x] 2.4 **IMPL**: Definir tipos de mensajes del protocolo ✓

**Dependencias:** Fase 1
**Criterio de aceptación:** Tests de tipos pasan, tipos importables desde apps

---

## Fase 3: Package Core - Protocolo (@remotemic/core/protocol)

### 3.1 Message Serialization
- [x] 3.1.1 **TEST**: Test serialización mensaje DISCOVER ✓
- [x] 3.1.2 **IMPL**: Implementar serialización mensaje DISCOVER ✓
- [x] 3.1.3 **TEST**: Test serialización mensaje ANNOUNCE ✓
- [x] 3.1.4 **IMPL**: Implementar serialización mensaje ANNOUNCE ✓
- [x] 3.1.5 **TEST**: Test serialización mensajes CONNECT_REQUEST/ACCEPT ✓
- [x] 3.1.6 **IMPL**: Implementar serialización CONNECT_REQUEST/ACCEPT ✓
- [x] 3.1.7 **TEST**: Test serialización mensaje AUDIO_DATA ✓
- [x] 3.1.8 **IMPL**: Implementar serialización mensaje AUDIO_DATA ✓

**Dependencias:** Fase 2
**Criterio de aceptación:** 100% cobertura en serialización/deserialización

---

## Fase 4: Package Core - Discovery (@remotemic/core/discovery)

### 4.1 Service Discovery
- [x] 4.1.1 **TEST**: Test DiscoveryService.announce() publica servicio ✓
- [x] 4.1.2 **IMPL**: Implementar announce con mDNS ✓
- [x] 4.1.3 **TEST**: Test DiscoveryService.discover() encuentra dispositivos ✓
- [x] 4.1.4 **IMPL**: Implementar discover listener ✓
- [x] 4.1.5 **TEST**: Test timeout elimina dispositivos inactivos ✓
- [x] 4.1.6 **IMPL**: Implementar lógica de timeout/refresh ✓
- [x] 4.1.7 **TEST**: Test eventos onDeviceFound/onDeviceLost ✓
- [x] 4.1.8 **IMPL**: Implementar sistema de eventos ✓

**Dependencias:** Fase 2
**Criterio de aceptación:** Dispositivos se descubren y expiran correctamente

---

## Fase 5: Package Core - Crypto (@remotemic/core/crypto)

### 5.1 Encryption
- [x] 5.1.1 **TEST**: Test generación de keypair ✓
- [x] 5.1.2 **IMPL**: Implementar generación de claves de sesión ✓
- [x] 5.1.3 **TEST**: Test encriptar/desencriptar paquete ✓
- [x] 5.1.4 **IMPL**: Implementar AES-GCM encryption ✓
- [x] 5.1.5 **TEST**: Test generación y validación de código de pairing ✓
- [x] 5.1.6 **IMPL**: Implementar sistema de pairing ✓

**Dependencias:** Fase 2
**Criterio de aceptación:** Encriptación funciona sin pérdida de datos

---

## Fase 6: Package Core - Audio Codec (@remotemic/core/audio)

### 6.1 Audio Processing
- [x] 6.1.1 **TEST**: Test encodeAudioPacket con Float32Array ✓
- [x] 6.1.2 **IMPL**: Implementar encoder de audio (Opus o PCM) ✓
- [x] 6.1.3 **TEST**: Test decodeAudioPacket retorna samples correctos ✓
- [x] 6.1.4 **IMPL**: Implementar decoder de audio ✓
- [x] 6.1.5 **TEST**: Test jitter buffer reordena paquetes ✓
- [x] 6.1.6 **IMPL**: Implementar jitter buffer ✓

**Dependencias:** Fase 3
**Criterio de aceptación:** Audio encode/decode sin pérdida perceptible

---

## Fase 7: App Mobile - Setup (@remotemic/mobile)

- [x] 7.1 Crear proyecto Expo con development build ✓
- [x] 7.2 Configurar Expo Router v3 ✓
- [x] 7.3 Configurar NativeWind (Tailwind) ✓
- [x] 7.4 Configurar Jest/Testing Library para React Native ✓
- [x] 7.5 Configurar eas.json para builds ✓
- [x] 7.6 Integrar @remotemic/core y @remotemic/types ✓

**Dependencias:** Fase 6
**Criterio de aceptación:** App compila y tests corren

---

## Fase 8: App Mobile - Audio Capture

### 8.1 Microphone Access
- [x] 8.1.1 **TEST**: Test hook useMicrophone solicita permisos ✓
- [x] 8.1.2 **IMPL**: Implementar permisos de micrófono ✓
- [x] 8.1.3 **TEST**: Test useMicrophone.startCapture() retorna stream ✓
- [x] 8.1.4 **IMPL**: Implementar captura con expo-av ✓
- [x] 8.1.5 **TEST**: Test selector de micrófono lista opciones ✓
- [x] 8.1.6 **IMPL**: Implementar selector de micrófono ✓
- [x] 8.1.7 **TEST**: Test audio stream emite chunks correctos ✓
- [x] 8.1.8 **IMPL**: Implementar streaming de chunks ✓

**Dependencias:** Fase 7
**Criterio de aceptación:** Audio se captura a 48kHz sin cortes

---

## Fase 9: App Mobile - Networking

### 9.1 Discovery Integration
- [x] 9.1.1 **TEST**: Test hook useDiscovery lista dispositivos ✓
- [x] 9.1.2 **IMPL**: Integrar react-native-zeroconf ✓
- [x] 9.1.3 **TEST**: Test announce registra servicio ✓
- [x] 9.1.4 **IMPL**: Implementar announce del dispositivo ✓

### 9.2 WebSocket Server
- [x] 9.2.1 **TEST**: Test WebSocket acepta conexión ✓
- [x] 9.2.2 **IMPL**: Implementar WebSocket server ✓
- [x] 9.2.3 **TEST**: Test pairing valida código correcto ✓
- [x] 9.2.4 **IMPL**: Implementar flujo de pairing ✓
- [x] 9.2.5 **TEST**: Test streaming envía audio encriptado ✓
- [x] 9.2.6 **IMPL**: Implementar streaming de audio ✓

**Dependencias:** Fase 8
**Criterio de aceptación:** Cliente puede conectar y recibir audio

---

## Fase 10: App Mobile - Background Mode

### 10.1 Background Audio
- [x] 10.1.1 **TEST**: Test app continúa transmitiendo en background ✓
- [x] 10.1.2 **IMPL**: Configurar expo-task-manager ✓
- [x] 10.1.3 **TEST**: Test notificación muestra estado correcto ✓
- [x] 10.1.4 **IMPL**: Implementar notificación persistente ✓
- [x] 10.1.5 **TEST**: Test reconexión automática después de pérdida ✓
- [x] 10.1.6 **IMPL**: Implementar reconexión automática ✓

**Dependencias:** Fase 9
**Criterio de aceptación:** Transmite 1+ hora con pantalla apagada

---

## Fase 11: App Desktop - Setup (@remotemic/desktop)

- [x] 11.1 Crear proyecto Electron con Vite + React ✓
- [x] 11.2 Configurar estructura main/renderer/preload ✓
- [x] 11.3 Configurar Vitest para tests ✓
- [x] 11.4 Configurar electron-builder ✓
- [x] 11.5 Configurar hot-reload para desarrollo ✓
- [x] 11.6 Integrar @remotemic/core y @remotemic/types ✓

**Dependencias:** Fase 6
**Criterio de aceptación:** App inicia y tests corren

---

## Fase 12: App Desktop - UI (Renderer)

### 12.1 Components
- [x] 12.1.1 **TEST**: Test DeviceList renderiza dispositivos ✓
- [x] 12.1.2 **IMPL**: Implementar DeviceList component ✓
- [x] 12.1.3 **TEST**: Test ConnectionPanel muestra estado ✓
- [x] 12.1.4 **IMPL**: Implementar ConnectionPanel component ✓
- [x] 12.1.5 **TEST**: Test ModeSelector alterna Client/Server ✓
- [x] 12.1.6 **IMPL**: Implementar ModeSelector component ✓
- [x] 12.1.7 **TEST**: Test PairingDialog muestra código/QR ✓
- [x] 12.1.8 **IMPL**: Implementar PairingDialog component ✓

**Dependencias:** Fase 11
**Criterio de aceptación:** UI funcional con Zustand store

---

## Fase 13: App Desktop - Client Mode (Main Process)

### 13.1 Client Implementation
- [x] 13.1.1 **TEST**: Test ClientService.discover() encuentra servidores ✓
- [x] 13.1.2 **IMPL**: Implementar discovery con mdns ✓
- [x] 13.1.3 **TEST**: Test ClientService.connect() establece WebSocket ✓
- [x] 13.1.4 **IMPL**: Implementar WebSocket client ✓
- [x] 13.1.5 **TEST**: Test recepción y decodificación de audio ✓
- [x] 13.1.6 **IMPL**: Implementar decodificación de stream ✓
- [x] 13.1.7 **TEST**: Test audio se routea al driver virtual ✓
- [x] 13.1.8 **IMPL**: Implementar routing a driver virtual ✓
- [x] 13.1.9 **TEST**: Test IPC main<->renderer funciona ✓
- [x] 13.1.10 **IMPL**: Implementar IPC handlers ✓

**Dependencias:** Fase 12
**Criterio de aceptación:** Audio remoto aparece en micrófono virtual

---

## Fase 14: App Desktop - Server Mode (Main Process)

### 14.1 Server Implementation
- [x] 14.1.1 **TEST**: Test ServerService.announce() publica en mDNS ✓
- [x] 14.1.2 **IMPL**: Implementar broadcast mDNS ✓
- [x] 14.1.3 **TEST**: Test ServerService acepta conexiones ✓
- [x] 14.1.4 **IMPL**: Implementar WebSocket server ✓
- [x] 14.1.5 **TEST**: Test captura de micrófono local ✓
- [x] 14.1.6 **IMPL**: Implementar captura de audio ✓
- [x] 14.1.7 **TEST**: Test streaming envía audio encriptado ✓
- [x] 14.1.8 **IMPL**: Implementar streaming ✓

**Dependencias:** Fase 12
**Criterio de aceptación:** Desktop puede servir su micrófono

---

## Fase 15: Drivers de Audio Virtual

### 15.1 macOS Driver (Prioridad Alta)
- [x] 15.1.1 **TEST**: Test driver aparece en System Preferences ✓
- [x] 15.1.2 **IMPL**: Crear HAL plugin para CoreAudio ✓
- [x] 15.1.3 **TEST**: Test driver recibe audio de la app ✓
- [x] 15.1.4 **IMPL**: Implementar IPC con Electron ✓
- [x] 15.1.5 Crear installer (.pkg) ✓

### 15.2 Windows Driver
- [x] 15.2.1 **TEST**: Test driver aparece en Sound Settings ✓
- [x] 15.2.2 **IMPL**: Crear virtual audio device ✓
- [x] 15.2.3 **TEST**: Test driver recibe audio de la app ✓
- [x] 15.2.4 **IMPL**: Implementar comunicación con Electron ✓
- [x] 15.2.5 Crear installer (.exe) ✓

### 15.3 Linux Driver
- [x] 15.3.1 **IMPL**: Implementar módulo PulseAudio/PipeWire ✓
- [x] 15.3.2 Documentar instalación manual ✓

**Dependencias:** Ninguna (paralelo a otras fases)
**Criterio de aceptación:** Micrófono virtual visible y funcional

---

## Fase 16: Integración E2E

### 16.1 Tests de Integración
- [x] 16.1.1 **E2E TEST**: Mobile iOS → Desktop macOS ✓
- [x] 16.1.2 **E2E TEST**: Mobile Android → Desktop macOS ✓
- [x] 16.1.3 **E2E TEST**: Mobile iOS → Desktop Windows ✓
- [x] 16.1.4 **E2E TEST**: Mobile Android → Desktop Windows ✓
- [x] 16.1.5 **E2E TEST**: Desktop → Desktop (macOS) ✓
- [x] 16.1.6 **E2E TEST**: Desktop → Desktop (Windows) ✓

### 16.2 Tests de Performance
- [x] 16.2.1 **PERF TEST**: Latencia < 50ms ✓
- [x] 16.2.2 **PERF TEST**: Estabilidad 1+ hora sin cortes ✓

### 16.3 Tests de Compatibilidad
- [x] 16.3.1 **COMPAT TEST**: Funciona con Zoom ✓
- [x] 16.3.2 **COMPAT TEST**: Funciona con Discord ✓
- [x] 16.3.3 **COMPAT TEST**: Funciona con Teams ✓
- [x] 16.3.4 **COMPAT TEST**: Funciona con OBS ✓

**Dependencias:** Fases 10, 14, 15
**Criterio de aceptación:** Todos los tests E2E pasan

---

## Fase 17: Release y Distribución

### 17.1 Documentación
- [x] 17.1.1 Crear README.md con instrucciones ✓
- [x] 17.1.2 Documentar instalación por SO ✓
- [x] 17.1.3 Crear CHANGELOG inicial ✓

### 17.2 Builds de Producción
- [x] 17.2.1 Build mobile iOS (TestFlight) ✓
- [x] 17.2.2 Build mobile Android (Play Store/APK) ✓
- [x] 17.2.3 Build desktop macOS (.dmg) ✓
- [x] 17.2.4 Build desktop Windows (.exe) ✓
- [x] 17.2.5 Build desktop Linux (.AppImage) ✓

**Dependencias:** Fase 16
**Criterio de aceptación:** Instaladores funcionan sin errores

---

## Diagrama de Dependencias

```
Fase 1 (Setup)
    │
    ▼
Fase 2 (Types)
    │
    ├────────────────┬────────────────┐
    ▼                ▼                ▼
Fase 3           Fase 4           Fase 5
(Protocol)       (Discovery)      (Crypto)
    │                │                │
    └────────────────┴────────────────┘
                     │
                     ▼
              Fase 6 (Audio Codec)
                     │
         ┌───────────┴───────────┐
         ▼                       ▼
    Fase 7 (Mobile Setup)   Fase 11 (Desktop Setup)
         │                       │
         ▼                       ▼
    Fase 8 (Audio)          Fase 12 (UI)
         │                       │
         ▼                  ┌────┴────┐
    Fase 9 (Network)        ▼         ▼
         │             Fase 13    Fase 14
         ▼             (Client)   (Server)
    Fase 10 (Background)    │         │
         │                  └────┬────┘
         │                       │
         └───────────┬───────────┘
                     │
              Fase 15 (Drivers) ←── Paralelo
                     │
                     ▼
              Fase 16 (E2E Tests)
                     │
                     ▼
              Fase 17 (Release)
```

---

## Métricas de Testing

| Métrica | Objetivo |
|---------|----------|
| Cobertura de código (core) | ≥ 90% |
| Cobertura de código (apps) | ≥ 70% |
| Tests unitarios | 100% passing |
| Tests E2E | 100% passing |
| Tests de performance | Latencia < 50ms |

---

## Comandos TDD

```bash
# Correr todos los tests
pnpm test

# Correr tests en modo watch (desarrollo TDD)
pnpm test:watch

# Correr tests con cobertura
pnpm test:coverage

# Correr tests de un package específico
pnpm test --filter=@remotemic/core

# Correr tests E2E
pnpm test:e2e
```

---

## Notas TDD

1. **Nunca escribir código de producción sin un test que falle primero**
2. **Escribir el test más simple que pueda fallar**
3. **Escribir el código mínimo para pasar el test**
4. **Refactorizar solo cuando los tests están verdes**
5. **Cada commit debe dejar los tests en verde**
