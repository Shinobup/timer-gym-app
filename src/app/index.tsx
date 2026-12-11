import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

type Fase = "PREPARACION" | "TRABAJO" | "DESCANSO" | "PAUSA_TABATA";

export default function App() {
  const [fase, setFase] = useState<Fase>("PREPARACION");
  const [segundos, setSegundos] = useState(10);
  const [activo, setActivo] = useState(false);
  const [finalizado, setFinalizado] = useState(false);

  const [prepSegundos, setPrepSegundos] = useState(10);
  const [trabajoSegundos, setTrabajoSegundos] = useState(120); // 02:00
  const [descansoSegundos, setDescansoSegundos] = useState(30); // 00:30
  const [pausaTabataSegundos, setPausaTabataSegundos] = useState(60); // 01:00

  const [rondasTotales, setRondasTotales] = useState(10);
  const [rondaActual, setRondaActual] = useState(1);

  const [tabatasTotales, setTabatasTotales] = useState(2);
  const [tabataActual, setTabataActual] = useState(1);

  // Inputs [MM] : [SS]
  const [prepMin, setPrepMin] = useState("00");
  const [prepSeg, setPrepSeg] = useState("10");

  const [trabajoMin, setTrabajoMin] = useState("02");
  const [trabajoSeg, setTrabajoSeg] = useState("00");

  const [descansoMin, setDescansoMin] = useState("00");
  const [descansoSeg, setDescansoSeg] = useState("30");

  const [pausaMin, setPausaMin] = useState("01");
  const [pausaSeg, setPausaSeg] = useState("00");

  const [inputRondas, setInputRondas] = useState("10");
  const [inputRepetirTabata, setInputRepetirTabata] = useState("2");

  const vibrarCambio = async (tipo: "suave" | "fuerte") => {
    try {
      if (tipo === "fuerte") {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        );
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch {
      // En web o simuladores sin hápticos simplemente se omite
    }
  };

  const formatearDosDigitos = (valor: string, setter: (v: string) => void) => {
    const limpio = valor.replace(/[^0-9]/g, "");
    if (!limpio) {
      setter("00");
      return;
    }
    setter(limpio.slice(-2).padStart(2, "0"));
  };

  const iniciarDesdeCero = (
    prep: number,
    trab: number,
    desc: number,
    pausa: number,
    rondas: number,
    repeticiones: number,
  ) => {
    setActivo(false);
    setFinalizado(false);
    setPrepSegundos(prep);
    setTrabajoSegundos(trab);
    setDescansoSegundos(desc);
    setPausaTabataSegundos(pausa);
    setRondasTotales(rondas);
    setRondaActual(1);
    setTabatasTotales(repeticiones);
    setTabataActual(1);

    if (prep > 0) {
      setFase("PREPARACION");
      setSegundos(prep);
    } else {
      setFase("TRABAJO");
      setSegundos(trab);
    }
  };

  const aplicarConfiguracion = () => {
    Keyboard.dismiss();

    const prep =
      (parseInt(prepMin, 10) || 0) * 60 + (parseInt(prepSeg, 10) || 0);
    const trab =
      (parseInt(trabajoMin, 10) || 0) * 60 + (parseInt(trabajoSeg, 10) || 0);
    const desc =
      (parseInt(descansoMin, 10) || 0) * 60 + (parseInt(descansoSeg, 10) || 0);
    const pausa =
      (parseInt(pausaMin, 10) || 0) * 60 + (parseInt(pausaSeg, 10) || 0);
    const rondas = Math.max(1, parseInt(inputRondas, 10) || 1);
    const repeticiones = Math.max(1, parseInt(inputRepetirTabata, 10) || 1);

    if (trab > 0 && desc > 0) {
      iniciarDesdeCero(prep, trab, desc, pausa, rondas, repeticiones);
    }
  };

  const avanzarSiguienteFase = () => {
    if (finalizado) return;

    if (fase === "PREPARACION") {
      vibrarCambio("suave");
      setFase("TRABAJO");
      setSegundos(trabajoSegundos);
    } else if (fase === "TRABAJO") {
      vibrarCambio("suave");
      setFase("DESCANSO");
      setSegundos(descansoSegundos);
    } else if (fase === "DESCANSO") {
      if (rondaActual < rondasTotales) {
        vibrarCambio("suave");
        setRondaActual((r) => r + 1);
        setFase("TRABAJO");
        setSegundos(trabajoSegundos);
      } else if (tabataActual < tabatasTotales) {
        vibrarCambio("suave");
        if (pausaTabataSegundos > 0) {
          setFase("PAUSA_TABATA");
          setSegundos(pausaTabataSegundos);
        } else {
          setTabataActual((t) => t + 1);
          setRondaActual(1);
          setFase("TRABAJO");
          setSegundos(trabajoSegundos);
        }
      } else {
        vibrarCambio("fuerte");
        setActivo(false);
        setFinalizado(true);
      }
    } else if (fase === "PAUSA_TABATA") {
      vibrarCambio("suave");
      setTabataActual((t) => t + 1);
      setRondaActual(1);
      setFase("TRABAJO");
      setSegundos(trabajoSegundos);
    }
  };

  useEffect(() => {
    let intervalo: ReturnType<typeof setInterval> | null = null;

    if (activo && segundos > 0) {
      intervalo = setInterval(() => {
        setSegundos((seg) => seg - 1);
      }, 1000);
    } else if (segundos === 0 && !finalizado) {
      avanzarSiguienteFase();
    }

    return () => {
      if (intervalo) clearInterval(intervalo);
    };
  }, [
    activo,
    segundos,
    finalizado,
    fase,
    rondaActual,
    rondasTotales,
    tabataActual,
    tabatasTotales,
    trabajoSegundos,
    descansoSegundos,
    pausaTabataSegundos,
  ]);

  const toggleTimer = () => {
    if (finalizado) return;
    Keyboard.dismiss();
    setActivo(!activo);
  };

  const resetTimer = () => {
    Keyboard.dismiss();
    iniciarDesdeCero(
      prepSegundos,
      trabajoSegundos,
      descansoSegundos,
      pausaTabataSegundos,
      rondasTotales,
      tabatasTotales,
    );
  };

  const formatoTiempo = () => {
    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    return `${min < 10 ? "0" : ""}${min}:${seg < 10 ? "0" : ""}${seg}`;
  };

  const colorPorFase =
    fase === "PREPARACION"
      ? styles.colorPrep
      : fase === "TRABAJO"
        ? styles.colorTrabajo
        : fase === "DESCANSO"
          ? styles.colorDescanso
          : styles.colorPausa;

  const fondoBotonPorFase =
    fase === "PREPARACION"
      ? styles.bgPrep
      : fase === "TRABAJO"
        ? styles.bgTrabajo
        : fase === "DESCANSO"
          ? styles.bgDescanso
          : styles.bgPausa;

  const textoFase =
    fase === "PREPARACION"
      ? "PREPARACIÓN"
      : fase === "TRABAJO"
        ? "TRABAJO"
        : fase === "DESCANSO"
          ? "DESCANSO"
          : "DESCANSO ENTRE TABATAS";

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <Text style={styles.contadorTexto}>
          Tabata {tabataActual}/{tabatasTotales} · Ronda {rondaActual}/
          {rondasTotales}
        </Text>

        {finalizado ? (
          <Text style={styles.mensajeFin}>¡Buen trabajo!</Text>
        ) : (
          <Text style={[styles.faseTexto, colorPorFase]}>{textoFase}</Text>
        )}

        <Text
          style={[
            styles.timerText,
            activo ? styles.timerActivo : null,
            colorPorFase,
          ]}
        >
          {formatoTiempo()}
        </Text>

        {!activo && (
          <View style={styles.configBloque}>
            <View style={styles.fila}>
              <Text style={styles.etiqueta}>Preparación</Text>
              <TextInput
                style={styles.input}
                value={prepMin}
                onChangeText={setPrepMin}
                onBlur={() => formatearDosDigitos(prepMin, setPrepMin)}
                keyboardType="numeric"
                maxLength={2}
                placeholder="MM"
                placeholderTextColor="#7f8c8d"
              />
              <Text style={styles.dosPuntos}>:</Text>
              <TextInput
                style={styles.input}
                value={prepSeg}
                onChangeText={setPrepSeg}
                onBlur={() => formatearDosDigitos(prepSeg, setPrepSeg)}
                keyboardType="numeric"
                maxLength={2}
                placeholder="SS"
                placeholderTextColor="#7f8c8d"
              />
            </View>

            <View style={styles.fila}>
              <Text style={styles.etiqueta}>Trabajo</Text>
              <TextInput
                style={styles.input}
                value={trabajoMin}
                onChangeText={setTrabajoMin}
                onBlur={() => formatearDosDigitos(trabajoMin, setTrabajoMin)}
                keyboardType="numeric"
                maxLength={2}
                placeholder="MM"
                placeholderTextColor="#7f8c8d"
              />
              <Text style={styles.dosPuntos}>:</Text>
              <TextInput
                style={styles.input}
                value={trabajoSeg}
                onChangeText={setTrabajoSeg}
                onBlur={() => formatearDosDigitos(trabajoSeg, setTrabajoSeg)}
                keyboardType="numeric"
                maxLength={2}
                placeholder="SS"
                placeholderTextColor="#7f8c8d"
              />
            </View>

            <View style={styles.fila}>
              <Text style={styles.etiqueta}>Descanso</Text>
              <TextInput
                style={styles.input}
                value={descansoMin}
                onChangeText={setDescansoMin}
                onBlur={() => formatearDosDigitos(descansoMin, setDescansoMin)}
                keyboardType="numeric"
                maxLength={2}
                placeholder="MM"
                placeholderTextColor="#7f8c8d"
              />
              <Text style={styles.dosPuntos}>:</Text>
              <TextInput
                style={styles.input}
                value={descansoSeg}
                onChangeText={setDescansoSeg}
                onBlur={() => formatearDosDigitos(descansoSeg, setDescansoSeg)}
                keyboardType="numeric"
                maxLength={2}
                placeholder="SS"
                placeholderTextColor="#7f8c8d"
              />
            </View>

            <View style={styles.fila}>
              <Text style={styles.etiqueta}>Pausa Tab.</Text>
              <TextInput
                style={styles.input}
                value={pausaMin}
                onChangeText={setPausaMin}
                onBlur={() => formatearDosDigitos(pausaMin, setPausaMin)}
                keyboardType="numeric"
                maxLength={2}
                placeholder="MM"
                placeholderTextColor="#7f8c8d"
              />
              <Text style={styles.dosPuntos}>:</Text>
              <TextInput
                style={styles.input}
                value={pausaSeg}
                onChangeText={setPausaSeg}
                onBlur={() => formatearDosDigitos(pausaSeg, setPausaSeg)}
                keyboardType="numeric"
                maxLength={2}
                placeholder="SS"
                placeholderTextColor="#7f8c8d"
              />
            </View>

            <View style={styles.fila}>
              <Text style={styles.etiqueta}>Rondas</Text>
              <TextInput
                style={styles.input}
                value={inputRondas}
                onChangeText={setInputRondas}
                keyboardType="numeric"
                maxLength={2}
              />
              <Text style={styles.etiquetaCorta}>Repetir Tabata</Text>
              <TextInput
                style={styles.input}
                value={inputRepetirTabata}
                onChangeText={setInputRepetirTabata}
                keyboardType="numeric"
                maxLength={2}
              />
            </View>

            <TouchableOpacity
              style={styles.botonAplicar}
              onPress={aplicarConfiguracion}
            >
              <Text style={styles.textoAplicar}>Aplicar</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.botones}>
          <TouchableOpacity
            style={[styles.boton, fondoBotonPorFase]}
            onPress={toggleTimer}
          >
            <Text style={styles.textoBoton}>
              {activo ? "Pausar" : "Iniciar"}
            </Text>
          </TouchableOpacity>

          {!finalizado && (
            <TouchableOpacity
              style={[styles.boton, styles.botonSaltar]}
              onPress={avanzarSiguienteFase}
            >
              <Text style={styles.textoBoton}>Saltar</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.boton, styles.botonReset]}
            onPress={resetTimer}
          >
            <Text style={styles.textoBoton}>Reset</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212", // Fondo oscuro Uchiha
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  contadorTexto: {
    color: "#bdc3c7",
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 4,
  },
  faseTexto: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 6,
    letterSpacing: 2,
  },
  mensajeFin: {
    color: "#2ed573",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 6,
    letterSpacing: 1,
  },
  timerText: {
    fontSize: 80,
    fontWeight: "bold",
    marginBottom: 18,
  },
  timerActivo: {
    fontSize: 104,
  },
  colorPrep: {
    color: "#ffa502", // Amarillo preparación
  },
  colorTrabajo: {
    color: "#2ed573", // Verde trabajo
  },
  colorDescanso: {
    color: "#ff4757", // Rojo descanso
  },
  colorPausa: {
    color: "#1e90ff", // Azul descanso entre Tabatas
  },
  bgPrep: {
    backgroundColor: "#ffa502",
  },
  bgTrabajo: {
    backgroundColor: "#2ed573",
  },
  bgDescanso: {
    backgroundColor: "#ff4757",
  },
  bgPausa: {
    backgroundColor: "#1e90ff",
  },
  configBloque: {
    alignItems: "center",
    gap: 8,
    marginBottom: 22,
  },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  etiqueta: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "bold",
    width: 96,
  },
  etiquetaCorta: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "bold",
    marginLeft: 6,
  },
  input: {
    backgroundColor: "#1e272e",
    color: "#ffffff",
    width: 48,
    paddingVertical: 7,
    borderRadius: 8,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "bold",
  },
  dosPuntos: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "bold",
  },
  botonAplicar: {
    backgroundColor: "#3742fa",
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 8,
    marginTop: 4,
  },
  textoAplicar: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "bold",
  },
  botones: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 14,
  },
  boton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  botonSaltar: {
    backgroundColor: "#3742fa",
  },
  botonReset: {
    backgroundColor: "#2f3542",
  },
  textoBoton: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
