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
                    <label class="form-label">Type de destinataire</label>
                    <select v-model="recipientType" class="form-input w-full">
                      <option value="client">Client</option>
                      <option value="accountant">Comptable</option>
                    </select>
                  </div>
                  <div>
                    <label class="form-label">Destinataire(s)</label>
                    <input
                      v-model="recipients"
                      type="email"
                      class="form-input w-full"
                      :readonly="isReadOnly"
                      :placeholder="getPlaceholder"
                      :class="{ 'border-red-500': accountantEmailError }"
                    />
                    <p v-if="accountantEmailError" class="text-red-500 text-sm mt-1">
                      L'email du comptable n'est pas défini. Veuillez le saisir ou l'enregistrer.
                    </p>
                    <button
                      v-if="accountantEmailError && recipientType === 'accountant'"
                      @click="saveAccountantEmail"
                      class="mt-2 btn-secondary text-sm"
                    >
                      Enregistrer l'email
                    </button>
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
              :disabled="loading || (recipientType=== 'accountant' && !recipients && !accountantEmail)"
              class="btn-primary ml-3"
            >
              <span v-if="loading" class="ml-2">Envoi...</span>
              <span v-else class="ml-2">Envoyer</span>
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
import { defineProps, defineEmits, ref, computed, watch } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useInvoiceStore } from '../../stores/invoices';
import { useToastStore } from '../../stores/toast';


const toastStore = useToastStore();


const props = defineProps<{
  show: boolean;
  loading: boolean;
  defaultEmail?: string | null;
}>();

const emit = defineEmits(['send-email', 'close']);
const invoiceStore = useInvoiceStore();
const authStore = useAuthStore();

const recipientType = ref<'client' | 'accountant'>('client');
const recipients = ref<string>('');
const message = ref<string>('');
const accountantEmailError = ref(false);

const accountantEmail = computed(() => {
  console.log('Accountant Email:', authStore.user?.accountant_email);
  return authStore.user?.accountant_email || '';
});

const isReadOnly = computed((): boolean => {
  return (recipientType.value === 'client' && !!props.defaultEmail) || (recipientType.value === 'accountant' && !!accountantEmail.value);
});

const getPlaceholder = computed(() => {
  if (recipientType.value === 'client' && !props.defaultEmail) return 'Aucun email client disponible';
  if (recipientType.value === 'accountant' && !accountantEmail.value) return 'Entrez l\'email du comptable';
  return 'Entrez l\'email du destinataire';
});

watch(() => recipientType.value, () => {
  if (recipientType.value === 'client' && props.defaultEmail) {
    recipients.value = props.defaultEmail;
  } else if (recipientType.value === 'accountant' && accountantEmail.value) {
    recipients.value = accountantEmail.value;
  } else {
    recipients.value = '';
    accountantEmailError.value = recipientType.value === 'accountant' && !accountantEmail.value;
  }
});

const saveAccountantEmail = async () => {
  if (recipients.value && validateEmail(recipients.value)) {
    await authStore.updateUser({ accountant_email: recipients.value });
    accountantEmailError.value = false;
  } else {
    accountantEmailError.value = true;
  }
};

const sendEmail = async () => {
  if (!recipients.value || !validateEmail(recipients.value)) {
    accountantEmailError.value = true;
    return;
  }
  const success = await invoiceStore.sendEmail(
    invoiceStore.currentInvoice?.id || 0,
    recipientType.value,
    recipients.value,
    message.value
  );
  if (success) {
    emit('close');
    toastStore.showToast("Facture envoyée avec succès!", 'success')
  } else if (invoiceStore.error) {
    alert(invoiceStore.error);
  }
};

const validateEmail = (email: string) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};
</script>
