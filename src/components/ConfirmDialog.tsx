import React from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";

type Props = {
    visible: boolean;
    title?: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onCancel: () => void;
};

export default function ConfirmDialog({
    visible,
    title = "Confirmar",
    message,
    confirmText = "Eliminar",
    cancelText = "Cancelar",
    onConfirm,
    onCancel
}: Props) {
    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
            <View style={styles.backdrop}>
                <View style={styles.card} accessibilityRole="alert">
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    <View style={styles.row}>
                        <Pressable style={[styles.btn, styles.ghost]} onPress={onCancel} accessibilityLabel={cancelText}>
                            <Text style={styles.ghostText}>{cancelText}</Text>
                        </Pressable>

                        <Pressable style={[styles.btn, styles.danger]} onPress={onConfirm} accessibilityLabel={confirmText}>
                            <Text style={styles.dangerText}>{confirmText}</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.35)",
        alignItems: "center",
        justifyContent: "center",
        padding: 16
    },
    card: {
        width: "100%",
        maxWidth: 420,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 18,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 6
    },
    title: { fontSize: 18, fontWeight: "700", marginBottom: 8 },
    message: { fontSize: 16, color: "#111827" },
    row: { flexDirection: "row", gap: 12, justifyContent: "flex-end", marginTop: 16 },
    btn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
    ghost: { backgroundColor: "#f3f4f6" },
    ghostText: { color: "#111827", fontWeight: "600" },
    danger: { backgroundColor: "#ef4444" },
    dangerText: { color: "#fff", fontWeight: "700" }
});
