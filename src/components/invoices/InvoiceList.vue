<template>
    <div class="card dark:text-white">
        <div class="card-header">
            <div class="flex items-center justify-between">
                <h3 class="text-base sm:text-lg font-semibold text-gray-900 dark:text-white dark:hover:text-gray-300">
                    Liste des factures ({{ total }})
                </h3>
                <div class="relative flex items-center">
                    <button @click="toggleDropdown"
                        class="flex items-center px-2 py-2 bg-blue-600 border border-blue-600 rounded-md shadow-sm text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        :aria-expanded="isOpen ? 'true' : 'false'" aria-controls="create-invoice-dropdown">
                        Créer une facture
                        <ChevronDownIcon class="ml-2 h-5 w-5 text-white" />
                    </button>
                    <transition enter-active-class="transition ease-out duration-200"
                        enter-from-class="transform opacity-0 scale-95" enter-to-class="transform opacity-100 scale-100"
                        leave-active-class="transition ease-in duration-150"
                        leave-from-class="transform opacity-100 scale-100"
                        leave-to-class="transform opacity-0 scale-95">
                        <ul v-if="isOpen" id="create-invoice-dropdown"
                            class="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-[1000]"
                            role="menu">
                            <li class="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                                @click="invoicesStore.showAutomaticModal = true; isOpen = false" role="menuitem">
                                Facture Automatique
                            </li>
                            <li class="px-4 py-2 text-sm text-white bg-yellow-100 text-yellow-800 hover:bg-yellow-200 cursor-pointer"
                                @click="invoicesStore.showSpontaneousModal = true; isOpen = false" role="menuitem">
                                Facture Rapide
                            </li>
                        </ul>
                    </transition>
                </div>
            </div>
        </div>
        <div class="card-body">
            <InvoiceFilters 
            ref="filterComponent" 
            :filters="filters" 
            :clients="clients" 
            :users="users"
            @update-filters="$emit('update-filters', $event)" 
            />
            <div v-if="loading" class="card-body">
                <div class="flex items-center justify-center py-6">
                    <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                    <span class="ml-1 text-gray-600 text-xs sm:text-sm">Chargement...</span>
                </div>
            </div>
            <div v-else-if="invoices.length === 0" class="card-body">
                <div class="text-center py-6">
                    <DocumentTextIcon class="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
                    <p class="mt-1 text-base sm:text-lg text-gray-900 font-medium">
                        Aucune facture trouvée
                    </p>
                    <p class="text-gray-500 text-xs sm:text-sm">
                        Ajustez vos filtres ou créez une facture
                    </p>
                    <button @click="invoicesStore.showAutomaticModal = true; isOpen = false"
                        class="mt-2 btn-primary text-white cursor-pointer hover:bg-blue-300 text-xs sm:text-sm mr-2">Facture Automatique</button>
                    <button @click="invoicesStore.showSpontaneousModal = true; isOpen = false"
                        class="mt-2 btn-primary text-white cursor-pointer hover:bg-yellow-300 text-xs sm:text-sm mr-2">Facture Rapide</button>
                </div>
            </div>
            <div v-else class="mb-2 pt-2">
                <div class="min-w-full divide-y divide-gray-100">
                    <div class="hidden sm:block min-h-[200px]">
                        <table class="min-w-full divide-y divide-gray-100 responsive">
                            <thead class="bg-gray-50 dark:text-white dark:hover:text-gray-300">
                                <tr>
                                    <th scope="col"
                                        class="px-4 py-2 text-left text-xxs sm:text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Facture
                                    </th>
                                    <th scope="col"
                                        class="px-4 py-2 text-left text-xxs sm:text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Echéance
                                    </th>
                                    <th scope="col"
                                        class="px-4 py-2 text-left text-xxs sm:text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Type
                                    </th>
                                    <th scope="col"
                                        class="px-4 py-2 text-left text-xxs sm:text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Client
                                    </th>
                                    <th scope="col"
                                        class="px-4 py-2 text-left text-xxs sm:text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        HT
                                    </th>
                                    <th scope="col"
                                        class="px-4 py-2 text-left text-xxs sm:text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        TTC
                                    </th>
                                    <th scope="col"
                                        class="px-4 py-2 text-left text-xxs sm:text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Statut
                                    </th>
                                    <th scope="col"
                                        class="px-4 py-2 text-right text-xxs sm:text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody class="bg-white divide-y divide-gray-100 dark:text-white dark:hover:text-gray-400 ">
                                <tr v-for="invoice in invoices" :key="invoice.id"
                                    class="hover:bg-gray-50 transition-colors">
                                    <td class="px-4 py-1 whitespace-nowrap">
                                        <router-link :to="`/invoices/${invoice.id}/show`"
                                            class="text-xs sm:text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline">
                                            {{ invoice.invoice_number }}
                                        </router-link>
                                        <div class="text-xs sm:text-sm text-gray-500">
                                            Créée le : {{ formatDate(invoice.created_at) }}
                                        </div>
                                    </td>
                                    <td class="px-4 py-1 whitespace-nowrap">
                                        <div class="text-xs sm:text-sm text-gray-900 font-medium">
                                            {{ formatDate(invoice.due_date) }}
                                        </div>
                                    </td>
                                    <td class="px-4 py-3 whitespace-nowrap">
                                        <span
                                            class="inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm font-medium"
                                            :class="{
                                                'bg-blue-100 text-blue-800': !invoice.spontaneous,
                                                'bg-yellow-100 text-yellow-800': invoice.spontaneous,
                                            }">
                                            {{ invoice.spontaneous ? "Spontanée" : "Automatique" }}
                                        </span>
                                    </td>
                                    <td class="px-4 py-1 whitespace-nowrap">
                                        <div class="text-xs sm:text-sm text-gray-900 font-medium">
                                            {{ invoice.client?.name }}
                                        </div>
                                    </td>
                                    <td class="px-4 py-1 whitespace-nowrap">
                                        <div class="text-xs sm:text-sm font-medium text-gray-900 text-right">
                                            {{ invoice.total_ht || 0 }}
                                        </div>
                                    </td>
                                    <td class="px-4 py-1 whitespace-nowrap">
                                        <div class="text-xs sm:text-sm font-medium text-gray-900 text-right">
                                            {{ invoice.total_ttc || 0 }}
                                        </div>
                                    </td>
                                    <td class="px-4 py-1 whitespace-nowrap">
                                        <span
                                            class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                                            :class="getStatusClass(invoice.status)">
                                            {{ getStatusLabel(invoice.status) }}
                                        </span>
                                    </td>
                                    <td class="px-4 py-3 whitespace-nowrap text-right">
                                        <DropdownButton button-text="Actions" :items="[
                                            {
                                                label: 'Voir',
                                                type: 'router-link',
                                                to: `/invoices/${invoice.id}/show`,
                                            },
                                            {
                                                label: 'Actualiser',
                                                action: () => updateAutomaticInvoice(invoice),
                                                colorClass: 'text-yellow-600',
                                                disabled: invoice.spontaneous || invoice.status !== 'draft',
                                            },
                                            {
                                                label: 'Marquer payée',
                                                action: () => updateInvoiceStatusPaid(invoice),
                                                colorClass: 'text-green-600'
                                            },
                                            {
                                                label: 'Envoyer',
                                                action: () =>
                                                    openEmailModal(invoice.id, invoice.client?.email),
                                                colorClass: 'text-green-600',
                                            },
                                            {
                                                label: 'Générer PDF',
                                                action: () => $emit('download-pdf', invoice.id),
                                                colorClass: 'text-green-600',
                                            },
                                            {
                                                label: 'Supprimer',
                                                action: () => $emit('delete-invoice', invoice),
                                                colorClass: 'text-red-600',
                                            },
                                        ]" />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="sm:hidden dark:text-white dark:hover:text-gray-300">
                        <div v-for="invoice in invoices" :key="invoice.id" class="border-b border-gray-100 py-3">
                            <div class="px-3">
                                <div class="flex justify-between items-center">
                                    <div>
                                        <p class="text-xs font-medium text-gray-900">
                                            <router-link :to="`/invoices/${invoice.id}/show`"
                                                class="text-blue-600 hover:text-blue-800 hover:underline">
                                                {{ invoice.invoice_number }}
                                            </router-link>
                                        </p>
                                        <p class="text-xs text-gray-500">
                                            Échéance: {{ formatDate(invoice.due_date) }}
                                        </p>
                                    </div>
                                    <DropdownButton button-text="Actions" :items="[
                                        {
                                            label: 'Voir',
                                            type: 'router-link',
                                            to: `/invoices/${invoice.id}/show`,
                                        },
                                        {
                                            label: 'Marquer payée',
                                            action: () => updateInvoiceStatusPaid(invoice),
                                            colorClass: 'text-green-600',
                                            disabled: invoice.spontaneous || invoice.status !== 'draft',
                                        },
                                        {
                                            label: 'Envoyer',
                                            action: () =>
                                                openEmailModal(invoice.id, invoice.client?.email),
                                            colorClass: 'text-green-600',
                                        },
                                        {
                                            label: 'Télécharger PDF',
                                            action: () => $emit('download-pdf', invoice.id),
                                            colorClass: 'text-green-600',
                                        },
                                        {
                                            label: 'Supprimer',
                                            action: () => $emit('delete-invoice', invoice),
                                            colorClass: 'text-red-600',
                                        },
                                    ]" />
                                </div>
                                <div class="mt-2 space-y-1">
                                    <p class="text-xs text-gray-900 font-medium">
                                        Client: {{ invoice.client?.name }}
                                    </p>
                                    <p class="text-xs font-medium text-gray-900">
                                        Montant: {{ invoice.total_ttc || 0 }}
                                    </p>
                                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                                        :class="getStatusClass(invoice.status)">
                                        {{ getStatusLabel(invoice.status) }}
                                    </span>
                                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                                        :class="{
                                            'bg-blue-100 text-blue-800': !invoice.spontaneous,
                                            'bg-yellow-100 text-yellow-800': invoice.spontaneous,
                                        }">
                                        {{ invoice.spontaneous ? "Spontané" : "simple" }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div v-if="invoices.length"
                class="mt-3 py-6 px-2 flex justify-between items-center bg-gray-50 rounded-md mt-8">
                <div class="text-xs sm:text-sm text-gray-700 font-medium">
                    Page {{ currentPage }} sur {{ lastPage }}
                </div>
                <div class="flex space-x-1">
                    <button :disabled="currentPage === 1" @click="$emit('update-page', currentPage - 1)"
                        class="btn-secondary px-2 py-1 text-xs sm:text-sm rounded-md">
                        Précédent
                    </button>
                    <button :disabled="currentPage === lastPage" @click="$emit('update-page', currentPage + 1)"
                        class="btn-primary px-2 py-1 text-xs sm:text-sm rounded-md">
                        Suivant
                    </button>
                </div>
            </div>
            <EmailModal v-if="showEmailModal" :show="showEmailModal" :loading="loading"
                :default-email="selectedEmail || ''" @send-email="handleSendEmail" @close="showEmailModal = false" />
            <div>
                <AutomaticInvoiceModal v-if="invoicesStore.showAutomaticModal"
                    @close="invoicesStore.showAutomaticModal = false" @save="handleNormalInvoice" />
            </div>
            <div>
                <SpontaneousInvoiceModal v-if="invoicesStore.showSpontaneousModal"
                    :show="invoicesStore.showSpontaneousModal" @close="invoicesStore.showSpontaneousModal = false"
                    :clients="clientsStore.clients" :loading="invoicesStore.loading" @create="handleInvoiceCreate"
                    @addClient="handleAddClient" />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import {
    computed,
    defineProps,
    defineEmits,
    ref,
    onMounted,
    onUnmounted,
} from "vue";
import { DocumentTextIcon, ChevronDownIcon } from "@heroicons/vue/24/outline";
import InvoiceFilters from "./InvoiceFilters.vue";
import type { Client } from "../../stores/clients";
import type { User } from "../../stores/users";
import type { Invoice } from "../../stores/invoices";
import { useClientStore } from "../../stores/clients";
import { useInvoiceStore } from "../../stores/invoices";
import AutomaticInvoiceModal from "./AutomaticInvoiceModal.vue";
import DropdownButton from "../../components/ui/DropdownButton.vue";
import EmailModal from "../../components/invoices/EmailModal.vue";
import { useToastStore } from "../../stores/toast";
import SpontaneousInvoiceModal from "./SpontaneousInvoiceModal.vue";

const toastStore = useToastStore();
const props = defineProps<{
    invoices: Invoice[];
    loading: boolean;
    clients: Client[];
    users: User[];
    filters: {
        search_query?: string;
        status_filter?: string;
        period_filter?: string;
        client_id?: number | null;
        date_from?: string | null;
        due_date?: string | null;
        user_id?: number | null;
    };
    currentPage: number;
    lastPage: number;
    total: number;
}>();
const emit = defineEmits([
    "download-pdf",
    "delete-invoice",
    "update-page",
    "update-filters",
]);
const showEmailModal = ref(false);
const selectedInvoiceId = ref<number | null>(null);
const selectedEmail = ref<string | null>(null);
const showAddClientForm = ref(false);
const isOpen = ref(false); // État pour gérer l'ouverture du dropdown
const currentPage = computed(() => props.currentPage);
const lastPage = computed(() => props.lastPage);
const total = computed(() => props.total);
const invoicesStore = useInvoiceStore();
const clientsStore = useClientStore();
const filterComponent = ref<InstanceType<typeof InvoiceFilters> | null>(null);

const toggleDropdown = () => {
    isOpen.value = !isOpen.value;
};

const handleClickOutside = (event: MouseEvent) => {
    const dropdown = document.getElementById('create-invoice-dropdown');
    const button = event.target as Node;
    if (dropdown && !dropdown.contains(button) && !(button as HTMLElement).closest('button')) {
        isOpen.value = false;
    }
};

const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
        isOpen.value = false;
    }
};

