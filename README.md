# Tabata Timer (React Native + Expo)

Aplicación móvil de entrenamiento por intervalos desarrollada con **React Native**, **TypeScript** y **Expo**, probada en dispositivo físico iOS (iPhone 13 Pro Max) mediante Expo Go.

> **Contexto del proyecto:** Ejercicio de aprendizaje práctico realizado durante mi primer año en **Técnico en Informática**, enfocado en comprender el ciclo de vida de componentes, manejo de estado con hooks, control de temporizadores y feedback nativo en dispositivos móviles.

## Funcionalidades principales

- **Gestión de fases de entrenamiento:** Preparación, Trabajo, Descanso y Descanso entre Tabatas, con transición automática por tiempo o avance manual mediante el botón **Saltar**.
- **Rondas y bloques repetibles:** Configuración personalizada de rondas por Tabata y repeticiones totales, con seguimiento en tiempo real (`Tabata X/Y · Ronda A/B`).
- **Validación y experiencia móvil:** Entradas en formato `MM:SS` con autocompletado a dos dígitos y cierre automático del teclado numérico en iOS al tocar fuera o confirmar cambios.
- **Feedback visual y háptico:** Código de colores dinámico según la fase activa, modo de lectura ampliada durante el conteo, mensaje de cierre (`¡Buen trabajo!`) y vibración nativa con `expo-haptics`.

## Stack tecnológico

- **Frontend móvil:** React Native + TypeScript
- **Entorno y pruebas:** Expo SDK 58 / Expo Go
- **Módulos nativos:** `expo-haptics`

## Cómo ejecutarlo en local

1. Clonar el repositorio:
   ```bash
   git clone [https://github.com/Shinobup/timer-gym-app.git](https://github.com/Shinobup/timer-gym-app.git)
   cd timer-gym-app
   ```
