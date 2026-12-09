import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import Notify from 'notifyjs';

const toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3200,
  timerProgressBar: true
});

export const confirmDelete = async (itemName, description) => {
  const result = await Swal.fire({
    title: `Hapus ${itemName}?`,
    text: description || 'Data yang dihapus tidak dapat dipulihkan.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Ya, hapus',
    cancelButtonText: 'Batal',
    reverseButtons: true,
    focusCancel: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#64748b'
  });

  return result.isConfirmed;
};

export const notifyCmsChange = (type, message) => {
  const title = type === 'success' ? 'CMS berhasil diperbarui' : 'CMS: terjadi kesalahan';

  // Use Notify.js browser notifications only when permission was already granted.
  // Otherwise, show an in-app toast without triggering a permission prompt.
  if (
    typeof window !== 'undefined' &&
    Notify.isSupported() &&
    window.Notification?.permission === 'granted'
  ) {
    try {
      new Notify(title, { body: message, timeout: 5, closeOnClick: true }).show();
      return;
    } catch (_error) {
      // Fall through to the in-app toast if the browser notification cannot be shown.
    }
  }

  toast.fire({ icon: type, title: message });
};
