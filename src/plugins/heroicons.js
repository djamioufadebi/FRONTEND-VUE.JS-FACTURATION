import { defineAsyncComponent } from 'vue';
import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { TableCellsIcon, EnvelopeIcon } from '@heroicons/vue/24/outline';

/* UsersIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  ArrowTrendingDownIcon */

export default {
  install(app) {
    app.component('TableCellsIcon', TableCellsIcon);
    app.component('EnvelopeIcon', EnvelopeIcon);
  },
};