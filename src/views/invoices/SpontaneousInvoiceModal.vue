<template>
    <h3>Spontané</h3>
</template>

<script setup lang="ts">

</script>

<style scoped>
.modal-panel {
  @apply relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-4xl;
}

.modal-header {
  @apply flex items-start justify-between p-6 border-b border-gray-200;
}

.modal-icon {
  @apply mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100;
}

.modal-title-section {
  @apply flex-1 ml-4;
}

.modal-title {
  @apply text-lg font-medium leading-6 text-gray-900;
}

.modal-description {
  @apply mt-2 text-sm text-gray-500;
}

.modal-close {
  @apply text-gray-400 hover:text-gray-600 transition-colors;
}

.modal-content {
  @apply p-6 space-y-6 max-h-96 overflow-y-auto;
}

.form-section {
  @apply space-y-4;
}

.section-title {
  @apply text-base font-medium text-gray-900;
}

.section-header {
  @apply flex justify-between items-center;
}

.form-group {
  @apply space-y-1;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500;
}

.form-select {
  @apply w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500;
}

.form-checkbox {
  @apply rounded border-gray-300 text-blue-600 focus:ring-blue-500;
}

.client-selector {
  @apply flex space-x-3;
}

.client-selector select {
  @apply flex-1;
}

.new-client-form {
  @apply p-4 bg-gray-50 rounded-lg space-y-4;
}

.new-client-actions {
  @apply flex space-x-3;
}

.invoice-lines {
  @apply space-y-4;
}

.invoice-line {
  @apply flex items-start space-x-4 p-4 bg-gray-50 rounded-lg;
}

.line-fields {
  @apply flex-1 grid grid-cols-4 gap-4;
}

.remove-line-btn {
  @apply p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors;
}

.tax-options {
  @apply space-y-3;
}

.checkbox-label {
  @apply flex items-center space-x-2 cursor-pointer;
}

.invoice-summary {
  @apply bg-gray-50 p-4 rounded-lg space-y-2;
}

.summary-row {
  @apply flex justify-between items-center;
}

.summary-label {
  @apply text-sm text-gray-600;
}

.summary-value {
  @apply text-sm font-medium text-gray-900;
}

.total-row {
  @apply border-t border-gray-200 pt-2 mt-2;
}

.total-row .summary-label,
.total-row .summary-value {
  @apply text-base font-semibold text-gray-900;
}

.modal-actions {
  @apply flex justify-end space-x-3 px-6 py-4 bg-gray-50;
}

.btn {
  @apply inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2;
}

.btn-primary {
  @apply text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 disabled:opacity-50;
}

.btn-secondary {
  @apply text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 focus:ring-blue-500;
}

.btn-outline {
  @apply text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 focus:ring-blue-500;
}

.btn-sm {
  @apply px-3 py-1.5 text-xs;
}
</style>