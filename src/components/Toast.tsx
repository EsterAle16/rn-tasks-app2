import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

type Props = {
    visible: boolean;
    message: string;
    type?: "success" | "error" | "info";
};

export default function Toast({ visible, message, type = "info" }: Props) {
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(-10)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(opacity, { toValue: visible ? 1 : 0, duration: 180, useNativeDriver: true }),
            Animated.timing(translateY, { toValue: visible ? 0 : -10, duration: 180, useNativeDriver: true })
        ]).start();
    }, [visible]);

    const bg =
        type === "success" ? "#16a34a" :
            type === "error" ? "#ef4444" :
                "#0ea5e9";

    return (
        <View pointerEvents="none" style={styles.container}>
            <Animated.View style={[styles.toast, { backgroundColor: bg, opacity, transform: [{ translateY }] }]}>
                <Text style={styles.text}>{message}</Text>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        top: 50,
        left: 0,
        right: 0,
        alignItems: "center",
        zIndex: 999
    },
    toast: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6
    },
    text: { color: "#fff", fontWeight: "700" }
});
