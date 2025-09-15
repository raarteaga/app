import React from 'react';

// Este componente ya no se usa, pero lo mantenemos por compatibilidad
interface NavigationProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export default function Navigation({ activeSection, onSectionChange }: NavigationProps) {
  // Componente vacío ya que la navegación ahora está en el header
  return null;
}