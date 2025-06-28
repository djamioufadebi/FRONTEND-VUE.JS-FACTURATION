<!-- <template>
  <div v-if="show" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="$emit('update:show', false)" aria-hidden="true"></div>
      <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="w-full">
              <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Envoyer le rapport par email</h3>
              <div class="space-y-4">
                <div>
                  <label for="email-recipients" class="form-label">Destinataires (séparés par des virgules)</label>
                  <textarea
                    id="email-recipients"
                    v-bind:value="localRecipients"
                    @input="$emit('update:recipients', $event.target.value)"
                    rows="3"
                    class="form-input"
                    placeholder="email1@example.com, email2@example.com"
                    required
                    aria-required="true"
                  ></textarea>
                </div>
                <div>
                  <label for="email-format" class="form-label">Format</label>
                  <select
                    id="email-format"
                    v-bind:value="localFormat"
                    @input="$emit('update:format', $event.target.value)"
                    class="form-input"
                    aria-label="Sélectionner un format"
                  >
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button type="button" @click="$emit('send-email')" :disabled="loading" class="btn-primary mr-3">
            <span v-if="loading" class="flex items-center">
              <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Envoi...
            </span>
            <span v-else>Envoyer</span>
          </button>
          <button type="button" @click="$emit('update:show', false)" class="btn-secondary">Annuler</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = withDefaults(defineProps<{
  show: boolean
  loading: boolean
  recipients: string
  format: 'pdf' | 'excel'
}>(), {
  recipients: '',
  format: 'pdf'
})


const localRecipients = computed({
  get: () => props.recipients,
  set: (value) => $emit('update:recipients', value)
})

const localFormat = computed({
  get: () => props.format,
  set: (value) => $emit('update:format', value)
})

defineEmits(['update:show', 'update:recipients', 'update:format', 'send-email'])
</script>

<style scoped>

</style>
 -->

 <template>
  <div v-if="show" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="$emit('update:show', false)" aria-hidden="true"></div>
      <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="w-full">
              <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Envoyer le rapport par email</h3>
              <div class="space-y-4">
                <div>
                  <label for="email-recipients" class="form-label">Destinataires (séparés par des virgules)</label>
                  <textarea
                    id="email-recipients"
                    v-model="localRecipients"
                    rows="3"
                    class="form-input"
                    placeholder="email1@example.com, email2@example.com"
                    required
                    aria-required="true"
                  ></textarea>
                </div>
                <div>
                  <label for="email-format" class="form-label">Format</label>
                  <select
                    id="email-format"
                    v-model="localFormat"
                    class="form-input"
                    aria-label="Sélectionner un format"
                  >
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button type="button" @click="$emit('send-email')" :disabled="loading" class="btn-primary mr-3">
            <span v-if="loading" class="flex items-center">
              <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Envoi...
            </span>
            <span v-else>Envoyer</span>
          </button>
          <button type="button" @click="$emit('update:show', false)" class="btn-secondary">Annuler</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'; // Supprimé 'ref'

// Définir les props avec withDefaults pour les valeurs par défaut
const props = withDefaults(defineProps<{
  show: boolean;
  loading: boolean;
  recipients: string;
  format: 'pdf' | 'excel';
}>(), {
  recipients: '',
  format: 'pdf',
});

// Variables locales pour gérer les valeurs internes avec v-model
const localRecipients = computed({
  get: () => props.recipients,
  set: (value) => {
    emit('update:recipients', value);
  },
});

const localFormat = computed({
  get: () => props.format,
  set: (value) => {
    emit('update:format', value);
  },
});

// Définir les événements émis
const emit = defineEmits(['update:show', 'update:recipients', 'update:format', 'send-email']);
</script>

<style scoped>
/* Styles hérités */
</style>