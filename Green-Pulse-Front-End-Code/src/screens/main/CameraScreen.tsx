import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    ActivityIndicator,
    Alert,
    Platform,
    Animated,
    Easing,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '../../theme/icons';

export default function CameraScreen({ navigation }: any) {
    const [permission, requestPermission] = useCameraPermissions();
    const [facing, setFacing] = useState<'back' | 'front'>('back');
    const [flashOn, setFlashOn] = useState(false);
    const [isCapturing, setIsCapturing] = useState(false);

    const cameraRef = useRef<CameraView>(null);
    const videoRef = useRef<any>(null);
    const canvasRef = useRef<any>(null);

    const insets = useSafeAreaInsets();

    // Animations
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const scannerAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (Platform.OS === 'web') {
            setupWebCamera();
        }
        
        // Shutter pulse loop
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true, easing: Easing.ease }),
                Animated.timing(pulseAnim, { toValue: 1.0,  duration: 1000, useNativeDriver: true, easing: Easing.ease }),
            ])
        ).start();

        // AI Scanner line loop
        Animated.loop(
            Animated.sequence([
                Animated.timing(scannerAnim, { toValue: 1, duration: 2500, useNativeDriver: true, easing: Easing.inOut(Easing.quad) }),
                Animated.timing(scannerAnim, { toValue: 0, duration: 2500, useNativeDriver: true, easing: Easing.inOut(Easing.quad) }),
            ])
        ).start();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const setupWebCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) videoRef.current.srcObject = stream;
        } catch (err) {
            console.error('Error accessing camera:', err);
        }
    };

    const handleClose = () => {
        if (navigation && navigation.goBack) navigation.goBack();
    };

    const toggleCameraFacing = () => {
        setFacing(current => (current === 'back' ? 'front' : 'back'));
    };

    // Torch toggle — keeps a continuous light on so eco-actions can be captured
    // clearly in low light (the AI rejects photos that are too dark).
    const toggleFlash = () => {
        setFlashOn(current => !current);
    };

    // ─── Camera Capture ───────────────────────────────────────────────────────
    const handleCapture = async () => {
        if (isCapturing) return;
        const { points } = navigation.getState().routes.find((r: any) => r.name === 'Camera')?.params || {};

        if (Platform.OS === 'web') {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (video && canvas) {
                const context = canvas.getContext('2d');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg');
                navigation.navigate('PhotoPreview', { photoUri: dataUrl, points });
            }
            return;
        }

        if (cameraRef.current) {
            setIsCapturing(true);
            try {
                const photo = await cameraRef.current.takePictureAsync({
                    quality: 0.85,
                    base64: false,
                    exif: false,
                });
                if (navigation && navigation.navigate && photo) {
                    navigation.navigate('PhotoPreview', { photoUri: photo.uri, points });
                }
            } catch (error) {
                console.error('Failed to take photo', error);
                Alert.alert('Capture Failed', 'Could not take photo. Please try again.');
            } finally {
                setIsCapturing(false);
            }
        }
    };

    // Gallery uploads are intentionally disabled: eco-actions must be captured
    // live with the in-app camera so users can't submit downloaded internet images.

    // ─── Permission Denied State ─────────────────────────────────────────────
    if (Platform.OS !== 'web') {
        if (!permission) {
            // Permissions still loading
            return (
                <View style={styles.container}>
                    <ActivityIndicator size="large" color="#38ad32" style={{ flex: 1 }} />
                </View>
            );
        }

        if (!permission.granted) {
            return (
                <View style={styles.permissionContainer}>
                    <StatusBar barStyle="dark-content" backgroundColor="#F0FFF4" />
                    <View style={[styles.permissionSafeArea, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
                        <TouchableOpacity style={styles.permCloseButton} onPress={handleClose}>
                            <AppIcon name="close" size={16} color="#14532D" />
                        </TouchableOpacity>

                        <View style={styles.permContent}>
                            <View style={styles.permIconCircle}>
                                <AppIcon name="camera" size={48} color="#14532D" />
                            </View>
                            <Text style={styles.permTitle}>Camera Access Needed</Text>
                            <Text style={styles.permSubtitle}>
                                GreenPulse needs camera access to capture your eco-actions for AI verification and reward processing.
                            </Text>

                            <TouchableOpacity style={styles.permButton} onPress={requestPermission}>
                                <Text style={styles.permButtonText}>Allow Camera Access</Text>
                            </TouchableOpacity>

                            <Text style={styles.permOrText}>
                                Photos must be taken live with the camera to earn rewards.
                            </Text>
                        </View>
                    </View>
                </View>
            );
        }
    }

    // ─── Main Camera UI ───────────────────────────────────────────────────────
    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />

            {/* Camera Viewport */}
            <View style={styles.cameraViewport}>
                {Platform.OS === 'web' ? (
                    <View style={styles.webCameraContainer}>
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <canvas ref={canvasRef} style={{ display: 'none' }} />
                    </View>
                ) : (
                    <CameraView
                        ref={cameraRef}
                        style={styles.cameraFrame}
                        facing={facing}
                        autofocus="on"
                        enableTorch={flashOn}
                        flash={flashOn ? 'on' : 'off'}
                    />
                )}
                {/* Vignette Overlay */}
                <View style={styles.vignetteOverlay} />
            </View>

            {/* UI Overlay Layer */}
            <View style={[styles.overlayLayer, { paddingTop: Math.max(insets.top, 20), paddingBottom: Math.max(insets.bottom, 20) }]}>

                {/* Top Bar */}
                <View style={styles.topBar}>
                    <TouchableOpacity style={styles.iconButton} onPress={handleClose} activeOpacity={0.7}>
                        <AppIcon name="close" size={20} color="#FFFFFF" />
                    </TouchableOpacity>

                    <View style={styles.aiBadgeTop}>
                        <Text style={styles.aiBadgeDot}>●</Text>
                        <Text style={styles.aiBadgeText}>ZARA VISION AI</Text>
                    </View>

                    <View style={styles.topRightGroup}>
                        <TouchableOpacity
                            style={[styles.iconButton, flashOn && styles.iconButtonActive]}
                            onPress={toggleFlash}
                            activeOpacity={0.7}
                        >
                            <AppIcon
                                name={flashOn ? 'flash' : 'flash-off'}
                                size={20}
                                color={flashOn ? '#FDE68A' : '#FFFFFF'}
                            />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.iconButton} onPress={toggleCameraFacing} activeOpacity={0.7}>
                            <AppIcon name="camera-flip" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Framing Guide */}
                <View style={styles.framingContainer}>
                    <View style={styles.framingBox}>
                        {/* Corner Indicators */}
                        <View style={[styles.corner, styles.cornerTL]} />
                        <View style={[styles.corner, styles.cornerTR]} />
                        <View style={[styles.corner, styles.cornerBL]} />
                        <View style={[styles.corner, styles.cornerBR]} />

                        {/* Scanner Line Animation */}
                        <Animated.View style={[styles.scannerLaser, {
                            transform: [{
                                translateY: scannerAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [-140, 140] // Sweeps across the 280px framing box
                                })
                            }]
                        }]} />

                        {/* Center Target */}
                        <View style={styles.targetCrosshair}>
                            <View style={styles.targetHorizontal} />
                            <View style={styles.targetVertical} />
                        </View>
                    </View>

                    {/* Instruction Overlay */}
                    <View style={styles.instructionContainer}>
                        <View style={styles.instructionGlass}>
                            <AppIcon name="robot-happy" size={24} color="#FFFFFF" style={styles.instructionIcon} />
                            <View>
                                <Text style={styles.instructionTitle}>Center the eco-action</Text>
                                <Text style={styles.instructionDesc}>AI requires clear lighting</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Bottom Controls */}
                <View style={styles.bottomControls}>
                    <View style={styles.controlsRow}>

                        {/* Spacer (gallery upload disabled — camera-only for live verification) */}
                        <View style={styles.sideSpacer} />

                        {/* Shutter Button */}
                        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                            <TouchableOpacity
                                style={[styles.shutterButton, isCapturing && { opacity: 0.6 }]}
                                onPress={handleCapture}
                                activeOpacity={0.8}
                                disabled={isCapturing}
                            >
                                {isCapturing ? (
                                    <ActivityIndicator size="large" color="#4ADE80" />
                                ) : (
                                    <View style={styles.shutterInner}>
                                        <View style={styles.shutterCore} />
                                    </View>
                                )}
                            </TouchableOpacity>
                        </Animated.View>

                        {/* Spacer (keeps shutter centered) */}
                        <View style={styles.sideSpacer} />
                    </View>

                    {/* Bottom hint */}
                    <Text style={styles.hintText}>Tap the shutter to capture your eco-action live</Text>
                </View>

            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    // ── Permission Screen ──
    permissionContainer: {
        flex: 1,
        backgroundColor: '#F0FFF4',
    },
    permissionSafeArea: {
        flex: 1,
    },
    permCloseButton: {
        marginTop: 16,
        marginLeft: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(20, 83, 45, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    permCloseText: {
        color: '#14532D',
        fontSize: 16,
        fontWeight: '900',
    },
    permContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
        gap: 16,
    },
    permIconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(74, 222, 128, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    permIconText: {
        fontSize: 48,
    },
    permTitle: {
        fontSize: 26,
        fontWeight: '900',
        color: '#14532D',
        textAlign: 'center',
        letterSpacing: -0.5,
    },
    permSubtitle: {
        fontSize: 16,
        color: '#166534',
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 8,
        fontWeight: '500',
        opacity: 0.8,
    },
    permButton: {
        width: '100%',
        paddingVertical: 16,
        backgroundColor: '#14532D',
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
    },
    permButtonSecondary: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: '#14532D',
    },
    permButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    permButtonTextSecondary: {
        color: '#14532D',
        fontSize: 18,
        fontWeight: '800',
    },
    permOrText: {
        color: '#166534',
        fontSize: 14,
        fontWeight: '600',
        opacity: 0.7,
    },

    // ── Camera Screen ──
    container: {
        flex: 1,
        backgroundColor: '#171d14',
    },
    cameraViewport: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 0,
    },
    webCameraContainer: {
        flex: 1,
        backgroundColor: '#000',
    },
    cameraFrame: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
    },
    vignetteOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(23, 29, 20, 0.35)',
    },
    overlayLayer: {
        flex: 1,
        zIndex: 10,
        justifyContent: 'space-between',
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
    },
    aiBadgeTop: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(20, 83, 45, 0.7)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(74, 222, 128, 0.5)',
    },
    aiBadgeDot: {
        color: '#4ADE80',
        fontSize: 10,
        marginRight: 6,
    },
    aiBadgeText: {
        color: '#4ADE80',
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 1,
    },
    topRightGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconButton: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: 'rgba(10, 20, 12, 0.45)', // frosted dark glass
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.18)',
        ...Platform.select({
            web: { backdropFilter: 'blur(12px)', boxShadow: '0 2px 10px rgba(0,0,0,0.3)' },
            default: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 6,
                elevation: 4,
            },
        }),
    },
    iconButtonActive: {
        backgroundColor: 'rgba(253, 224, 71, 0.22)', // warm amber when flash is on
        borderColor: 'rgba(253, 224, 71, 0.7)',
    },
    iconText: {
        fontSize: 18,
        color: '#A7F3D0', // Light green
    },

    // ── Framing Guide ──
    framingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    framingBox: {
        width: 280,
        height: 280,
        borderRadius: 32,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.35)',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    corner: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderColor: '#4ADE80',
    },
    cornerTL: { top: -2, left: -2, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 32 },
    cornerTR: { top: -2, right: -2, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 32 },
    cornerBL: { bottom: -2, left: -2, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 32 },
    cornerBR: { bottom: -2, right: -2, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 32 },
    scannerLaser: {
        position: 'absolute',
        width: '100%',
        height: 2,
        backgroundColor: '#4ADE80',
        shadowColor: '#4ADE80',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 8,
        elevation: 5,
        zIndex: 5,
    },
    targetCrosshair: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    targetHorizontal: {
        position: 'absolute',
        width: 40,
        height: 2,
        backgroundColor: 'rgba(74, 222, 128, 0.4)',
    },
    targetVertical: {
        position: 'absolute',
        width: 2,
        height: 40,
        backgroundColor: 'rgba(74, 222, 128, 0.4)',
    },
    instructionContainer: {
        marginTop: 40,
        width: '100%',
        alignItems: 'center',
    },
    instructionGlass: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
        ...Platform.select({
            web: { backdropFilter: 'blur(16px)' }
        })
    },
    instructionIcon: {
        fontSize: 24,
        marginRight: 12,
    },
    instructionTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#FFFFFF',
        marginBottom: 2,
        letterSpacing: 0.5,
    },
    instructionDesc: {
        fontSize: 13,
        color: '#A7F3D0',
        fontWeight: '500',
    },

    // ── Bottom Controls ──
    bottomControls: {
        paddingHorizontal: 20,
        paddingBottom: 28,
        paddingTop: 16,
        backgroundColor: 'rgba(0,0,0,0.25)',
        alignItems: 'center',
        gap: 12,
    },
    controlsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        maxWidth: 320,
    },
    sideSpacer: {
        width: 56,
        height: 56,
    },
    galleryButton: {
        width: 56,
        height: 56,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.8)',
        overflow: 'hidden',
        backgroundColor: 'rgba(0,0,0,0.4)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    galleryPlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    galleryPlaceholderIcon: {
        fontSize: 24,
    },
    galleryImage: {
        width: '100%',
        height: '100%',
    },
    shutterButton: {
        width: 84,
        height: 84,
        borderRadius: 42,
        borderWidth: 4,
        borderColor: 'rgba(74, 222, 128, 0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    shutterInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#4ADE80',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 16,
        elevation: 8,
    },
    shutterCore: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: '#4ADE80',
        opacity: 0.2,
    },
    hintText: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.55)',
        textAlign: 'center',
        letterSpacing: 0.2,
    },
});
