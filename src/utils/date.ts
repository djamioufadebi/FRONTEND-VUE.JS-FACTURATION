export function formatDate(date: string): string {
    if (!date) return '';
    const parsedDate = new Date(date.split('/').reverse().join('-'));
    if (isNaN(parsedDate.getTime())) return date;
    return parsedDate.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
}