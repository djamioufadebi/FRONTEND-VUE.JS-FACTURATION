
import { useToast } from 'vue-toastification';

export function handleApiResponse(response) {
  const toast = useToast();
  if (response.data.success) {
    toast[response.data.type](response.data.message);
  } else {
    toast.error(response.data.message);
  }
}