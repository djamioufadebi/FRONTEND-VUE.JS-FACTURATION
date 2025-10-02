<template>
  <div>
    <button @click="open"
      class="inline-flex items-center justify-center px-3 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300">
      <CameraIcon class="h-5 w-5 mr-2" />
      Capturer
    </button>

    <div v-if="showModal" class="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" role="dialog"
      aria-modal="true">
      <div ref="modalContent"
        class="bg-slate-50 rounded-2xl shadow-2xl flex flex-col transition-all duration-300 w-full max-w-3xl max-h-[90vh]">
        <header class="flex items-center justify-between p-4 border-b border-slate-200">
          <h2 class="text-xl font-semibold text-gray-900">Capturer une facture</h2>
          <div class="flex items-center space-x-2">
            <button @click="toggleFullscreen" class="btn-icon" aria-label="Plein écran">
              <ArrowsPointingInIcon v-if="isFullscreen" class="h-6 w-6" />
              <ArrowsPointingOutIcon v-else class="h-6 w-6" />
            </button>
            <button @click="closeModal" class="btn-icon" aria-label="Fermer">
              <XMarkIcon class="h-6 w-6" />
            </button>
          </div>
        </header>

        <main class="relative flex-1 bg-black/80 flex items-center justify-center overflow-hidden">
          <div v-if="isLoading" class="flex flex-col items-center text-white">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
            <p class="mt-4">Démarrage de la caméra...</p>
          </div>

          <video v-show="!isCaptured && hasCamera" ref="videoElement" autoplay playsinline muted
            class="w-full h-full object-contain"></video>

          <img v-if="isCaptured && capturedImage" :src="capturedImage" alt="Image capturée"
            class="w-full h-full object-contain" />

          <div v-if="!isCaptured && hasCamera" class="absolute top-4 right-4 flex flex-col gap-2">
            <button v-if="torchAvailable" @click="toggleTorch" class="btn-icon bg-black/30 text-white backdrop-blur-sm"
              aria-label="Flash">
              <BoltSlashIcon v-if="isTorchOn" class="h-6 w-6" />
              <BoltIcon v-else class="h-6 w-6" />
            </button>
            <button v-if="hasMultipleCameras" @click="switchCamera" class="btn-icon bg-black/30 text-white backdrop-blur-sm"
              aria-label="Changer de caméra">
              <ArrowPathIcon class="h-6 w-6" />
            </button>
          </div>

          <div v-if="permissionDenied" class="p-8 text-center bg-white rounded-lg">
             <h3 class="text-lg font-semibold text-red-800">Autorisation caméra requise</h3>
             <p class="text-sm text-red-600 mt-2">Veuillez autoriser l'accès à la caméra.</p>
          </div>
        </main>

        <footer class="p-4 space-y-4 bg-white rounded-b-2xl">
          <div v-if="zoomCapabilities && !isCaptured" class="flex items-center gap-3">
            <span class="text-sm font-medium text-gray-600">Zoom</span>
            <input type="range" :min="zoomCapabilities.min" :max="zoomCapabilities.max" :step="zoomCapabilities.step"
              v-model="zoomLevel" class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
          </div>

          <div v-if="isProcessing" class="flex items-center justify-center py-2">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <span class="ml-3 text-gray-700">Analyse en cours...</span>
          </div>
          <div v-else class="flex justify-center items-center gap-4">
            <div v-if="!hasCamera || permissionDenied" class="w-full">
              <label class="btn btn-secondary w-full cursor-pointer">
                <span>Importer un fichier</span>
                <input type="file" accept="image/*,application/pdf" @change="handleFileUpload" class="hidden" />
              </label>
            </div>

            <button v-if="!isCaptured && hasCamera" @click="captureImage" class="btn btn-capture flex-1">
              <CameraIcon class="h-6 w-6 mr-2" /> Capturer
            </button>

            <template v-if="isCaptured">
              <button @click="retake" class="btn btn-secondary flex-1">
                <ArrowPathIcon class="h-5 w-5 mr-2" /> Reprendre
              </button>
              <button @click="submitImage" class="btn btn-primary flex-1">
                Envoyer
              </button>
            </template>
          </div>
        </footer>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted, nextTick, watch, onMounted } from "vue";
import {
  CameraIcon, XMarkIcon, ArrowPathIcon, ArrowsPointingOutIcon,
  ArrowsPointingInIcon, BoltIcon, BoltSlashIcon
} from "@heroicons/vue/24/outline";
import { useRouter } from "vue-router";
import { useExpenseStore } from "../../stores/expenses";

const expenseStore = useExpenseStore();
const router = useRouter();

const showModal = ref(false);
const permissionDenied = ref(false);
const videoElement = ref<HTMLVideoElement | null>(null);
const modalContent = ref<HTMLElement | null>(null);
const capturedImage = ref<string | null>(null);
const isCaptured = ref(false);
const isLoading = ref(false);
const isProcessing = ref(false);
const hasCamera = ref(false);
const videoStream = ref<MediaStream | null>(null);

