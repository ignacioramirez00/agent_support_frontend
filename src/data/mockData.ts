// Mock data for the SupportSync app
import supportAvatar from '../images/icons8-soporte-en-línea-50.png';

export const currentUser = {
  name: 'Administrador del Sistema',
  initials: 'AS',
  avatarUrl: supportAvatar,
  role: 'Bot de Soporte',
  agentName: 'Agente de Soporte',
};

export interface Ticket {
  readonly id: string;
  readonly title: string;
  readonly status: 'Active' | 'Resolved';
  readonly active: boolean;
}

export const tickets: Ticket[] = [

];

export const activeTicket = {
  id: 'INC-9902',
  title: 'Error Interno del Servidor 500',
  platform: 'Producción-Este-01',
  service: 'API-Facturación',
};

export const messages = [

];

export const supportedFileTypes = ['.JSON', '.MD', '.TXT', '.PDF'];
