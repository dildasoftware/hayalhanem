/** "Ayşe", "Ayşe ve Can", "Ayşe, Can ve Ece" */
export function joinNames(names: string[]): string {
  return new Intl.ListFormat('tr-TR', { type: 'conjunction' }).format(names);
}
