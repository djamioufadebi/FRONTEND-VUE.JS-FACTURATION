<template>
  <div class="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen">
    <div class="space-y-6">
      <ExpenseStats />
    
      <ExpenseList 
        @view-receipt="viewReceipt" 
      />
    
      <div
        v-if="showReceiptModal && selectedReceipt"
        class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center"
      >
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showReceiptModal = false"></div>
        <div class="inline-block bg-white rounded-xl shadow-2xl p-10 transform transition-all duration-300 ease-in-out max-w-xl w-full max-h-[950vh] overflow-y-auto">
          <iframe
            :src="selectedReceipt.url"
            :type="selectedReceipt.type"
            class="responsive-iframe"
            @click.stop
          ></iframe>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { getImageRealUrl } from "../../services/api";
import ExpenseStats from "../../components/expenses/ExpenseStats.vue";
import ExpenseList from "../../components/expenses/ExpenseList.vue";

const showReceiptModal = ref(false);
const selectedReceipt = ref<{
  url: string;
  description: string;
  type?: string;
} | null>(null);

const viewReceipt = (expense: any) => {
  if (expense.picture_path) {
    const url = getImageRealUrl(expense.picture_path);
    const type = expense.picture_path.endsWith(".pdf")
      ? "application/pdf"
      : "image/jpeg";
    selectedReceipt.value = {
      url,
      description: expense.description || "Reçu",
      type,
    };
    showReceiptModal.value = true;
  }
};

</script>

<style scoped>
.responsive-iframe {
  aspect-ratio: 4 / 3;
  @apply w-full;
}
@media (min-width: 640px) {
  .responsive-iframe {
    aspect-ratio: 16 / 9;
  }
}
</style>