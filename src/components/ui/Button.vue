<template>
    <button
        :class="['ui-button', variant, { disabled }]"
        :disabled="disabled"
        @click="$emit('click', $event)"
    >
        <slot />
    </button>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
    variant: {
        type: String,
        default: 'primary', 
    },
    disabled: {
        type: Boolean,
        default: false,
    },
})

defineEmits(['click'])
</script>

<style scoped>
.ui-button {
    padding: 0.5em 1.5em;
    border: none;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
    transition: background 0.2s;
}

.ui-button.primary {
    background: #2563eb;
    color: #fff;
}

.ui-button.secondary {
    background: #e5e7eb;
    color: #111827;
}

.ui-button.danger {
    background: #dc2626;
    color: #fff;
}

.ui-button.disabled,
.ui-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}
</style>