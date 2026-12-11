# Tabata Timer (React Native + Expo)

Proyecto de práctica personal desarrollado con **React Native**, **TypeScript** y **Expo** para explorar el flujo de desarrollo móvil multiplataforma, manejo de estado con hooks y pruebas en dispositivo real (iPhone a través de Expo Go).

> **Nota de práctica:** Este proyecto es un ejercicio de aprendizaje y experimentación para entender cómo funciona el ecosistema de React Native y Expo en la práctica (ciclo de componentes, timers, estilos, dependencias nativas y pruebas en teléfono). No pretende ser un producto comercial terminado.

## ¿Qué implementa?

- **Fases de entrenamiento:** Preparación, Trabajo, Descanso y Descanso entre Tabatas, con transición automática o manual mediante el botón **Saltar**.
- **Rondas y repeticiones:** Configuración de rondas por Tabata y cantidad de repeticiones de Tabata, con contador en vivo (`Tabata X/Y · Ronda A/B`).
- **Formato `MM:SS` y validación:** Entradas de minutos y segundos con formateo a dos dígitos y cierre de teclado al tocar fuera o aplicar cambios.
- **Feedback visual y háptico:** Colores distintos por fase, modo enfocado ocultando ajustes mientras el temporizador está activo, mensaje final `¡Buen trabajo!` y vibración con `expo-haptics` en dispositivos compatibles.

## Stack utilizado

- React Native + TypeScript
- Expo / Expo Go
- `expo-haptics`
