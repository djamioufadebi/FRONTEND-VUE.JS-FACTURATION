import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import {
  faFileArrowDown, // Remplace DocumentArrowDownIcon
  faTableCells,     // Remplace TableCellsIcon
  faEnvelope,       // Remplace EnvelopeIcon
} from '@fortawesome/free-solid-svg-icons';

library.add(faFileArrowDown, faTableCells, faEnvelope);

export default {
  install(app) {
    app.component('font-awesome-icon', FontAwesomeIcon);
  },
};