const handleNormalInvoice = async (invoiceData: any) => {
    try {
        await invoicesStore.createAutomaticInvoice(invoiceData);
        invoicesStore.showAutomaticModal = false;
        await invoicesStore.fetchInvoices(); 
    } catch (error) {
        console.error("Erreur lors de la création de la facture normale:", error);
    }
};
const handleInvoiceCreate = async (formData: any) => {
    await invoicesStore.createSpontaneousInvoice(formData);
    toastStore.showToast("Facture rapide créée avec succès", "success");
    invoicesStore.showSpontaneousModal = false;
};

const updateAutomaticInvoice = async (invoice: Invoice) => {
    if (invoice.spontaneous) {
        toastStore.showToast('Impossible de mettre à jour une facture spontanée', 'error');
        return;
    }

    try {
        await invoicesStore.updateAutomaticInvoice(invoice.id, {
            client_id: invoice.client_id,
            invoice_date: invoice.invoice_date,
            due_date: invoice.due_date,
            period_start: invoice.period_start,
            period_end: invoice.period_end,
            include_taxes: invoice.total_ttc !== invoice.total_ht,
        });
        toastStore.showToast('Facture mise à jour avec succès', 'success');
        await invoicesStore.fetchInvoices(props.filters);
    } catch (error) {
        toastStore.showToast('Erreur lors de la mise à jour de la facture', 'error');
        console.error('Erreur lors de la mise à jour de la facture:', error);
    }
};

