export function initials(name: string): string {
  return name.split(' ').slice(0, 2).map(p => p.charAt(0).toUpperCase()).join('');
}
