/* import { defineStore } from 'pinia';
import { useToast, POSITION } from 'vue-toastification';
import type { ToastID, ToastOptions } from 'vue-toastification/dist/types/types';
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';


type ToastVariant = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: ToastID;
  message: string;
  type: ToastVariant;
}

interface ApiResponse {
  data?: {
    success?: boolean;
    message?: string;
    type?: ToastVariant;
  };
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
      errors?: Record<string, string[]>;
    };
  };
  message?: string;
}

export const useToastStore = defineStore('toast', {
  state: () => ({
    toasts: [] as Toast[],
  }),

  actions: {

    showToast(
      message: string,
      type: ToastVariant = 'info',
      options: ToastOptions = {}
    ): ToastID {
      if (!message.trim()) {
        throw new Error('Le message du toast ne peut pas être vide');
      }

      const validTypes: ToastVariant[] = ['success', 'error', 'info', 'warning'];
      if (!validTypes.includes(type)) {
        throw new Error(`Type de toast invalide : ${type}`);
      }

      const toast = useToast();
      const defaultOptions: ToastOptions = {
        position: POSITION.TOP_RIGHT,
        timeout: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        showCloseButtonOnHover: false,
        hideProgressBar: false,
        icon: true,
        type: type as ToastOptions['type'],
        ...options,
      };

      const toastId = toast(message, { ...defaultOptions, type: type as ToastOptions['type'] });
      this.toasts.push({ id: toastId, message, type });
      return toastId;
    },

    clearToast(toastId: ToastID): void {
      const toast = useToast();
      toast.dismiss(toastId);
      this.toasts = this.toasts.filter((t) => t.id !== toastId);
    },

    clearAllToasts(): void {
      const toast = useToast();
      toast.clear();
      this.toasts = [];
    },


    handleApiResponse(response: ApiResponse): void {
      if (response.data?.success) {
        this.showToast(response.data.message ?? 'Opération réussie', response.data.type ?? 'success');
      } else {
        this.showToast(response.data?.message ?? 'Une erreur est survenue', 'error');
      }
    },


    handleApiError(error: ApiError): void {
      const message = error.response?.data?.message || error.message || 'Une erreur inattendue est survenue';
      this.showToast(message, 'error');
    },
  },
}); */

import { defineStore } from 'pinia';
import { useToast, POSITION } from 'vue-toastification';
import type { ToastID, ToastOptions } from 'vue-toastification/dist/types/types';

type ToastVariant = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: ToastID;
  message: string;
  type: ToastVariant;
}

interface ApiResponse {
  data?: {
    success?: boolean;
    message?: string;
    type?: ToastVariant;
  };
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
      errors?: Record<string, string[]>;
    };
  };
  message?: string;
}

export const useToastStore = defineStore('toast', {
  state: () => ({
    toasts: [] as Toast[],
  }),

  actions: {
    showToast(
      message: string,
      type: ToastVariant = 'info',
      options: ToastOptions = {}
    ): ToastID {
      if (!message.trim()) {
        throw new Error('Le message du toast ne peut pas être vide');
      }

      const validTypes: ToastVariant[] = ['success', 'error', 'info', 'warning'];
      if (!validTypes.includes(type)) {
        throw new Error(`Type de toast invalide : ${type}`);
      }

      const toast = useToast();
      const defaultOptions: ToastOptions = {
        position: POSITION.TOP_RIGHT,
        timeout: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        showCloseButtonOnHover: false,
        hideProgressBar: false,
        icon: true,
        type: type as ToastOptions['type'],
        ...options,
      };

      const toastId = toast(message, { ...defaultOptions });
      this.toasts.push({ id: toastId, message, type });
      return toastId;
    },

    clearToast(toastId: ToastID): void {
      const toast = useToast();
      toast.dismiss(toastId);
      this.toasts = this.toasts.filter((t) => t.id !== toastId);
    },

    clearAllToasts(): void {
      const toast = useToast();
      toast.clear();
      this.toasts = [];
    },

    handleApiResponse(response: ApiResponse): void {
      if (response.data?.success) {
        this.showToast(response.data.message ?? 'Opération réussie', response.data.type ?? 'success');
      } else {
        this.showToast(response.data?.message ?? 'Une erreur est survenue', 'error');
      }
    },

    handleApiError(error: ApiError): void {
      const message = error.response?.data?.message || error.message || 'Une erreur inattendue est survenue';
      this.showToast(message, 'error');
    },
  },
});