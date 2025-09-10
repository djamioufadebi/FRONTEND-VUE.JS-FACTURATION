<template>
  <div class="font-medium rounded-xl shadow-sm">
    <div class="gap-2">
      <button
        @click="openCamera"
        class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
        aria-label="Ouvrir le scanner de caméra"
      >
        <CameraIcon class="h-5 w-5 mr-2 text-white" />
        Capturer
      </button>
    </div>

    <!-- Modal de la caméra -->
    <div
      v-if="showCameraModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-title"
    >
      <div
        class="bg-white rounded-xl p-6 transform transition-all duration-300 ease-in-out max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
      >
        <div class="flex justify-between items-center mb-4">
          <h2 id="camera-title" class="text-xl font-semibold text-gray-900">Capturer une facture</h2>
          <button
            @click="closeModal"
            class="text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300 rounded"
            aria-label="Fermer la modale"
          >
            <XMarkIcon class="h-6 w-6" />
          </button>
        </div>

        <!-- Popup Permission Denied -->
        <div
          v-if="showPermissionDenied"
          class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg"
        >
          <div class="flex justify-between items-center mb-2">
            <h3 class="text-lg font-semibold text-red-800">Autorisation caméra requise</h3>
            <button
              @click="showPermissionDenied = false"
              class="text-gray-500 hover:text-gray-700"
              aria-label="Fermer l'alerte"
            >
              <XMarkIcon class="h-6 w-6" />
            </button>
          </div>
          <p class="text-sm text-red-600 mb-2">
            Pour utiliser la caméra, activez les permissions dans les paramètres de votre navigateur.
          </p>
          <p class="text-sm text-red-600 mb-4">
            Rafraîchissez la page après avoir activé les permissions.
          </p>
          <button
            @click="showPermissionDenied = false"
            class="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 rounded-lg transition-colors duration-200"
          >
            Fermer
          </button>
        </div>

        <!-- État Caméra ou Fallback -->
        <div v-if="hasCamera && !showPermissionDenied" class="space-y-4">
          <p class="text-sm text-gray-600 flex items-center justify-center">
            <span class="mr-2">Caméra active :</span>
            <span class="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded-full animate-pulse">
              <svg class="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v4a1 1 0 102 0V7zm-1 7a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
              </svg>
              En marche
            </span>
          </p>

          <!-- Conteneur Vidéo avec Overlay -->
          <div class="relative">
            <div class="border-4 border-dashed border-blue-200 rounded-lg overflow-hidden">
              <!-- Overlay pour guider la capture -->
              <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <div class="border-2 border-white rounded-lg w-3/4 h-1/2 bg-white/20"></div>
              </div>
              <video
                v-if="!isCaptured && videoElement"
                ref="videoElement"
                autoplay
                playsinline
                muted
                class="w-full rounded-lg object-cover"
                :style="{ aspectRatio: isMobile ? '4/3' : '16/9' }"
                aria-label="Flux vidéo de la caméra"
              ></video>
              <template v-else-if="capturedImage">
                <img
                  :src="capturedImage"
                  alt="Image capturée"
                  class="w-full rounded-lg object-cover"
                  :style="{ aspectRatio: isMobile ? '4/3' : '16/9' }"
                />
              </template>
            </div>
            <div
              v-if="isLoading"
              class="absolute inset-0 flex items-center justify-center bg-gray-200 rounded-lg"
            >
              <svg
                class="animate-spin h-12 w-12 text-primary-600"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          </div>

          <!-- Boutons Caméra -->
          <div class="flex justify-center space-x-4">
            <button
              v-if="!isCaptured"
              @click="captureImage"
              class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-300 shadow-md disabled:opacity-50"
              :disabled="isLoading || !videoElement"
              aria-label="Capturer l'image de la facture"
            >
              <CameraIcon v-if="!isLoading" class="h-5 w-5 mr-2" />
              <span v-if="!isLoading">Capturer</span>
              <span v-else>Chargement...</span>
            </button>
            <template v-else>
              <button
                @click="retake"
                class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-yellow-600 text-white font-semibold hover:bg-yellow-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-300 shadow-md"
                aria-label="Reprendre une nouvelle photo"
              >
                <ArrowPathIcon class="h-5 w-5 mr-2" />
                Reprendre
              </button>
              <button
                @click="sendImageToParent"
                class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-md disabled:opacity-50"
                :disabled="isProcessing"
                aria-label="Envoyer l'image pour analyse OCR"
              >
                <span v-if="!isProcessing">
                  <svg class="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Scanner et envoyer
                </span>
                <div v-else class="flex items-center">
                  <svg class="animate-spin h-5 w-5 mr-2 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyse en cours...
                </div>
              </button>
            </template>
          </div>
        </div>

        <!-- Fallback Upload -->
        <div v-else-if="!hasCamera && !showPermissionDenied" class="space-y-4 text-center">
          <p class="text-sm text-gray-600">Aucune caméra détectée. Veuillez télécharger un fichier :</p>
          <input
            type="file"
            accept="image/*,application/pdf"
            @change="handleFileUpload"
            class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
            aria-label="Sélectionner un fichier image ou PDF"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from "vue";