const isFullscreen = ref(false);
const zoomLevel = ref(1);
const zoomCapabilities = ref<{ min: number, max: number, step: number } | null>(null);
const torchAvailable = ref(false);
const isTorchOn = ref(false);
const cameraFacingMode = ref<'environment' | 'user'>('environment');
const hasMultipleCameras = ref(false);

const stopVideoStream = () => {
  if (videoStream.value) {
    videoStream.value.getTracks().forEach((track) => track.stop());
    videoStream.value = null;
  }
};

const closeModal = () => {
  if (isFullscreen.value) document.exitFullscreen();
  showModal.value = false;
  stopVideoStream();
  isCaptured.value = false;
  capturedImage.value = null;
  zoomLevel.value = 1;
  isTorchOn.value = false;
  cameraFacingMode.value = 'environment';
};

const open = async () => {
  showModal.value = true;
  isLoading.value = true;
  await nextTick();
  await checkForMultipleCameras();
  await initializeCamera(cameraFacingMode.value);
};

const checkForMultipleCameras = async () => {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter(device => device.kind === 'videoinput');
    hasMultipleCameras.value = videoDevices.length > 1;
  } catch (err) {
    console.error("Erreur lors de l'énumération des appareils:", err);
    hasMultipleCameras.value = false;
  }
};

const initializeCamera = async (facingMode: 'environment' | 'user') => {
  if (!navigator.mediaDevices?.getUserMedia) {
    hasCamera.value = false;
    isLoading.value = false;
    return;
  }
  
  torchAvailable.value = false;
  isTorchOn.value = false;
  zoomCapabilities.value = null;
  
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: facingMode },
    });
    hasCamera.value = true;
    videoStream.value = stream;
    if (videoElement.value) {
      videoElement.value.srcObject = stream;
    }

    await nextTick();
    const track = stream.getVideoTracks()[0];
    const capabilities = track.getCapabilities();

    if (capabilities.zoom) {
      zoomCapabilities.value = { min: capabilities.zoom.min, max: capabilities.zoom.max, step: capabilities.zoom.step };
    }
    if (capabilities.torch) {
      torchAvailable.value = true;
    }

  } catch (err) {
    console.error("Erreur d'accès caméra:", err);
    hasCamera.value = false;
    permissionDenied.value = true;
  } finally {
    isLoading.value = false;
  }
};

const switchCamera = async () => {
  isLoading.value = true;
  stopVideoStream();
  cameraFacingMode.value = cameraFacingMode.value === 'environment' ? 'user' : 'environment';
  await initializeCamera(cameraFacingMode.value);
};

const captureImage = () => {
  if (!videoElement.value) return;
  const canvas = document.createElement("canvas");
  canvas.width = videoElement.value.videoWidth;
  canvas.height = videoElement.value.videoHeight;
  const context = canvas.getContext("2d");
  if (context) {
    context.drawImage(videoElement.value, 0, 0, canvas.width, canvas.height);
    capturedImage.value = canvas.toDataURL("image/jpeg");
    isCaptured.value = true;
  }
};

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) submitFile(file);
};

const retake = () => {
  isCaptured.value = false;
  capturedImage.value = null;
};

const submitImage = async () => {
  if (!capturedImage.value) return;
  const blob = await fetch(capturedImage.value).then(res => res.blob());
  const file = new File([blob], "captured-receipt.jpg", { type: "image/jpeg" });
  await submitFile(file);
};

const submitFile = async (file: File) => {
  isProcessing.value = true;
  try {
    await expenseStore.processReceiptOCR(file);
    closeModal();
    router.push("/expenses/create");
  } catch (err) {
    console.error("Erreur OCR:", err);
  } finally {
    isProcessing.value = false;
  }
};

const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    modalContent.value?.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
};

const updateFullscreenState = () => { isFullscreen.value = !!document.fullscreenElement; };

const toggleTorch = async () => {
  if (videoStream.value && torchAvailable.value) {
    isTorchOn.value = !isTorchOn.value;
    const track = videoStream.value.getVideoTracks()[0];
    await track.applyConstraints({ advanced: [{ torch: isTorchOn.value }] });
  }
};

watch(zoomLevel, async (newZoom) => {
  if (videoStream.value && zoomCapabilities.value) {
    const track = videoStream.value.getVideoTracks()[0];
    await track.applyConstraints({ advanced: [{ zoom: newZoom }] });
  }
});

onMounted(() => {
  document.addEventListener('fullscreenchange', updateFullscreenState);
});

onUnmounted(() => {
  stopVideoStream();
  document.removeEventListener('fullscreenchange', updateFullscreenState);
});

defineExpose({ open });
</script>

<style scoped>
.btn {
  @apply inline-flex items-center justify-center px-4 py-2 rounded-lg font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 shadow-sm;
}

.btn-primary {
  @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500;
}

.btn-secondary {
  @apply bg-slate-200 text-slate-800 hover:bg-slate-300 focus:ring-slate-400;
}

.btn-capture {
  @apply bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 text-lg py-3;
}

.btn-icon {
  @apply p-2 rounded-full text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500;
}
</style>