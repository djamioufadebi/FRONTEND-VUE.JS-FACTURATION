<template>
    <div>
        <h1>Profils de l'utilisateur</h1>
        <p>Liste des profils de l'utilisateur</p>

        <div v-if="loading" class="loading">Chargement...</div>
        <div v-else>
            <table v-if="userProfiles.length" class="profiles-table">
                <thead>
                    <tr>
                        <th>Nom du profil</th>
                        <th>Email</th>
                        <th>Date de création</th>
                        <th>Rôle</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="profile in userProfiles" :key="profile.id">
                        <td>{{ profile.name }}</td>
                        <td>{{ profile.email }}</td>
                        <td>{{ formatDate(profile.created_at) }}</td>
                        <td>{{ profile.role }}</td>
                    </tr>
                </tbody>
            </table>
            <div v-else>
                Aucun profil trouvé.
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useUserStore } from '../../../stores/users';
import { fetchUserProfiles } from '../../../stores/auth';

const userStore = useUserStore();
const userProfiles = ref<any[]>([]);
const loading = ref(true);

function formatDate(dateStr: string) {
    const date = new Date(dateStr);
    return date.toLocaleDateString();
}

onMounted(async () => {
    loading.value = true;
    try {
        userProfiles.value = await fetchUserProfiles();
    } catch (e) {
        userProfiles.value = [];
    } finally {
        loading.value = false;
    }
});
</script>

<style scoped>
.loading {
    color: #888;
    font-style: italic;
}
.profiles-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
}
.profiles-table th, .profiles-table td {
    border: 1px solid #ddd;
    padding: 8px;
}
.profiles-table th {
    background: #f5f5f5;
}
</style>
