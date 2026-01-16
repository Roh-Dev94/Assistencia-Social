
import { SocialEntry } from "../types";

export const generateGoogleCalendarLink = (entry: SocialEntry) => {
  const baseUrl = "https://www.google.com/calendar/render?action=TEMPLATE";
  
  const title = encodeURIComponent(`Follow-up Social: ${entry.name}`);
  
  const details = encodeURIComponent(
    `Atendimento realizado por: ${entry.responsibleName}\n` +
    `Principais Demandas: ${entry.demandType.join(", ")}\n` +
    `Ações Realizadas: ${entry.actionsTaken.join(", ")}\n\n` +
    `Relato: ${entry.description}\n\n` +
    `Telefone: ${entry.phone}\n` +
    `Endereço: ${entry.address}`
  );
  
  const location = encodeURIComponent(entry.address);
  
  // Format dates: YYYYMMDDTHHmmSSZ
  // If no specific date is selected, Google Calendar will default to a new event creation
  let dateString = "";
  if (entry.followUpDate) {
    const startDate = new Date(entry.followUpDate);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // +1 hour default
    
    const format = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, "");
    dateString = `&dates=${format(startDate)}/${format(endDate)}`;
  }

  return `${baseUrl}&text=${title}&details=${details}&location=${location}${dateString}`;
};
