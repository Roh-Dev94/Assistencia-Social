
import { SocialEntry } from "../types";

export const exportEntriesToCSV = (entries: SocialEntry[], filename: string = "atendimentos_sociais.csv") => {
  if (entries.length === 0) return;

  const headers = [
    "Data/Hora",
    "Nome Completo",
    "CPF",
    "Data Nascimento",
    "Estado Civil",
    "Telefone",
    "Endereço",
    "Membros Domicílio",
    "Possui Crianças",
    "Possui Idosos",
    "Renda Familiar",
    "Situação de Trabalho",
    "Tipo de Demanda",
    "Ações Realizadas",
    "Relato/Descrição",
    "Detalhes do Pedido",
    "Responsável",
    "Cargo do Responsável",
    "Observações Adicionais"
  ];

  const rows = entries.map(entry => [
    new Date(entry.timestamp).toLocaleString('pt-BR'),
    `"${(entry.name || "").replace(/"/g, '""')}"`,
    entry.cpf || "",
    entry.birthDate || "",
    entry.maritalStatus || "",
    entry.phone || "",
    `"${(entry.address || "").replace(/"/g, '""')}"`,
    entry.householdCount || 0,
    entry.hasChildren ? "Sim" : "Não",
    entry.hasElderly ? "Sim" : "Não",
    entry.income || "",
    entry.workStatus || "",
    `"${(entry.demandType || []).join("; ")}"`,
    `"${(entry.actionsTaken || []).join("; ")}"`,
    `"${(entry.description || "").replace(/"/g, '""').replace(/\n/g, ' ')}"`,
    `"${(entry.requestDetails || "").replace(/"/g, '""').replace(/\n/g, ' ')}"`,
    `"${(entry.responsibleName || "").replace(/"/g, '""')}"`,
    `"${(entry.responsibleRole || "").replace(/"/g, '""')}"`,
    `"${(entry.notes || "").replace(/"/g, '""').replace(/\n/g, ' ')}"`
  ]);

  // Use semicolon for better compatibility with Excel in Portuguese locale
  const csvContent = [headers.join(";"), ...rows.map(r => r.join(";"))].join("\n");
  const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
