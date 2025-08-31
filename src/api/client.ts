import axios from "axios";
import { Platform } from "react-native";
import Constants from "expo-constants";

function resolveBaseURL() {
  // WEB: usa el mismo host que ves en la barra (localhost, 127.0.0.1, o tu IP)
  if (Platform.OS === "web") {
    const host = (typeof window !== "undefined" && window.location?.hostname) || "localhost";
    return `http://${host}:3030`;
  }

  // NATIVO (Expo Go / dispositivo): toma el host del dev server (tu IP local)
  const hostFromExpo =
    (Constants.expoConfig?.hostUri?.split(":")?.[0]) ||
    (Constants.manifest2 as any)?.extra?.expoClient?.hostUri?.split(":")?.[0];

  // si no pudo inferir, pon aquí manualmente tu IP local
  const host = hostFromExpo || "192.168.0.10";

  return `http://${host}:3030`;
}

export const api = axios.create({
  baseURL: resolveBaseURL(),
  timeout: 8000,
});
