import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  KeyboardAvoidingView,
  ScrollView,
  Keyboard,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import type { Task, Category } from "./src/types";
import TaskItem from "./src/components/TaskItem";
import { listTasks, createTask, setCompleted, deleteTask } from "./src/api/tasks";
import ConfirmDialog from "./src/components/ConfirmDialog";
import Toast from "./src/components/Toast";
import DateTimePicker from "@react-native-community/datetimepicker";


export default function App() {
  const [dueAt, setDueAt] = useState<Date | null>(null);
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  // Fallback para Web (input manual)
  const [dueAtLocal, setDueAtLocal] = useState(""); // "YYYY-MM-DDTHH:mm"

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const CATEGORIES: Category[] = ["todas", "trabajo", "personal"];
  const [filter, setFilter] = useState<Category>("todas");
  const [newCategory, setNewCategory] = useState<Category>("todas"); // para el modal de crear

  const tasksToRender = useMemo(
    () => tasks.filter(t => filter === "todas" || (t.category ?? "todas") === filter),
    [tasks, filter]
  );

  // Confirmación de borrado
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null);

  // Toast
  const [toast, setToast] = useState<{ msg: string; type?: "success" | "error" | "info" } | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const showToast = (msg: string, type: "success" | "error" | "info" = "info") => {
    setToast({ msg, type });
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 1600);
  };

  const sameId = (a: string | number, b: string | number) => String(a) === String(b);
  const titleValid = useMemo(() => title.trim().length >= 3, [title]);

  const formatDate = (d: Date | null) =>
    d ? d.toLocaleDateString() : "Elegir fecha";
  const formatTime = (d: Date | null) =>
    d ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Elegir hora";

  function mergeDateTime(base: Date | null, part: "date" | "time", value: Date) {
    const b = base ?? new Date();
    const d = new Date(b);
    if (part === "date") {
      d.setFullYear(value.getFullYear(), value.getMonth(), value.getDate());
    } else {
      d.setHours(value.getHours(), value.getMinutes(), 0, 0);
    }
    return d;
  }

  async function load() {
    setError(null);
    try {
      const data = await listTasks();
      setTasks(data);
    } catch {
      setError("No se pudieron cargar las tareas. Verifica el servidor API.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onRefresh() {
    setRefreshing(true);
    try {
      const data = await listTasks();
      setTasks(data);
    } catch {
      setError("Error al actualizar la lista.");
    } finally {
      setRefreshing(false);
    }
  }

  async function onCreate() {
    if (!titleValid) return;
    setCreating(true);
    try {
      const isoDue =
        Platform.OS === "web"
          ? (dueAtLocal ? new Date(dueAtLocal).toISOString() : undefined)
          : (dueAt ? dueAt.toISOString() : undefined);

      const t = await createTask(title.trim(), {
        category: newCategory,
        dueAt: isoDue,
      });

      setTasks(prev => [t, ...prev]);
      setTitle("");
      setDueAt(null);
      setDueAtLocal("");
      setCreateOpen(false);
      showToast("Tarea creada", "success");
    } catch {
      showToast("No se pudo crear la tarea", "error");
    } finally {
      setCreating(false);
    }
  }

  async function onToggle(task: Task) {
    // Optimista
    setTasks(prev => prev.map(t => (sameId(t.id, task.id) ? { ...t, completed: !t.completed } : t)));
    try {
      await setCompleted(task.id, !task.completed);
    } catch {
      // rollback
      setTasks(prev => prev.map(t => (sameId(t.id, task.id) ? { ...t, completed: task.completed } : t)));
      showToast("No se pudo actualizar el estado", "error");
    }
  }

  // Abrir confirmación (ya no usamos alert/confirm del sistema)
  function onAskDelete(task: Task) {
    setPendingDelete(task);
    setConfirmOpen(true);
  }

  // Confirmar borrado
  async function confirmDelete() {
    if (!pendingDelete) return;
    const snapshot = tasks;
    const idToRemove = pendingDelete.id;

    // quitar visualmente
    setTasks(curr => curr.filter(t => !sameId(t.id, idToRemove)));

    setConfirmOpen(false);
    setPendingDelete(null);

    try {
      await deleteTask(idToRemove);
      showToast("Tarea eliminada", "success");
    } catch {
      // rollback
      setTasks(snapshot);
      showToast("No se pudo eliminar la tarea", "error");
    }
  }

  const renderItem = ({ item }: { item: Task }) => (
    <TaskItem task={item} onToggle={() => onToggle(item)} onDelete={() => onAskDelete(item)} />
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <Text style={styles.h1}>Mis tareas</Text>

      {/* Tabs de categorías */}
      <View style={styles.tabs}>
        {CATEGORIES.map((cat) => {
          const active = filter === cat;
          const label = cat.charAt(0).toUpperCase() + cat.slice(1);
          return (
            <Pressable
              key={cat}
              onPress={() => setFilter(cat)}
              style={[styles.tab, active ? styles.tabActive : null]}
            >
              <Text style={[styles.tabText, active ? styles.tabTextActive : null]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>


      {error && <Text style={styles.error}>{error}</Text>}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text style={{ marginTop: 10 }}>Cargando...</Text>
        </View>
      ) : (
        
        <FlatList
          contentContainerStyle={{ padding: 16, gap: 12 }}
          data={tasksToRender}
          keyExtractor={(t) => String(t.id)}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.empty}>No hay tareas por ahora. ¡Crea una! ✨</Text>}
        />
      )}

      <Pressable
        style={styles.fab}
        onPress={() => { setNewCategory(filter); setCreateOpen(true); }}
        accessibilityLabel="Agregar tarea"
      >
        <Text style={styles.fabPlus}>＋</Text>
      </Pressable>

      {/* Modal Crear */}
      <Modal animationType="slide" transparent visible={createOpen} onRequestClose={() => setCreateOpen(false)}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0} // ajusta si tu header es más alto
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 12 }}
              >
                {/* --- TODO: pega aquí TODO tu contenido actual del modal ---
              (TextInput de título, tabs de Categoría, los chips / input de fecha/hora, 
               validación y los botones Cancelar/Crear)
          */}

                <Text style={styles.modalTitle}>Nueva tarea</Text>

                {/* Título */}
                <TextInput
                  placeholder="Título (mín. 3 caracteres)"
                  value={title}
                  onChangeText={setTitle}
                  autoFocus
                  style={[styles.input, !titleValid && title.length > 0 && styles.inputError]}
                  onSubmitEditing={() => titleValid && onCreate()}
                  returnKeyType="done"
                />

                {/* Categoría */}
                <Text style={{ fontWeight: "700", marginTop: 10, marginBottom: 6 }}>Categoría</Text>
                <View style={styles.tabs}>
                  {CATEGORIES.map((cat) => {
                    const active = newCategory === cat;
                    const label = cat.charAt(0).toUpperCase() + cat.slice(1);
                    return (
                      <Pressable
                        key={cat}
                        onPress={() => setNewCategory(cat)}
                        style={[styles.tab, active ? styles.tabActive : null]}
                      >
                        <Text style={[styles.tabText, active ? styles.tabTextActive : null]}>{label}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Fecha y hora (opcional) */}
                <Text style={{ fontWeight: "700", marginTop: 10, marginBottom: 6 }}>Fecha y hora (opcional)</Text>

                {Platform.OS === "web" ? (
                  <View style={{ gap: 8 }}>
                    {/* @ts-ignore: elemento DOM para web */}
                    <input
                      type="datetime-local"
                      value={dueAtLocal}
                      onChange={(e) => setDueAtLocal((e.target as HTMLInputElement).value)}
                      style={{ ...(styles.webDateInput as any), outline: "none" } as any}
                    />
                    {dueAtLocal ? (
                      <Pressable onPress={() => setDueAtLocal("")} style={styles.chipClear}>
                        <Text>Quitar</Text>
                      </Pressable>
                    ) : null}
                  </View>
                ) : (
                  <>
                    <View style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
                      <Pressable onPress={() => setShowDate(true)} style={styles.chip}>
                        <Text>{formatDate(dueAt)}</Text>
                      </Pressable>
                      <Pressable onPress={() => setShowTime(true)} style={styles.chip}>
                        <Text>{formatTime(dueAt)}</Text>
                      </Pressable>
                      {dueAt && (
                        <Pressable onPress={() => setDueAt(null)} style={styles.chipClear}>
                          <Text>Quitar</Text>
                        </Pressable>
                      )}
                    </View>

                    {showDate && (
                      <DateTimePicker
                        value={dueAt ?? new Date()}
                        mode="date"
                        display="default"
                        onChange={(_, sel) => {
                          setShowDate(false);
                          if (sel) setDueAt(prev => mergeDateTime(prev, "date", sel));
                        }}
                      />
                    )}

                    {showTime && (
                      <DateTimePicker
                        value={dueAt ?? new Date()}
                        mode="time"
                        display="default"
                        onChange={(_, sel) => {
                          setShowTime(false);
                          if (sel) setDueAt(prev => mergeDateTime(prev, "time", sel));
                        }}
                      />
                    )}
                  </>
                )}

                {!titleValid && title.length > 0 && (
                  <Text style={styles.helper}>El título debe tener al menos 3 caracteres.</Text>
                )}

                <View style={styles.modalRow}>
                  <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => setCreateOpen(false)}>
                    <Text style={styles.btnGhostText}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.btn, !titleValid || creating ? styles.btnDisabled : styles.btnPrimary]}
                    disabled={!titleValid || creating}
                    onPress={onCreate}
                  >
                    {creating ? <ActivityIndicator /> : <Text style={styles.btnPrimaryText}>Crear</Text>}
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Confirmación de borrado */}
      <ConfirmDialog
        visible={confirmOpen}
        title="Confirmar eliminación"
        message={`¿Eliminar "${pendingDelete?.title ?? ""}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={confirmDelete}
        onCancel={() => { setConfirmOpen(false); setPendingDelete(null); }}
      />

      {/* Toast */}
      <Toast visible={toastVisible} message={toast?.msg ?? ""} type={toast?.type} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  h1: { fontSize: 24, fontWeight: "700", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  error: { color: "#b91c1c", backgroundColor: "#fee2e2", padding: 8, margin: 16, borderRadius: 8 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 40 },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#22c55e",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6
  },
  fabPlus: { color: "white", fontSize: 28, marginTop: -2 },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16
  },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16
  },
  inputError: { borderColor: "#ef4444" },
  helper: { color: "#ef4444", marginTop: 6 },

  modalRow: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "flex-end",
    marginTop: 14
  },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10
  },
  btnPrimary: { backgroundColor: "#0ea5e9" },
  btnPrimaryText: { color: "#fff", fontWeight: "700" },
  btnGhost: { backgroundColor: "#f3f4f6" },
  btnGhostText: { color: "#111827", fontWeight: "600" },
  btnDisabled: { backgroundColor: "#93c5fd" },

  tabs: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    flexWrap: "wrap",
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#e5e7eb",
  },
  tabActive: {
    backgroundColor: "#0ea5e9",
  },
  tabText: {
    color: "#111827",
    fontWeight: "600",
  },
  tabTextActive: {
    color: "#fff",
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",

  },
  chipClear: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#fee2e2",
    alignItems: "center",
    justifyContent: "center",
  },

  webDateInput: {
    width: "100%",      // permite encoger en pantallas estrechas
    maxWidth: 360,      // <-- límite superior (ajusta a gusto: 320/340/380)
    minWidth: 260,      // opcional, para que no quede demasiado chico
    alignSelf: "flex-start", // evita que intente crecer al ancho del padre
    padding: 10,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    fontSize: 16,
  },


});
