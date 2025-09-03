<template>
  <div class="fixed inset-0 z-50 overflow-y-auto" v-if="show">
    <div
      class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0"
    >
      <div
        class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
        @click="$emit('close')"
        aria-hidden="true"
      ></div>
      <div
        class="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full"
      >
        <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-6 py-4">
          <h3 class="text-xl leading-6 font-semibold">Facture rapide</h3>
        </div>
        <div class="bg-white px-6 py-6">
          <div class="sm:flex sm:items-start">
            <div class="w-full">
              <form @submit.prevent="handleSubmit" class="space-y-6">
                <!-- Sélection du client -->
                <div>
                  <label
                    for="clientSelect"
                    class="block text-sm font-medium text-gray-700 mb-2"
                    >Client *</label
                  >
                  <div class="flex items-center space-x-4">
                    <div class="relative w-full">
                      <select
                        ref="clientSelect"
                        id="clientSelect"
                        v-model="invoiceForm.client_id"
                        required
                        class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        aria-placeholder="Sélectionner un client"
                      >
                        <option value="" disabled>Sélectionner un client</option>
                        <option
                          v-for="client in spontaneousClients"
                          :key="client.id"
                          :value="client.id"
                        >
                          {{ client.name }}
                        </option>
                      </select>
                    </div>
                    <button
                      type="button"
                      @click="showAddClientForm = true"
                      class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                    >
                      Ajouter
                    </button>
                  </div>
                  <!-- Informations du client sélectionné -->
                  <transition
                    enter-active-class="transition ease-out duration-200"
                    enter-from-class="transform opacity-0 scale-95"
                    enter-to-class="transform opacity-100 scale-100"
                    leave-active-class="transition ease-in duration-150"
                    leave-from-class="transform opacity-100 scale-100"
                    leave-to-class="transform opacity-0 scale-95"
                  >
                    <div
                      v-if="selectedClient"
                      class="mt-4 p-4 bg-gray-50 rounded-md border border-gray-200"
                    >
                      <h4 class="text-sm font-medium text-gray-900 mb-2">
                        Informations du client
                      </h4>
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
                        <div v-if="selectedClient.email">
                          <span class="font-medium">Email :</span>
                          {{ selectedClient.email }}
                        </div>
                        <div v-if="selectedClient.phone">
                          <span class="font-medium">Téléphone :</span>
                          {{ selectedClient.phone }}
                        </div>
                        <div v-if="selectedClient.address">
                          <span class="font-medium">Adresse :</span>
                          {{ selectedClient.address }}
                        </div>
                      </div>
                    </div>
                  </transition>
                </div>

                <!-- Formulaire d'ajout de client -->
                <transition
                  enter-active-class="transition ease-out duration-200"
                  enter-from-class="transform opacity-0 scale-95"
                  enter-to-class="transform opacity-100 scale-100"
                  leave-active-class="transition ease-in duration-150"
                  leave-from-class="transform opacity-100 scale-100"
                  leave-to-class="transform opacity-0 scale-95"
                >
                  <div
                    v-if="showAddClientForm"
                    class="mt-6 p-4 bg-gray-50 rounded-md border border-gray-200"
                  >
                    <h4 class="text-md font-medium text-gray-900 mb-3">Nouveau client</h4>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          for="clientName"
                          class="block text-sm font-medium text-gray-700 mb-1"
                          >Nom *</label
                        >
                        <input
                          id="clientName"
                          v-model="newClient.name"
                          type="text"
                          required
                          placeholder="Nom du client"
                          class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          :class="{ 'border-red-500': errors.newClient.name }"
                        />
                        <p
                          v-if="errors.newClient.name"
                          class="mt-1 text-sm text-red-600"
                        >
                          {{ errors.newClient.name }}
                        </p>
                      </div>
                      <div>
                        <label
                          for="clientEmail"
                          class="block text-sm font-medium text-gray-700 mb-1"
                          >Email</label
                        >
                        <input
                          id="clientEmail"
                          v-model="newClient.email"
                          type="email"
                          placeholder="Email"
                          class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          :class="{ 'border-red-500': errors.newClient.email }"
                        />
                        <p
                          v-if="errors.newClient.email"
                          class="mt-1 text-sm text-red-600"
                        >
                          {{ errors.newClient.email }}
                        </p>
                      </div>
                      <div>
                        <label
                          for="clientPhone"
                          class="block text-sm font-medium text-gray-700 mb-1"
                          >Téléphone</label
                        >
                        <input
                          id="clientPhone"
                          v-model="newClient.phone"
                          type="text"
                          placeholder="Téléphone"
                          class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label
                          for="clientAddress"
                          class="block text-sm font-medium text-gray-700 mb-1"
                          >Adresse</label
                        >
                        <input
                          id="clientAddress"
                          v-model="newClient.address"
                          type="text"
                          placeholder="Adresse"
                          class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div class="flex justify-end space-x-3 mt-4">
                      <button
                        type="button"
                        @click="showAddClientForm = false"
                        class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        @click="addClient"
                        class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                        :disabled="!newClient.name"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </div>
                </transition>

                <!-- Lignes de la facture -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2"
                    >Lignes de facture</label
                  >
                  <div class="space-y-4">
                    <transition-group
                      name="list"
                      tag="div"
                      class="space-y-4"
                      enter-active-class="transition ease-out duration-200"
                      enter-from-class="transform opacity-0 scale-95"
                      enter-to-class="transform opacity-100 scale-100"
                      leave-active-class="transition ease-in duration-150"
                      leave-from-class="transform opacity-100 scale-100"
                      leave-to-class="transform opacity-0 scale-95"
                    >
                      <div
                        v-for="(line, index) in invoiceForm.lines"
                        :key="index"
                        class="flex items-end space-x-4"
                      >
                        <button
                          v-if="invoiceForm.lines.length > 1"
                          type="button"
                          @click="removeLine(index)"
                          class="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                          aria-label="Supprimer la ligne"
                        >
                          <TrashIcon class="h-4 w-4" />
                        </button>
                        <div class="flex-1">
                          <label
                            :for="'line-description-' + index"
                            class="block text-sm font-medium text-gray-700 mb-1 pt-2"
                            >Description *</label
                          >
                          <textarea
                            :id="'line-description-' + index"
                            v-model="line.description"
                            required
                            placeholder="Description"
                            rows="1"
                            class="w-full p-3 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            :class="{ 'border-red-500': errors.lines[index]?.description }"
                          ></textarea>
                          <p
                            v-if="errors.lines[index]?.description"
                            class="mt-1 text-sm text-red-600"
                          >
                            {{ errors.lines[index].description }}
                          </p>
                        </div>
                        <div>
                          <label
                            :for="'line-quantity-' + index"
                            class="block text-sm font-medium text-gray-700 mb-1"
                            >Quantité *</label
                          >
                          <input
                            :id="'line-quantity-' + index"
                            v-model.number="line.quantity"
                            type="number"
                            min="1"
                            required
                            placeholder="Quantité"
                            class="w-24 p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            :class="{ 'border-red-500': errors.lines[index]?.quantity }"
                            @input="calculateLineTotal(index)"
                          />
                          <p
                            v-if="errors.lines[index]?.quantity"
                            class="mt-1 text-sm text-red-600"
                          >
                            {{ errors.lines[index].quantity }}
                          </p>
                        </div>
                        <div>
                          <label
                            :for="'line-unit-price-' + index"
                            class="block text-sm font-medium text-gray-700 mb-1"
                            >Prix unitaire *</label
                          >
                          <input
                            :id="'line-unit-price-' + index"
                            v-model.number="line.unit_price"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            placeholder="Prix unitaire"
                            class="w-32 p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            :class="{ 'border-red-500': errors.lines[index]?.unit_price }"
                            @input="calculateLineTotal(index)"
                          />
                          <p
                            v-if="errors.lines[index]?.unit_price"
                            class="mt-1 text-sm text-red-600"
                          >
                            {{ errors.lines[index].unit_price }}
                          </p>
                        </div>
                        <div>
                          <label
                            :for="'line-total-' + index"
                            class="block text-sm font-medium text-gray-700 mb-1"
                            >Total</label
                          >
                          <input
                            :id="'line-total-' + index"
                            v-model.number="line.total"
                            type="number"
                            min="0"
                            step="0.01"
                            readonly
                            class="w-32 p-2.5 border border-gray-200 bg-gray-100 rounded-md shadow-sm"
                          />
                        </div>
                      </div>
                    </transition-group>
                    <button
                      type="button"
                      @click="addLine"
                      class="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                      Ajouter une ligne
                    </button>
                  </div>
                </div>

                <!-- Détails des prix -->
                <div>
                  <div class="space-y-3">
                    <div class="flex justify-between">
                      <span class="text-sm font-medium text-gray-600">Sous-total :</span>
                      <span class="text-sm font-medium text-gray-900">{{
                        subtotal.toFixed(2)
                      }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-sm font-medium text-gray-600"
                        >TPS ({{ invoiceStore.TPS_RATE }}%) :</span
                      >
                      <span class="text-sm font-medium text-gray-900">{{
                        tpsAmount.toFixed(2)
                      }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-sm font-medium text-gray-600"
                        >TVQ ({{ invoiceStore.TVQ_RATE }}%) :</span
                      >
                      <span class="text-sm font-medium text-gray-900">{{
                        tvqAmount.toFixed(2)
                      }}</span>
                    </div>
                    <div class="border-t pt-3">
                      <div class="flex justify-between">
                        <span class="text-lg font-bold text-gray-900">Total :</span>
                        <span class="text-lg font-bold text-gray-900">{{
                          total.toFixed(2)
                        }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-6 py-4 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            type="submit"
            @click="handleSubmit"
            :disabled="loading || !isFormValid"
            class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
          >
            <span v-if="loading">Création...</span>
            <span v-else>Créer la facture</span>
          </button>
          <button
            type="button"
            @click="$emit('close')"
            class="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 mt-2 sm:mt-0 sm:ml-3 me-3"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, ref, reactive, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import { TrashIcon } from "@heroicons/vue/24/outline";
import { useInvoiceStore } from "../../stores/invoices";
import type { Client } from "../../stores/clients";
import $ from "jquery";
import "select2/dist/js/select2.min.js";

// Définir les props avec TypeScript
interface Props {
  show: boolean;
  clients: Client[];
  loading: boolean;
}
const props = defineProps<Props>();

// Définir les emits
const emit = defineEmits<{
  (e: "create", invoice: any): void;
  (e: "close"): void;
  (e: "addClient", client: any): void;
}>();

// Filtrer les clients spontanés
const spontaneousClients = computed(() =>
  props.clients.filter((client) => client.spontaneous === true)
);

// État réactif pour le formulaire
const invoiceStore = useInvoiceStore();
const showAddClientForm = ref(false);
const clientSelect = ref<HTMLSelectElement | null>(null);
const newClient = reactive({
  name: "",
  email: "",
  phone: "",
  address: "",
  spontaneous: true,
});
const invoiceForm = reactive({
  client_id: "",
  invoice_date: new Date().toISOString().split("T")[0],
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0],
  lines: [
    { description: "", quantity: 1, unit_price: 0, total: 0 },
  ] as { description: string; quantity: number; unit_price: number; total: number }[],
  total: 0,
});

// État des erreurs pour la validation
const errors = reactive<{
  newClient: { name?: string; email?: string };
  lines: Array<{ description?: string; quantity?: string; unit_price?: string }>;
}>({
  newClient: {},
  lines: [],
});

// Client sélectionné pour afficher les informations
const selectedClient = computed(() =>
  props.clients.find((client) => client.id === Number(invoiceForm.client_id))
);

// Initialisation de Select2
const initializeSelect2 = async () => {
  if (clientSelect.value) {
    await nextTick(); // Attendre que le DOM soit complètement rendu
    $(clientSelect.value).select2({
      placeholder: "Rechercher un client",
      allowClear: true,
      width: "100%",
      dropdownParent: $(clientSelect.value).closest(".relative"), // Attache la dropdown au conteneur parent pour z-index
      theme: "default", // Utiliser le thème par défaut, personnalisé via CSS
    }).on("change", (e) => {
      const clientId = e.target.value;
      invoiceForm.client_id = clientId || "";
    });
    // Synchroniser la valeur initiale
    $(clientSelect.value).val(invoiceForm.client_id || "").trigger("change");
  }
};

// Nettoyage de Select2
const destroySelect2 = () => {
  if (clientSelect.value) {
    try {
      $(clientSelect.value).select2("destroy").off();
    } catch (e) {
      console.warn("Erreur lors de la destruction de Select2:", e);
    }
  }
};

// Calculs des prix
const calculateLineTotal = (index: number) => {
  const line = invoiceForm.lines[index];
  line.total = line.quantity * line.unit_price || 0;
  calculateTotal();
};

const calculateTotal = () => {
  invoiceForm.total = invoiceForm.lines.reduce((sum, line) => sum + (line.total || 0), 0);
};

const subtotal = computed(() => {
  return invoiceForm.lines.reduce((sum, line) => sum + (line.total || 0), 0);
});

const tpsAmount = computed(() => {
  return subtotal.value * (invoiceStore.TPS_RATE / 100);
});

const tvqAmount = computed(() => {
  return subtotal.value * (invoiceStore.TVQ_RATE / 100);
});

const total = computed(() => {
  return subtotal.value + tpsAmount.value + tvqAmount.value;
});

// Validation du formulaire
const isFormValid = computed(() => {
  return (
    !!invoiceForm.client_id &&
    invoiceForm.lines.every(
      (line) => line.description && line.quantity > 0 && line.unit_price >= 0
    )
  );
});

// Gestion des lignes
const addLine = () => {
  invoiceForm.lines.push({ description: "", quantity: 1, unit_price: 0, total: 0 });
  errors.lines.push({});
};

const removeLine = (index: number) => {
  if (invoiceForm.lines.length > 1) {
    invoiceForm.lines.splice(index, 1);
    errors.lines.splice(index, 1);
    calculateTotal();
  }
};

// Gestion du client
const validateNewClient = () => {
  errors.newClient = {};
  let isValid = true;
  if (!newClient.name) {
    errors.newClient.name = "Le nom du client est requis.";
    isValid = false;
  }
  if (newClient.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newClient.email)) {
    errors.newClient.email = "L'email n'est pas valide.";
    isValid = false;
  }
  return isValid;
};

const addClient = async () => {
  if (validateNewClient()) {
    emit("addClient", { ...newClient });
    newClient.name = "";
    newClient.email = "";
    newClient.phone = "";
    newClient.address = "";
    showAddClientForm.value = false;
    await nextTick(); // Attendre que le DOM soit mis à jour
    initializeSelect2(); // Réinitialiser Select2 après ajout de client
  }
};

// Validation des lignes
const validateLines = () => {
  errors.lines = invoiceForm.lines.map(() => ({}));
  let isValid = true;
  invoiceForm.lines.forEach((line, index) => {
    if (!line.description) {
      errors.lines[index].description = "La description est requise.";
      isValid = false;
    }
    if (!line.quantity || line.quantity <= 0) {
      errors.lines[index].quantity = "La quantité doit être supérieure à 0.";
      isValid = false;
    }
    if (line.unit_price < 0) {
      errors.lines[index].unit_price = "Le prix unitaire ne peut pas être négatif.";
      isValid = false;
    }
  });
  return isValid;
};

// Soumission du formulaire
const handleSubmit = () => {
  if (isFormValid.value && validateLines()) {
    emit("create", { ...invoiceForm, total: total.value });
  }
};

// Lifecycle hooks pour Select2
onMounted(() => {
  if (props.show) {
    initializeSelect2();
  }
});

onUnmounted(() => {
  destroySelect2();
});

// Surveillance de la prop show pour initialiser Select2 lorsque la modale s'ouvre
watch(
  () => props.show,
  (newValue) => {
    if (newValue) {
      nextTick(() => initializeSelect2());
    } else {
      destroySelect2();
    }
  }
);

// Surveillance des clients pour réinitialiser Select2
watch(
  () => props.clients,
  () => {
    destroySelect2();
    if (props.show) {
      nextTick(() => initializeSelect2());
    }
  },
  { deep: true }
);

// Synchroniser la valeur de Select2 avec invoiceForm.client_id
watch(
  () => invoiceForm.client_id,
  (newValue) => {
    if (clientSelect.value) {
      $(clientSelect.value).val(newValue || "").trigger("change");
    }
  }
);
</script>

<style scoped>
/* Personnalisation des styles de Select2 pour correspondre à TailwindCSS */
.select2-container--default .select2-selection--single {
  @apply border border-gray-200 rounded-md shadow-sm p-2.5 text-sm;
}
.select2-container--default .select2-selection--single:focus {
  @apply ring-2 ring-blue-500 border-transparent;
}
.select2-container--default .select2-selection--single .select2-selection__rendered {
  @apply text-gray-900;
}
.select2-container--default .select2-selection--single .select2-selection__arrow {
  @apply right-2 top-1/2 transform -translate-y-1/2;
}
.select2-container--default .select2-dropdown {
  @apply border border-gray-200 rounded-md shadow-lg bg-white z-[1001];
}
.select2-container--default .select2-results__option--highlighted[aria-selected] {
  @apply bg-blue-600 text-white;
}
.select2-container--default .select2-results__option {
  @apply text-sm text-gray-900;
}
</style>