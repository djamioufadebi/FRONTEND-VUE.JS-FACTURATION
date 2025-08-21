<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Reçu</h3>
    </div>
    <div class="card-body">
      <div v-if="expense.picture_path" class="text-center">
        <div v-if="isPdf" class="p-4">
          <iframe
            :src="pdfViewerUrl"
            class="w-full h-96 border rounded-lg"
            title="PDF Viewer"
          ></iframe>
          <a
            :href="imageUrl"
            download
            class="mt-2 inline-block text-primary-600 hover:underline"
            >Télécharger le PDF</a
          >
        </div>
        <img
          v-else
          :src="imageUrl"
          alt="Reçu"
          class="max-w-full h-auto rounded-lg shadow-md"
        />
        <div class="mt-4">
          <a :href="imageUrl" target="_blank" class="btn-secondary">
            <ArrowTopRightOnSquareIcon class="h-5 w-5 mr-2" />
            Ouvrir
          </a>
        </div>
      </div>
      <div v-else class="text-center py-8">
        <PhotoIcon class="mx-auto h-12 w-12 text-gray-400" />
        <p class="mt-2 text-sm text-gray-500">Aucun reçu disponible</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, computed } from "vue";
import {
  ArrowTopRightOnSquareIcon,
  PhotoIcon,
} from "@heroicons/vue/24/outline";
import { ImageUrl } from "../../services/api";

const props = defineProps<{
  expense: any;
}>();

// Construire l'URL en appelant la fonction avec le chemin
const imageUrl = computed(() => {
  return props.expense.picture_path
    ? `${ImageUrl}${props.expense.picture_path}`
    : "";
});

const isPdf = computed(() => {
  return (
    props.expense.picture_path &&
    props.expense.picture_path.toLowerCase().endsWith(".pdf")
  );
});

const pdfViewerUrl = computed(() => {
  if (isPdf.value) {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(
      imageUrl.value
    )}&embedded=true`;
  }
  return "";
});
</script>
