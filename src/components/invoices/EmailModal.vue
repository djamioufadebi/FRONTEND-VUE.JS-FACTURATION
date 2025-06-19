<template>
  <div v-if="show" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="$emit('close')" />
      <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="w-full">
              <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                Envoyer la facture par email
              </h3>
              <div class="space-y-4">
                <div>
                  <label class="form-label">Destinataires (séparés par des virgules)</label>
                  <textarea
                    v-model="recipients"
                    rows="3"
                    class="form-input"
                    :placeholder="defaultEmail || 'email@example.com'"
                  />
                </div>
                <div>
                  <label class="form-label">Message personnalisé</label>
                  <textarea
                    v-model="message"
                    rows="4"
                    class="form-input"
                    placeholder="Message optionnel à inclure avec la facture..."
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            type="button"
            @click="sendEmail"
            :disabled="loading"
            class="btn-primary mr-3"
          >
            <span v-if="loading">Envoi...</span>
            <span v-else>Envoyer</span>
          </button>
          <button
            type="button"
            @click="$emit('close')"
            class="btn-secondary"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, ref, computed } from 'vue'

defineProps<{
  show: boolean
  loading: boolean
  defaultEmail?: string
}>()

const emit = defineEmits(['send-email', 'close'])

const recipients = ref('')
const message = ref('')

const sendEmail = () => {
  const recips = recipients.value.split(',').map(email => email.trim()).filter(email => email)
  if (recips.length === 0) {
    alert('Veuillez saisir au moins un destinataire')
    return
  }
  emit('send-email', { recipients: recips, message: message.value || undefined })
}
</script>