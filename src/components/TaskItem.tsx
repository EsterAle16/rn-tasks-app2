import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import type { Task } from "../types";

type Props = {
  task: Task;
  onToggle(): void;
  onDelete(): void;
};

export default function TaskItem({ task, onToggle, onDelete }: Props) {
  return (
    <View style={styles.row} accessibilityRole="button">
      <Pressable
        onPress={onToggle}
        style={[styles.checkbox, task.completed && styles.checkboxOn]}
        accessibilityLabel={task.completed ? "Marcar como pendiente" : "Marcar como completada"}
        accessibilityState={{ checked: task.completed }}
      >
        {task.completed && <Text style={styles.checkmark}>✓</Text>}
      </Pressable>

      <Text style={[styles.title, task.completed && styles.completed]} numberOfLines={2}>
        {task.title}
      </Text>

      <Pressable onPress={onDelete} hitSlop={10} accessibilityLabel="Eliminar tarea">
        <Text style={styles.delete}>🗑️</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 6,
    borderColor: "#999",
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center"
  },
  checkboxOn: {
    backgroundColor: "#38bdf8",
    borderColor: "#38bdf8"
  },
  checkmark: {
    color: "#fff",
    fontWeight: "bold"
  },
  title: {
    flex: 1,
    fontSize: 16
  },
  completed: {
    textDecorationLine: "line-through",
    color: "#6b7280"
  },
  delete: {
    fontSize: 18
  }
});