const updateInvoiceStatusPaid = async (invoice: Invoice) => {
    try {
        if (invoice.status !== 'paid') {
            await invoicesStore.markAsPaid(invoice.id);
            await invoicesStore.fetchInvoices(props.filters);
            toastStore.showToast('Facture marquée comme payée.', 'success');
        }
        else {
            await invoicesStore.markAsPaid(invoice.id);
            await invoicesStore.fetchInvoices(props.filters);
            toastStore.showToast('Facture marquée comme non payée.', 'success');
        }
        emit('update-page', props.currentPage); 
    } catch (error) {
        toastStore.showToast('Erreur lors de la mise à jour du statut.', 'error');
        console.error('Erreur lors de la mise à jour du statut:', error);
    }
};


// const markAsSent = async (invoice: Invoice) => {
//     try {
//         await invoicesStore.markAsSent(invoice.id);
//         toastStore.showToast('Facture mise à jour avec succès', 'success');
//         await invoicesStore.fetchInvoices(props.filters);
//     } catch (error) {
//         toastStore.showToast('Erreur lors de la mise à jour de la facture', 'error');
//         console.error('Erreur lors de la mise à jour de la facture:', error);
//     }
// };

const handleAddClient = async (clientData: any) => {
    await clientsStore.createClient(clientData);
    toastStore.showToast("Client ajouté avec succès", "success");
    showAddClientForm.value = false;
};
const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-CA", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};
const getStatusClass = (status: string) => {
    const classes = {
        draft: "bg-gray-100 text-gray-800",
        sent: "bg-blue-100 text-blue-800",
        paid: "bg-green-100 text-green-800",
        overdue: "bg-red-100 text-red-800",
    };
    return classes[status as keyof typeof classes] || classes.draft;
};
const getStatusLabel = (status: string) => {
    const labels = {
        draft: "Brouillon",
        sent: "Envoyée",
        paid: "Payée",
        overdue: "Échue",
    };
    return labels[status as keyof typeof labels] || status;
};
const openEmailModal = (invoiceId: number, email: string | undefined) => {
    selectedInvoiceId.value = invoiceId;
    selectedEmail.value = email || "";
    showEmailModal.value = true;
};
const handleSendEmail = () => {
    // Logique d'envoi d'email à implémenter
};

const handleDocumentClick = (event: MouseEvent) => {
    if (
        filterComponent.value &&
        !filterComponent.value.$el.contains(event.target as Node)
    ) {
        filterComponent.value.closeFilterPanel();
    }
};

onMounted(() => {
    document.addEventListener("click", handleClickOutside);
    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("keydown", handleKeydown);
    Promise.all([invoicesStore.fetchInvoices(), clientsStore.fetchClients()]);
});

onUnmounted(() => {
    document.removeEventListener("click", handleClickOutside);
    document.removeEventListener("click", handleDocumentClick);
    document.removeEventListener("keydown", handleKeydown);
});
</script>