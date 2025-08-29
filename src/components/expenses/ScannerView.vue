<template>
  <div class="font-medium rounded-xl shadow-sm">
    <div class="gap-2">
      <button
        @click="showCameraModal = true"
        class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
      >
        <CameraIcon class="h-5 w-5 mr-2 text-white" />
        Capturer
      </button>
    </div>

    <!-- Modal de la caméra -->
    <div
      v-if="showCameraModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto"
    >
      <div
        class="bg-white rounded-xl p-6 transform transition-all duration-300 ease-in-out max-w-md w-full max-h-[80vh] overflow-y-auto shadow-2xl"
      >
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold text-gray-900">Capturer une facture</h2>
          <button @click="closeModal" class="text-gray-500 hover:text-gray-700">
            <XMarkIcon class="h-6 w-6" />
          </button>
        </div>

        <div v-if="hasCamera" class="space-y-4">
          <p class="text-sm text-gray-600 flex items-center">
            <span class="mr-2">Caméra active :</span>
            <span class="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded-full animate-pulse">
              <svg class="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v4a1 1 0 102 0V7zm-1 7a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
              </svg>
              En marche
            </span>
          </p>
          <div class="relative">
            <div class="border-4 border-blue-200 rounded-lg overflow-hidden animate-pulse-slow">
              <video
                ref="videoElement"
                autoplay
                playsinline
                class="w-full rounded-lg border border-gray-200"
                style="aspect-ratio: 4 / 3;"
              ></video>
            </div>
            <div
              v-if="isCapturing"
              class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50"
            >
              <svg
                class="animate-spin h-8 w-8 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            </div>
          </div>
          <button
            @click="captureImage"
            class="w-full inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-300 shadow-md"
            :disabled="isCapturing"
          >
            <CameraIcon v-if="!isCapturing" class="h-5 w-5 mr-2" />
            <span v-if="!isCapturing">Capturer</span>
            <span v-else>Capture en cours...</span>
          </button>
        </div>
        <div v-else class="space-y-4">
          <p class="text-sm text-gray-600">Aucune caméra détectée. Veuillez télécharger un fichier :</p>
          <input
            type="file"
            accept="image/*,application/pdf"
            @change="handleFileUpload"
            class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
          />
        </div>

        <div v-if="capturedImage" class="mt-4 space-y-4">
          <div class="border-2 border-green-200 rounded-lg overflow-hidden">
            <img
              :src="capturedImage"
              alt="Capture"
              class="w-full rounded-lg border border-gray-200 object-cover"
              style="max-height: 300px;"
            />
          </div>
          <button
            @click="sendImageToParent"
            class="w-full inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-md"
            :disabled="isProcessing"
          >
            <span v-if="!isProcessing">Scanner et envoyer</span>
            <svg
              v-else
              class="animate-spin h-5 w-5 mr-2 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span v-if="isProcessing">Scanner en cours...</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { CameraIcon, XMarkIcon } from "@heroicons/vue/24/outline";
import { defineEmits, defineExpose } from "vue";
import { useRouter } from "vue-router";
import { useExpenseStore } from '../../stores/expenses';

const expenseStore = useExpenseStore();

const emit = defineEmits(["update:show-camera-modal"]);
const router = useRouter();

const showCameraModal = ref(false);
const videoElement = ref<HTMLVideoElement | null>(null);
const capturedImage = ref<string | null>(null);
const isCapturing = ref(false);
const isProcessing = ref(false);
const hasCamera = ref(false);

const closeModal = () => {
  showCameraModal.value = false;
  capturedImage.value = null;
  if (videoStream.value) {
    videoStream.value.getTracks().forEach((track) => track.stop());
  }
};

const videoStream = ref<MediaStream | null>(null);

const startCamera = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 } },
    });
    if (videoElement.value) {
      videoElement.value.srcObject = stream;
    }
    videoStream.value = stream;
    hasCamera.value = true;
  } catch (err) {
    console.error("Erreur d’accès à la caméra:", err);
    hasCamera.value = false;
  }
};

const captureImage = async () => {
  if (!videoElement.value || !videoStream.value) return;
  isCapturing.value = true;
  const canvas = document.createElement("canvas");
  canvas.width = videoElement.value.videoWidth || 1280;
  canvas.height = videoElement.value.videoHeight || 720;
  const context = canvas.getContext("2d");
  if (context) {
    context.drawImage(videoElement.value, 0, 0, canvas.width, canvas.height);
    capturedImage.value = canvas.toDataURL("image/jpeg", 0.95); 
  }
  isCapturing.value = false;
  if (videoStream.value) {
    videoStream.value.getTracks().forEach((track) => track.stop());
  }
};

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      capturedImage.value = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }
};

const sendImageToParent = () => {
  if (capturedImage.value) {
    isProcessing.value = true;
    const base64Data = capturedImage.value.split(",")[1];
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const file = new File([byteArray], "captured-image.jpg", { type: "image/jpeg" });
    uploadedFileType.value = "picture";
    submitFile(file);
  }
};

const uploadedFileType = ref<string | null>(null);

const submitFile = async (file: File) => {
  if (uploadedFileType.value) {
    await expenseStore.processReceiptOCR(file); 
    showCameraModal.value = false;
    router.push("/expenses/create");
  }
};

onMounted(() => {
  startCamera();
});

onUnmounted(() => {
  if (videoStream.value) {
    videoStream.value.getTracks().forEach((track) => track.stop());
  }
});

defineExpose({ showCameraModal });
</script>

<style scoped>
.animate-pulse-slow {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}
</style>