import { CameraIcon, XMarkIcon, ArrowPathIcon } from "@heroicons/vue/24/outline";
import { defineEmits, defineExpose } from "vue";
import { useRouter } from "vue-router";
import { useExpenseStore } from "../../stores/expenses";

const expenseStore = useExpenseStore();
const router = useRouter();
const emit = defineEmits(["update:show-camera-modal"]);

const showCameraModal = ref(false);
const showPermissionDenied = ref(false);
const videoElement = ref<HTMLVideoElement | null>(null);
const capturedImage = ref<string | undefined>(undefined);
const isCaptured = ref(false);
const isLoading = ref(true);
const isProcessing = ref(false);
const hasCamera = ref(false);
const videoStream = ref<MediaStream | null>(null);
const uploadedFileType = ref<string | null>(null);

// Détection mobile pour aspect-ratio
const isMobile = computed(() => window.innerWidth < 640);

const closeModal = () => {
  showCameraModal.value = false;
  showPermissionDenied.value = false;
  capturedImage.value = undefined;
  isCaptured.value = false;
  isLoading.value = true;
  stopVideoStream();
};

const stopVideoStream = () => {
  if (videoStream.value) {
    videoStream.value.getTracks().forEach((track) => track.stop());
    videoStream.value = null;
  }
};

const openCamera = async () => {
  try {
    // Vérification des permissions avant ouverture
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
    });
    stopVideoStream(); // Arrêter immédiatement (juste pour vérif)
    showCameraModal.value = true;
    initializeCamera();
  } catch (err) {
    console.error("Erreur d'accès caméra:", err);
    showPermissionDenied.value = true;
  }
};

const initializeCamera = async () => {
  try {
    const constraints = {
      video: {
        width: { ideal: 1280, max: 1920 },
        height: { ideal: 720, max: 1080 },
        facingMode: "environment",
      },
    };
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    if (videoElement.value) {
      videoElement.value.srcObject = stream;
      videoElement.value.onloadedmetadata = () => {
        videoElement.value?.play().catch(console.error);
        isLoading.value = false;
        hasCamera.value = true;
      };
    }
    videoStream.value = stream;
  } catch (err) {
    console.error("Erreur d'initialisation caméra:", err);
    showPermissionDenied.value = true;
    hasCamera.value = false;
    isLoading.value = false;
  }
};

const captureImage = async () => {
  if (!videoElement.value || !videoStream.value) return;
  isLoading.value = true;
  try {
    const canvas = document.createElement("canvas");
    const videoWidth = videoElement.value.videoWidth || 1280;
    const videoHeight = videoElement.value.videoHeight || 720;
    const maxDim = 1024; // Optimisation pour OCR
    let captureWidth = videoWidth;
    let captureHeight = videoHeight;
    if (videoWidth > maxDim || videoHeight > maxDim) {
      const scale = Math.min(maxDim / videoWidth, maxDim / videoHeight);
      captureWidth = videoWidth * scale;
      captureHeight = videoHeight * scale;
    }
    canvas.width = captureWidth;
    canvas.height = captureHeight;
    const context = canvas.getContext("2d");
    if (context) {
      context.drawImage(videoElement.value, 0, 0, captureWidth, captureHeight);
      capturedImage.value = canvas.toDataURL("image/jpeg", 0.95);
      isCaptured.value = true;
    }
  } catch (err) {
    console.error("Erreur lors de la capture:", err);
    showPermissionDenied.value = true;
  } finally {
    isLoading.value = false;
  }
};

const retake = () => {
  capturedImage.value = undefined;
  isCaptured.value = false;
};

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    uploadedFileType.value = file.type.includes("pdf") ? "pdf" : "picture";
    const reader = new FileReader();
    reader.onload = (e) => {
      capturedImage.value = e.target?.result as string;
      isCaptured.value = true;
    };
    reader.readAsDataURL(file);
    target.value = ""; // Reset pour re-upload
  }
};

const sendImageToParent = async () => {
  if (!capturedImage.value) return;
  isProcessing.value = true;
  try {
    const base64Data = capturedImage.value.split(",")[1];
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const file = new File([byteArray], "captured-receipt.jpg", { type: "image/jpeg" });
    await expenseStore.processReceiptOCR(file);
    closeModal();
    router.push("/expenses/create");
  } catch (err) {
    console.error("Erreur OCR:", err);
    showPermissionDenied.value = true;
  } finally {
    isProcessing.value = false;
  }
};

onUnmounted(() => {
  stopVideoStream();
});

defineExpose({ showCameraModal });
</script>

<style scoped>
.animate-pulse-slow {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}
</style>