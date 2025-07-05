<template>
    <div class="space-y-6">
      <!-- Header avec contrôles de navigation -->
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Calendrier</h1>
          <p class="text-gray-600 dark:text-gray-400">Planifiez et gérez vos événements et feuilles de temps</p>
        </div>

        <div class="flex flex-col sm:flex-row gap-3">
          <button @click="showEventModal = true" class="btn-secondary">
            <PlusIcon class="h-5 w-5 mr-2" />
            Nouvel événement
          </button>
          <button @click="showTimesheetModal = true" class="btn-primary">
            <ClockIcon class="h-5 w-5 mr-2" />
            Nouvelle entrée temps
          </button>
        </div>
      </div>

      <!-- Contrôles de navigation et vue -->
      <div class="card">
        <div class="card-body">
          <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <!-- Navigation temporelle -->
            <div class="flex items-center space-x-4">
              <div class="flex items-center space-x-2">
                <button @click="navigatePrevious" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <ChevronLeftIcon class="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
                <button @click="navigateToday" class="px-3 py-2 text-sm font-medium text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors">
                  Aujourd'hui
                </button>
                <button @click="navigateNext" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <ChevronRightIcon class="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
              </div>

              <div class="text-lg font-semibold text-gray-900 dark:text-white">
                {{ formatCurrentPeriod() }}
              </div>
            </div>

            <!-- Sélecteur de vue et filtres -->
            <div class="flex items-center space-x-3">
              <!-- Filtre par catégorie -->
              <Select2
                v-model="selectedCategories"
                :options="categoryOptions"
                placeholder="Filtrer par catégorie"
                multiple
                class="w-48"
              />

              <!-- Sélecteur de vue -->
              <div class="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  v-for="view in viewTypes"
                  :key="view.type"
                  @click="setView(view.type)"
                  :class="[
                    'px-3 py-1.5 text-sm font-medium rounded-md transition-all',
                    calendarStore.currentView.type === view.type
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  ]"
                >
                  <component :is="view.icon" class="h-4 w-4 mr-1.5 inline" />
                  {{ view.label }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Vue principale du calendrier -->
      <div class="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <!-- Calendrier principal -->
        <div class="xl:col-span-3">
          <div class="card">
            <div class="card-body p-0">
              <!-- Vue Mois -->
              <div v-if="calendarStore.currentView.type === 'month'" class="calendar-month">
                <div class="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
                  <div v-for="day in weekDays" :key="day"
                       class="p-3 text-center text-sm font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800">
                    {{ day }}
                  </div>
                </div>

                <div class="grid grid-cols-7">
                  <div
                    v-for="day in calendarDays"
                    :key="day.date.toISOString()"
                    :class="[
                      'calendar-day border-r border-b border-gray-200 dark:border-gray-700 p-2 cursor-pointer transition-colors',
                      !day.isCurrentMonth && 'bg-gray-50 dark:bg-gray-800 text-gray-400',
                      day.isToday && 'bg-blue-50 dark:bg-blue-900/20',
                      'hover:bg-gray-50 dark:hover:bg-gray-700'
                    ]"
                    @click="selectDate(day.date)"
                  >
                    <div class="flex items-center justify-between mb-1">
                      <span :class="[
                        'text-sm font-medium',
                        day.isToday && 'text-primary-600 dark:text-primary-400',
                        !day.isCurrentMonth && 'text-gray-400'
                      ]">
                        {{ day.date.getDate() }}
                      </span>
                      <div v-if="getDayHours(day.date) > 0" class="text-xs text-green-600 dark:text-green-400 font-medium">
                        {{ getDayHours(day.date) }}h
                      </div>
                    </div>

                    <div class="space-y-1">
                      <div
                        v-for="event in getEventsForDay(day.date).slice(0, 3)"
                        :key="event.id"
                        :class="[
                          'calendar-event text-xs p-1 rounded truncate cursor-pointer transition-all hover:shadow-md',
                          getEventTypeClass(event)
                        ]"
                        @click.stop="selectEvent(event)"
                      >
                        <div class="flex items-center space-x-1">
                          <div v-if="event.type === 'timesheet'" class="w-2 h-2 bg-current rounded-full opacity-60"></div>
                          <span class="truncate">{{ event.title }}</span>
                        </div>
                      </div>

                      <div v-if="getEventsForDay(day.date).length > 3"
                           class="text-xs text-gray-500 dark:text-gray-400 pl-1">
                        +{{ getEventsForDay(day.date).length - 3 }} autres
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Vue Semaine -->
              <div v-else-if="calendarStore.currentView.type === 'week'" class="calendar-week">
                <div class="grid grid-cols-8 border-b border-gray-200 dark:border-gray-700">
                  <div class="p-3 border-r border-gray-200 dark:border-gray-700"></div>
                  <div v-for="day in weekDays" :key="day"
                       class="p-3 text-center text-sm font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
                    <div>{{ day }}</div>
                    <div class="text-lg font-bold text-gray-900 dark:text-white mt-1">
                      {{ getWeekDayDate(day) }}
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-8 min-h-96">
                  <!-- Colonne des heures -->
                  <div class="border-r border-gray-200 dark:border-gray-700">
                    <div v-for="hour in 24" :key="hour"
                         class="h-12 border-b border-gray-100 dark:border-gray-700 p-2 text-xs text-gray-500 dark:text-gray-400">
                      {{ String(hour - 1).padStart(2, '0') }}:00
                    </div>
                  </div>

                  <!-- Colonnes des jours -->
                  <div v-for="day in 7" :key="day"
                       class="border-r border-gray-200 dark:border-gray-700 relative">
                    <div v-for="hour in 24" :key="hour"
                         class="h-12 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                         @click="createEventAtTime(day, hour - 1)">
                    </div>

                    <!-- Événements de la journée -->
                    <div class="absolute inset-0 pointer-events-none">
                      <div
                        v-for="event in getWeekDayEvents(day)"
                        :key="event.id"
                        :class="[
                          'absolute left-1 right-1 p-1 rounded text-xs cursor-pointer pointer-events-auto',
                          getEventTypeClass(event)
                        ]"
                        :style="getEventPosition(event)"
                        @click="selectEvent(event)"
                      >
                        <div class="font-medium truncate">{{ event.title }}</div>
                        <div v-if="event.type === 'timesheet'" class="text-xs opacity-75">
                          {{ event.hours }}h - {{ event.client }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Vue Jour -->
              <div v-else-if="calendarStore.currentView.type === 'day'" class="calendar-day-view">
                <div class="border-b border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800">
                  <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                    {{ formatDate(calendarStore.currentView.date, 'full') }}
                  </h3>
                  <div class="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {{ getDayEvents().length }} événement(s) • {{ getDayHours(calendarStore.currentView.date) }}h travaillées
                  </div>
                </div>

                <div class="grid grid-cols-12 min-h-96">
                  <!-- Colonne des heures -->
                  <div class="col-span-2 border-r border-gray-200 dark:border-gray-700">
                    <div v-for="hour in 24" :key="hour"
                         class="h-16 border-b border-gray-100 dark:border-gray-700 p-2 text-sm text-gray-500 dark:text-gray-400">
                      {{ String(hour - 1).padStart(2, '0') }}:00
                    </div>
                  </div>

                  <!-- Zone des événements -->
                  <div class="col-span-10 relative">
                    <div v-for="hour in 24" :key="hour"
                         class="h-16 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                         @click="createEventAtTime(1, hour - 1)">
                    </div>

                    <!-- Événements -->
                    <div class="absolute inset-0">
                      <div
                        v-for="event in getDayEvents()"
                        :key="event.id"
                        :class="[
                          'absolute left-2 right-2 p-2 rounded shadow-sm cursor-pointer',
                          getEventTypeClass(event)
                        ]"
                        :style="getEventPosition(event)"
                        @click="selectEvent(event)"
                      >
                        <div class="font-medium">{{ event.title }}</div>
                        <div class="text-sm opacity-75 mt-1">
                          {{ formatTime(event.start) }} - {{ formatTime(event.end) }}
                        </div>
                        <div v-if="event.type === 'timesheet'" class="text-sm opacity-75">
                          {{ event.client }} • {{ event.hours }}h
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Vue Liste -->
              <div v-else-if="calendarStore.currentView.type === 'list'" class="calendar-list p-4">
                <div class="space-y-4">
                  <div v-for="(dayEvents, date) in groupedEvents" :key="date" class="border-l-4 border-primary-500 pl-4">
                    <h4 class="font-semibold text-gray-900 dark:text-white mb-2">
                      {{ formatDate(new Date(date), 'medium') }}
                    </h4>

                    <div class="space-y-2">
                      <div
                        v-for="event in dayEvents"
                        :key="event.id"
                        :class="[
                          'p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md',
                          getEventTypeClass(event, 'border')
                        ]"
                        @click="selectEvent(event)"
                      >
                        <div class="flex items-center justify-between">
                          <div class="flex items-center space-x-3">
                            <div :class="['w-3 h-3 rounded-full', getEventTypeClass(event, 'dot')]"></div>
                            <div>
                              <div class="font-medium text-gray-900 dark:text-white">{{ event.title }}</div>
                              <div class="text-sm text-gray-600 dark:text-gray-400">
                                {{ formatTime(event.start) }} - {{ formatTime(event.end) }}
                              </div>
                            </div>
                          </div>

                          <div v-if="event.type === 'timesheet'" class="text-right">
                            <div class="text-sm font-medium text-green-600 dark:text-green-400">{{ event.hours }}h</div>
                            <div class="text-xs text-gray-500 dark:text-gray-400">{{ event.client }}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div v-if="Object.keys(groupedEvents).length === 0" class="text-center py-8">
                    <CalendarIcon class="mx-auto h-12 w-12 text-gray-400" />
                    <p class="mt-2 text-gray-500 dark:text-gray-400">Aucun événement pour cette période</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="xl:col-span-1 space-y-6">
          <!-- Mini calendrier -->
          <div class="card">
            <div class="card-header">
              <h3 class="text-sm font-medium text-gray-900 dark:text-white">Navigation</h3>
            </div>
            <div class="card-body">
              <div class="mini-calendar">
                <div class="grid grid-cols-7 gap-1 mb-2">
                  <div v-for="day in ['D', 'L', 'M', 'M', 'J', 'V', 'S']" :key="day"
                       class="text-center text-xs font-medium text-gray-500 dark:text-gray-400 p-1">
                    {{ day }}
                  </div>
                </div>

                <div class="grid grid-cols-7 gap-1">
                  <button
                    v-for="day in miniCalendarDays"
                    :key="day.date.toISOString()"
                    :class="[
                      'p-1 text-xs rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors',
                      !day.isCurrentMonth && 'text-gray-400',
                      day.isToday && 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400',
                      day.hasEvents && 'font-bold'
                    ]"
                    @click="navigateToDate(day.date)"
                  >
                    {{ day.date.getDate() }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Événements à venir -->
          <div class="card">
            <div class="card-header">
              <h3 class="text-sm font-medium text-gray-900 dark:text-white">Événements à venir</h3>
            </div>
            <div class="card-body">
              <div class="space-y-3">
                <div
                  v-for="event in upcomingEvents"
                  :key="event.id"
                  :class="[
                    'p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md',
                    getEventTypeClass(event, 'border')
                  ]"
                  @click="selectEvent(event)"
                >
                  <div class="flex items-center space-x-2">
                    <div :class="['w-2 h-2 rounded-full', getEventTypeClass(event, 'dot')]"></div>
                    <div class="flex-1 min-w-0">
                      <div class="text-sm font-medium text-gray-900 dark:text-white truncate">{{ event.title }}</div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">
                        {{ formatDate(event.start, 'short') }} {{ formatTime(event.start) }}
                      </div>
                    </div>
                  </div>
                </div>

                <div v-if="upcomingEvents.length === 0" class="text-center py-4">
                  <p class="text-sm text-gray-500 dark:text-gray-400">Aucun événement à venir</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Résumé de la semaine -->
          <div class="card">
            <div class="card-header">
              <h3 class="text-sm font-medium text-gray-900 dark:text-white">Cette semaine</h3>
            </div>
            <div class="card-body">
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600 dark:text-gray-400">Heures travaillées</span>
                  <span class="text-sm font-medium text-gray-900 dark:text-white">{{ weeklyStats.totalHours }}h</span>
                </div>

                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600 dark:text-gray-400">Heures facturables</span>
                  <span class="text-sm font-medium text-green-600 dark:text-green-400">{{ weeklyStats.billableHours }}h</span>
                </div>

                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600 dark:text-gray-400">Événements</span>
                  <span class="text-sm font-medium text-gray-900 dark:text-white">{{ weeklyStats.events }}</span>
                </div>

                <div class="pt-2 border-t border-gray-200 dark:border-gray-700">
                  <div class="flex items-center justify-between">
                    <span class="text-sm font-medium text-gray-900 dark:text-white">Revenus estimés</span>
                    <span class="text-sm font-bold text-primary-600 dark:text-primary-400">
                      {{ formatCurrency(weeklyStats.estimatedRevenue) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Nouvel Événement -->
      <div v-if="showEventModal" class="fixed inset-0 z-50 overflow-y-auto">
        <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showEventModal = false"></div>

          <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <div class="w-full">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">
                    Nouvel événement
                  </h3>

                  <form @submit.prevent="handleCreateEvent" class="space-y-4">
                    <div>
                      <label class="form-label">Titre *</label>
                      <input
                        v-model="eventForm.title"
                        type="text"
                        required
                        class="form-input"
                        placeholder="Titre de l'événement"
                      />
                    </div>

                    <div>
                      <label class="form-label">Type d'événement</label>
                      <Select2
                        v-model="eventForm.category"
                        :options="eventCategories"
                        placeholder="Sélectionnez un type"
                      />
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="form-label">Date de début *</label>
                        <input
                          v-model="eventForm.startDate"
                          type="date"
                          required
                          class="form-input"
                        />
                      </div>

                      <div>
                        <label class="form-label">Heure de début</label>
                        <input
                          v-model="eventForm.startTime"
                          type="time"
                          class="form-input"
                        />
                      </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="form-label">Date de fin</label>
                        <input
                          v-model="eventForm.endDate"
                          type="date"
                          class="form-input"
                        />
                      </div>

                      <div>
                        <label class="form-label">Heure de fin</label>
                        <input
                          v-model="eventForm.endTime"
                          type="time"
                          class="form-input"
                        />
                      </div>
                    </div>

                    <div class="flex items-center">
                      <input
                        v-model="eventForm.allDay"
                        type="checkbox"
                        class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <label class="ml-2 block text-sm text-gray-900 dark:text-white">
                        Événement toute la journée
                      </label>
                    </div>

                    <div>
                      <label class="form-label">Description</label>
                      <textarea
                        v-model="eventForm.description"
                        rows="3"
                        class="form-input"
                        placeholder="Description de l'événement..."
                      ></textarea>
                    </div>

                    <div>
                      <label class="form-label">Lieu</label>
                      <input
                        v-model="eventForm.location"
                        type="text"
                        class="form-input"
                        placeholder="Lieu de l'événement"
                      />
                    </div>
                  </form>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                @click="handleCreateEvent"
                :disabled="calendarStore.loading"
                class="btn-primary mr-3"
              >
                <span v-if="calendarStore.loading">Création...</span>
                <span v-else>Créer l'événement</span>
              </button>
              <button
                type="button"
                @click="showEventModal = false"
                class="btn-secondary"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Nouvelle Entrée Temps -->
      <div v-if="showTimesheetModal" class="fixed inset-0 z-50 overflow-y-auto">
        <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showTimesheetModal = false"></div>

          <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <div class="w-full">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">
                    Nouvelle entrée de temps
                  </h3>

                  <form @submit.prevent="handleCreateTimesheet" class="space-y-4">
                    <div>
                      <label class="form-label">Client *</label>
                      <Select2
                        v-model="timesheetForm.client_id"
                        :options="clientOptions"
                        placeholder="Sélectionnez un client"
                        required
                      />
                    </div>

                    <div>
                      <label class="form-label">Projet</label>
                      <input
                        v-model="timesheetForm.project_name"
                        type="text"
                        class="form-input"
                        placeholder="Nom du projet"
                      />
                    </div>

                    <div>
                      <label class="form-label">Description *</label>
                      <textarea
                        v-model="timesheetForm.description"
                        required
                        rows="3"
                        class="form-input"
                        placeholder="Description du travail effectué..."
                      ></textarea>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="form-label">Date *</label>
                        <input
                          v-model="timesheetForm.date"
                          type="date"
                          required
                          class="form-input"
                        />
                      </div>

                      <div>
                        <label class="form-label">Heures *</label>
                        <input
                          v-model.number="timesheetForm.hours"
                          type="number"
                          min="0"
                          step="0.25"
                          required
                          class="form-input"
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="form-label">Heure de début</label>
                        <input
                          v-model="timesheetForm.startTime"
                          type="time"
                          class="form-input"
                        />
                      </div>

                      <div>
                        <label class="form-label">Heure de fin</label>
                        <input
                          v-model="timesheetForm.endTime"
                          type="time"
                          class="form-input"
                        />
                      </div>
                    </div>

                    <div>
                      <label class="form-label">Taux horaire (CAD)</label>
                      <div class="relative">
                        <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                        <input
                          v-model.number="timesheetForm.hourly_rate"
                          type="number"
                          min="0"
                          step="0.01"
                          class="pl-8 form-input"
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    <div class="flex items-center">
                      <input
                        v-model="timesheetForm.is_billable"
                        type="checkbox"
                        class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <label class="ml-2 block text-sm text-gray-900 dark:text-white">
                        Temps facturable
                      </label>
                    </div>
                  </form>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                @click="handleCreateTimesheet"
                :disabled="timesheetStore.loading"
                class="btn-primary mr-3"
              >
                <span v-if="timesheetStore.loading">Création...</span>
                <span v-else>Créer l'entrée</span>
              </button>
              <button
                type="button"
                @click="showTimesheetModal = false"
                class="btn-secondary"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Détails Événement -->
      <div v-if="selectedEvent" class="fixed inset-0 z-50 overflow-y-auto">
        <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="selectedEvent = null"></div>

          <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <div class="w-full">
                  <div class="flex items-center justify-between mb-4">
                    <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white">
                      {{ selectedEvent.title }}
                    </h3>
                    <span :class="['px-2 py-1 rounded-full text-xs font-medium', getEventTypeClass(selectedEvent)]">
                      {{ selectedEvent.category }}
                    </span>
                  </div>

                  <div class="space-y-3">
                    <div class="flex items-center space-x-3">
                      <CalendarIcon class="h-5 w-5 text-gray-400" />
                      <span class="text-sm text-gray-600 dark:text-gray-400">
                        {{ formatDate(selectedEvent.start, 'full') }}
                      </span>
                    </div>

                    <div v-if="!selectedEvent.allDay" class="flex items-center space-x-3">
                      <ClockIcon class="h-5 w-5 text-gray-400" />
                      <span class="text-sm text-gray-600 dark:text-gray-400">
                        {{ formatTime(selectedEvent.start) }} - {{ formatTime(selectedEvent.end) }}
                      </span>
                    </div>

                    <div v-if="selectedEvent.location" class="flex items-center space-x-3">
                      <MapPinIcon class="h-5 w-5 text-gray-400" />
                      <span class="text-sm text-gray-600 dark:text-gray-400">{{ selectedEvent.location }}</span>
                    </div>

                    <div v-if="selectedEvent.description" class="flex items-start space-x-3">
                      <DocumentTextIcon class="h-5 w-5 text-gray-400 mt-0.5" />
                      <span class="text-sm text-gray-600 dark:text-gray-400">{{ selectedEvent.description }}</span>
                    </div>

                    <!-- Informations spécifiques aux timesheets -->
                    <div v-if="selectedEvent.type === 'timesheet'" class="border-t border-gray-200 dark:border-gray-700 pt-3 mt-3">
                      <div class="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span class="text-gray-500 dark:text-gray-400">Client:</span>
                          <span class="ml-2 font-medium text-gray-900 dark:text-white">{{ selectedEvent.client }}</span>
                        </div>
                        <div>
                          <span class="text-gray-500 dark:text-gray-400">Heures:</span>
                          <span class="ml-2 font-medium text-gray-900 dark:text-white">{{ selectedEvent.hours }}h</span>
                        </div>
                        <div>
                          <span class="text-gray-500 dark:text-gray-400">Taux:</span>
                          <span class="ml-2 font-medium text-gray-900 dark:text-white">{{ formatCurrency(selectedEvent.hourly_rate) }}/h</span>
                        </div>
                        <div>
                          <span class="text-gray-500 dark:text-gray-400">Total:</span>
                          <span class="ml-2 font-medium text-green-600 dark:text-green-400">{{ formatCurrency(selectedEvent.total) }}</span>
                        </div>
                      </div>

                      <div class="mt-3">
                        <span :class="[
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                          selectedEvent.is_billable ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        ]">
                          {{ selectedEvent.is_billable ? 'Facturable' : 'Non facturable' }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                @click="editEvent(selectedEvent)"
                class="btn-primary mr-3"
              >
                Modifier
              </button>
              <button
                type="button"
                @click="deleteEvent(selectedEvent)"
                class="btn-danger mr-3"
              >
                Supprimer
              </button>
              <button
                type="button"
                @click="selectedEvent = null"
                class="btn-secondary"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed, onMounted, reactive, watch } from 'vue'
  import { useCalendarStore } from '../../stores/calendars'

  import { useTimesheetStore } from '../../stores/timesheets'
  import { useClientStore } from '../../stores/clients'
  import Select2 from '../../components/ui/Select2.vue'

  import {
    PlusIcon,
    ClockIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    CalendarIcon,
    MapPinIcon,
    DocumentTextIcon,
    Squares2X2Icon,
    ListBulletIcon,
    ViewColumnsIcon,
    EyeIcon
  } from '@heroicons/vue/24/outline'

  const calendarStore = useCalendarStore()
  const timesheetStore = useTimesheetStore()
  const clientStore = useClientStore()

  const showEventModal = ref(false)
  const showTimesheetModal = ref(false)
  const selectedEvent = ref<any>(null)
  const selectedCategories = ref<string[]>([])

  const eventForm = reactive({
    title: '',
    category: 'work',
    startDate: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endDate: new Date().toISOString().split('T')[0],
    endTime: '10:00',
    allDay: false,
    description: '',
    location: ''
  })

  const timesheetForm = reactive({
    client_id: '',
    project_name: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    hours: 1,
    startTime: '09:00',
    endTime: '10:00',
    hourly_rate: 75,
    is_billable: true
  })

  const weekDays = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']

  const viewTypes = [
    { type: 'month', label: 'Mois', icon: Squares2X2Icon },
    { type: 'week', label: 'Semaine', icon: ViewColumnsIcon },
    { type: 'day', label: 'Jour', icon: EyeIcon },
    { type: 'list', label: 'Liste', icon: ListBulletIcon }
  ]

  const eventCategories = [
    { value: 'work', label: 'Travail', color: '#2563eb' },
    { value: 'meeting', label: 'Réunion', color: '#0891b2' },
    { value: 'personal', label: 'Personnel', color: '#dc2626' },
    { value: 'business', label: 'Affaires', color: '#059669' },
    { value: 'holiday', label: 'Vacances', color: '#7c3aed' },
    { value: 'deadline', label: 'Échéance', color: '#dc2626' }
  ]

  const categoryOptions = computed(() => [
    { value: '', label: 'Toutes les catégories' },
    ...eventCategories,
    { value: 'timesheet', label: 'Feuilles de temps', color: '#10b981' }
  ])

  const clientOptions = computed(() =>
    clientStore.clients.map(client => ({
      value: client.id,
      label: client.name
    }))
  )

  const calendarDays = computed(() => calendarStore.getCalendarDays())

  const miniCalendarDays = computed(() => {
    // Simplified mini calendar for current month
    return calendarStore.getCalendarDays()
  })

  const upcomingEvents = computed(() => calendarStore.upcomingEvents)

  const groupedEvents = computed(() => {
    const events = getFilteredEvents()
    const grouped: { [key: string]: any[] } = {}

    events.forEach(event => {
      const dateKey = event.start.toISOString().split('T')[0]
      if (!grouped[dateKey]) {
        grouped[dateKey] = []
      }
      grouped[dateKey].push(event)
    })

    return grouped
  })

  const weeklyStats = computed(() => {
    const events = getFilteredEvents()
    const timesheetEvents = events.filter(e => e.type === 'timesheet')

    return {
      totalHours: timesheetEvents.reduce((sum, e) => sum + (e.hours || 0), 0),
      billableHours: timesheetEvents.filter(e => e.is_billable).reduce((sum, e) => sum + (e.hours || 0), 0),
      events: events.length,
      estimatedRevenue: timesheetEvents
        .filter(e => e.is_billable)
        .reduce((sum, e) => sum + ((e.hours || 0) * (e.hourly_rate || 0)), 0)
    }
  })

  // Methods
  const getFilteredEvents = () => {
    let events = [...calendarStore.events]

    if (selectedCategories.value.length > 0) {
      events = events.filter(event =>
        selectedCategories.value.includes(event.category) ||
        (selectedCategories.value.includes('timesheet') && event.type === 'timesheet')
      )
    }

    return events
  }

  const getEventsForDay = (date: Date) => {
    return getFilteredEvents().filter(event => {
      const eventDate = new Date(event.start)
      return eventDate.toDateString() === date.toDateString()
    })
  }

  const getDayEvents = () => {
    return getEventsForDay(calendarStore.currentView.date)
  }

  const getWeekDayEvents = (dayIndex: number) => {
    const startOfWeek = new Date(calendarStore.currentView.date)
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + dayIndex)
    return getEventsForDay(startOfWeek)
  }

  const getDayHours = (date: Date) => {
    const events = getEventsForDay(date).filter(e => e.type === 'timesheet')
    return events.reduce((sum, e) => sum + (e.hours || 0), 0)
  }

  const getWeekDayDate = (dayName: string) => {
    const dayIndex = weekDays.indexOf(dayName)
    const startOfWeek = new Date(calendarStore.currentView.date)
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + dayIndex)
    return startOfWeek.getDate()
  }

  const getEventTypeClass = (event: any, variant: string = 'default') => {
    const category = calendarStore.eventCategories[event.category] || calendarStore.eventCategories.work

    if (variant === 'border') {
      return `border-l-4 border-[${category.color}] bg-gray-50 dark:bg-gray-700`
    } else if (variant === 'dot') {
      return `bg-[${category.color}]`
    }

    return `bg-[${category.bgColor}] text-[${category.color}] border border-[${category.color}]/20`
  }

  const getEventPosition = (event: any) => {
    const start = new Date(event.start)
    const end = new Date(event.end)

    const startHour = start.getHours() + start.getMinutes() / 60
    const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60)

    return {
      top: `${startHour * 4}rem`,
      height: `${Math.max(duration * 4, 1)}rem`
    }
  }

  const formatCurrentPeriod = () => {
    const date = calendarStore.currentView.date
    const type = calendarStore.currentView.type

    switch (type) {
      case 'month':
        return date.toLocaleDateString('fr-CA', { month: 'long', year: 'numeric' })
      case 'week':
        const startOfWeek = new Date(date)
        startOfWeek.setDate(date.getDate() - date.getDay())
        const endOfWeek = new Date(startOfWeek)
        endOfWeek.setDate(startOfWeek.getDate() + 6)
        return `${startOfWeek.getDate()} - ${endOfWeek.getDate()} ${endOfWeek.toLocaleDateString('fr-CA', { month: 'long', year: 'numeric' })}`
      case 'day':
        return date.toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      default:
        return ''
    }
  }

  const formatDate = (date: Date, format: string = 'medium') => {
    const options: Intl.DateTimeFormatOptions = {}

    switch (format) {
      case 'full':
        options.weekday = 'long'
        options.day = 'numeric'
        options.month = 'long'
        options.year = 'numeric'
        break
      case 'medium':
        options.day = 'numeric'
        options.month = 'long'
        options.year = 'numeric'
        break
      case 'short':
        options.day = 'numeric'
        options.month = 'short'
        break
    }

    return date.toLocaleDateString('fr-CA', options)
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount)
  }

  const setView = (type: string) => {
    calendarStore.setView({ type: type as any, date: calendarStore.currentView.date })
  }

  const navigatePrevious = () => {
    calendarStore.navigatePrevious()
  }

  const navigateNext = () => {
    calendarStore.navigateNext()
  }

  const navigateToday = () => {
    calendarStore.navigateToday()
  }

  const navigateToDate = (date: Date) => {
    calendarStore.navigateToDate(date)
  }

  const selectDate = (date: Date) => {
    calendarStore.navigateToDate(date)
    if (calendarStore.currentView.type === 'month') {
      setView('day')
    }
  }

  const selectEvent = (event: any) => {
    selectedEvent.value = event
  }

  const createEventAtTime = (dayIndex: number, hour: number) => {
    const date = new Date(calendarStore.currentView.date)

    if (calendarStore.currentView.type === 'week') {
      date.setDate(date.getDate() - date.getDay() + dayIndex)
    }

    eventForm.startDate = date.toISOString().split('T')[0]
    eventForm.startTime = `${String(hour).padStart(2, '0')}:00`
    eventForm.endTime = `${String(hour + 1).padStart(2, '0')}:00`

    showEventModal.value = true
  }

  const handleCreateEvent = async () => {
    const startDateTime = new Date(`${eventForm.startDate}T${eventForm.startTime}`)
    const endDateTime = new Date(`${eventForm.endDate || eventForm.startDate}T${eventForm.endTime}`)

    const eventData = {
      title: eventForm.title,
      description: eventForm.description,
      start: startDateTime,
      end: endDateTime,
      allDay: eventForm.allDay,
      category: eventForm.category,
      color: calendarStore.eventCategories[eventForm.category]?.color || '#2563eb',
      location: eventForm.location
    }

    const created = await calendarStore.createEvent(eventData)
    if (created) {
      showEventModal.value = false
      // Reset form
      Object.assign(eventForm, {
        title: '',
        category: 'work',
        startDate: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endDate: new Date().toISOString().split('T')[0],
        endTime: '10:00',
        allDay: false,
        description: '',
        location: ''
      })
    }
  }

  const handleCreateTimesheet = async () => {
    const startDateTime = new Date(`${timesheetForm.date}T${timesheetForm.startTime}`)
    const endDateTime = new Date(`${timesheetForm.date}T${timesheetForm.endTime}`)

    // Calculate hours if not provided
    if (!timesheetForm.hours && timesheetForm.startTime && timesheetForm.endTime) {
      const duration = (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60)
      timesheetForm.hours = Math.round(duration * 4) / 4 // Round to nearest 15 minutes
    }

    const timesheetData = {
      ...timesheetForm,
      total: timesheetForm.hours * timesheetForm.hourly_rate
    }

    // Create timesheet entry
    const created = await timesheetStore.addEntry(1, timesheetData) // Assuming timesheet ID 1

    if (created) {
      // Also create calendar event
      const client = clientStore.clients.find(c => c.id === timesheetForm.client_id)
      const eventData = {
        title: `${client?.name || 'Client'} - ${timesheetForm.project_name || 'Travail'}`,
        description: timesheetForm.description,
        start: startDateTime,
        end: endDateTime,
        allDay: false,
        category: 'work',
        color: '#10b981',
        type: 'timesheet',
        timesheet: {
          client_id: timesheetForm.client_id,
          project_name: timesheetForm.project_name,
          hourly_rate: timesheetForm.hourly_rate,
          is_billable: timesheetForm.is_billable,
          hours: timesheetForm.hours,
          total: timesheetData.total,
          client: client?.name
        }
      }

      await calendarStore.createEvent(eventData)

      showTimesheetModal.value = false
      // Reset form
      Object.assign(timesheetForm, {
        client_id: '',
        project_name: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        hours: 1,
        startTime: '09:00',
        endTime: '10:00',
        hourly_rate: 75,
        is_billable: true
      })
    }
  }

  const editEvent = (event: any) => {
    // TODO: Implement edit functionality
    console.log('Edit event:', event)
    selectedEvent.value = null
  }

  const deleteEvent = async (event: any) => {
    if (confirm('Supprimer cet événement ?')) {
      await calendarStore.deleteEvent(event.id)
      selectedEvent.value = null
    }
  }

  // Watch for timesheet form changes to auto-calculate
  watch([() => timesheetForm.startTime, () => timesheetForm.endTime], () => {
    if (timesheetForm.startTime && timesheetForm.endTime) {
      const start = new Date(`2000-01-01T${timesheetForm.startTime}`)
      const end = new Date(`2000-01-01T${timesheetForm.endTime}`)
      const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
      if (duration > 0) {
        timesheetForm.hours = Math.round(duration * 4) / 4
      }
    }
  })

  onMounted(async () => {
    await Promise.all([
      calendarStore.fetchEvents(),
      clientStore.fetchClients()
    ])
  })
  </script>

  <style scoped>
  .calendar-day {
    min-height: 120px;
  }

  .calendar-event {
    font-size: 0.75rem;
    line-height: 1.2;
  }

  .mini-calendar {
    font-size: 0.75rem;
  }

  .calendar-month .calendar-day:hover {
    background-color: rgba(59, 130, 246, 0.05);
  }

  .calendar-week,
  .calendar-day-view {
    font-size: 0.875rem;
  }

  @media (max-width: 768px) {
    .calendar-day {
      min-height: 80px;
    }

    .calendar-event {
      font-size: 0.625rem;
    }
  }
  </style>